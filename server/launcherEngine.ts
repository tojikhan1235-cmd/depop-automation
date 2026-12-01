import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import type { GameLogEntry, GameProcessState, Instance, LauncherState } from '../shared/types.js';
import { saveState } from './storage.js';

let activeChild: ChildProcess | null = null;
let simTimer: NodeJS.Timeout | null = null;
let logSeq = 1;

const processState: GameProcessState = {
  running: false,
  instanceId: null,
  pid: null,
  startedAt: null,
  mode: null,
  logs: [],
};

const sseClients = new Set<(entry: GameLogEntry) => void>();

export function subscribeLogs(listener: (entry: GameLogEntry) => void): () => void {
  sseClients.add(listener);
  return () => {
    sseClients.delete(listener);
  };
}

export function pushLog(level: GameLogEntry['level'], message: string): GameLogEntry {
  const entry: GameLogEntry = {
    id: logSeq++,
    timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    level,
    message,
  };
  processState.logs.push(entry);
  if (processState.logs.length > 500) {
    processState.logs.shift();
  }
  for (const listener of sseClients) {
    listener(entry);
  }
  return entry;
}

export function getProcessState(): GameProcessState {
  return processState;
}

export function clearLogs(): void {
  processState.logs = [];
}

export function detectJavaBinary(configuredPath: string): string | null {
  const candidate = configuredPath && configuredPath !== 'auto' ? configuredPath : 'java';
  try {
    const res = spawnSync(candidate, ['-version'], { encoding: 'utf8', timeout: 3000 });
    if (res.status === 0) {
      return candidate;
    }
  } catch {
    // Java not available
  }
  return null;
}

export function launchInstance(
  state: LauncherState,
  instance: Instance,
  serverAddress?: string
): GameProcessState {
  if (processState.running) {
    throw new Error('A game instance is already running.');
  }

  const enabledMods = state.content.filter((c) => c.category === 'mod' && c.installed && c.enabled);
  const enabledShaders = state.content.filter(
    (c) => c.category === 'shader' && c.installed && c.enabled
  );

  const javaBin = detectJavaBinary(state.settings.javaPath);
  const jarPath = state.resources.jar?.path;
  const canRunNative = Boolean(javaBin && jarPath && fs.existsSync(jarPath));

  processState.running = true;
  processState.instanceId = instance.id;
  processState.startedAt = new Date().toISOString();
  processState.mode = canRunNative ? 'native' : 'simulated';

  instance.lastPlayed = new Date().toISOString();
  saveState(state);

  const isMsa = state.account.type === 'microsoft' && Boolean(state.account.accessToken);

  pushLog(
    'SYSTEM',
    `Launching "${instance.name}" (${instance.version} / ${instance.loader}) in ${isMsa ? 'Microsoft (Online)' : 'Offline'} mode...`
  );
  pushLog(
    'INFO',
    `Account: ${state.account.username} (${isMsa ? 'Microsoft MSA' : 'Offline'}, UUID: ${state.account.uuid}, Model: ${state.account.skinModel})`
  );
  pushLog(
    'INFO',
    `Memory: ${instance.ramMb} MB | Resolution: ${instance.resolutionWidth}x${instance.resolutionHeight}${instance.fullscreen ? ' (Fullscreen)' : ''}`
  );
  if (state.account.skinUrl) {
    pushLog('INFO', `Local skin bound: ${state.account.skinUrl}`);
  }
  if (state.account.capeUrl) {
    pushLog('INFO', `Local cape bound: ${state.account.capeUrl}`);
  }
  pushLog(
    'INFO',
    `Active mods (${enabledMods.length}): ${enabledMods.map((m) => m.name).join(', ') || 'None'}`
  );
  if (enabledShaders.length > 0) {
    pushLog('INFO', `Shader pack: ${enabledShaders[0].name}`);
  }
  if (serverAddress) {
    pushLog('INFO', `Quick-connect target: ${serverAddress} (online-mode=false)`);
  }

  if (canRunNative && javaBin && jarPath) {
    const jvmArgs = instance.jvmArgs.split(/\s+/).filter(Boolean);
    const args = [
      `-Xmx${instance.ramMb}M`,
      ...jvmArgs,
      '-jar',
      jarPath,
      '--username',
      state.account.username,
      '--uuid',
      state.account.uuid,
      '--accessToken',
      isMsa ? state.account.accessToken! : '0',
      '--userType',
      isMsa ? 'msa' : 'legacy',
      '--version',
      instance.version,
      '--width',
      String(instance.resolutionWidth),
      '--height',
      String(instance.resolutionHeight),
    ];

    pushLog('SYSTEM', `Executing: ${javaBin} ${args.join(' ')}`);

    const child = spawn(javaBin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    activeChild = child;
    processState.pid = child.pid ?? null;

    child.stdout?.on('data', (chunk: Buffer) => {
      for (const line of chunk.toString('utf8').split(/\r?\n/).filter(Boolean)) {
        pushLog('INFO', line);
      }
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      for (const line of chunk.toString('utf8').split(/\r?\n/).filter(Boolean)) {
        pushLog('ERROR', line);
      }
    });

    child.on('exit', (code) => {
      pushLog('SYSTEM', `Game process exited with code ${code ?? 0}.`);
      finishProcess(state, instance);
    });
  } else {
    processState.pid = Math.floor(10000 + Math.random() * 50000);
    pushLog(
      'WARN',
      'Java 25 / local 26.3.jar not detected in this environment — running offline preview session.'
    );
    const bootLines: Array<[number, GameLogEntry['level'], string]> = [
      [400, 'INFO', '[Horizon/Main] Initializing offline runtime (no Microsoft auth)...'],
      [900, 'INFO', `[Horizon/Assets] Mounted ${state.resources.prepared ? 'prepared 26.3 asset index' : 'default fallback asset index'}.`],
      [1400, 'INFO', `[Horizon/Skin] Loaded offline player "${state.account.username}" (${state.account.skinModel} arms).`],
      [1900, 'INFO', '[Horizon/Renderer] WGPU / Vulkan backend ready (vsync=on, 60 FPS cap).'],
      [
        2500,
        'INFO',
        serverAddress
          ? `[Horizon/Net] Connecting to offline server ${serverAddress}...`
          : '[Horizon/Client] Title screen ready. Singleplayer, LAN & offline servers available.',
      ],
    ];

    for (const [delay, level, msg] of bootLines) {
      setTimeout(() => {
        if (processState.running) {
          pushLog(level, msg);
        }
      }, delay);
    }

    simTimer = setInterval(() => {
      if (processState.running) {
        pushLog('INFO', '[Horizon/Heartbeat] Client running smoothly (60 FPS, 0 chunk errors).');
      }
    }, 15000);
  }

  return processState;
}

function finishProcess(state: LauncherState, instance: Instance): void {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
  if (processState.startedAt) {
    const elapsedMin = Math.max(
      1,
      Math.round((Date.now() - new Date(processState.startedAt).getTime()) / 60000)
    );
    instance.playtimeMinutes += elapsedMin;
    saveState(state);
  }
  activeChild = null;
  processState.running = false;
  processState.instanceId = null;
  processState.pid = null;
  processState.startedAt = null;
  processState.mode = null;
}

export function stopGame(state: LauncherState): GameProcessState {
  if (!processState.running) return processState;

  const instance = state.instances.find((i) => i.id === processState.instanceId);
  if (activeChild) {
    activeChild.kill('SIGTERM');
  }
  pushLog('SYSTEM', 'Game stopped by user.');
  if (instance) {
    finishProcess(state, instance);
  } else {
    if (simTimer) clearInterval(simTimer);
    simTimer = null;
    processState.running = false;
    processState.instanceId = null;
    processState.pid = null;
    processState.startedAt = null;
    processState.mode = null;
  }
  return processState;
}
