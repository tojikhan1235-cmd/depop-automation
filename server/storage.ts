import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { LauncherState, PlayerAccount } from '../shared/types.js';

export const DATA_DIR = path.resolve(process.cwd(), '.launcher-data');
export const STATE_FILE = path.join(DATA_DIR, 'state.json');
export const SKINS_DIR = path.join(DATA_DIR, 'skins');
export const JARS_DIR = path.join(DATA_DIR, 'jars');
export const CONTENT_DIR = path.join(DATA_DIR, 'content');

export function ensureDataDirs(): void {
  for (const dir of [DATA_DIR, SKINS_DIR, JARS_DIR, CONTENT_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

export function computeOfflineUuid(username: string): string {
  const hash = crypto.createHash('md5').update(`OfflinePlayer:${username}`, 'utf8').digest();
  hash[6] = (hash[6] & 0x0f) | 0x30;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function createDefaultState(): LauncherState {
  const now = new Date().toISOString();
  const defaultAccount: PlayerAccount = {
    id: 'offline-default',
    type: 'offline',
    username: 'Steve',
    uuid: computeOfflineUuid('Steve'),
    skinUrl: null,
    skinModel: 'classic',
    capeUrl: null,
    addedAt: now,
  };

  return {
    account: defaultAccount,
    accounts: [defaultAccount],
    resources: {
      prepared: false,
      preparing: false,
      progress: 0,
      stage: 'Not prepared',
      jar: null,
      preparedAt: null,
    },
    instances: [
      {
        id: 'horizon-26-3',
        name: 'Horizon 26.3',
        version: '26.3',
        loader: 'horizon-native',
        ramMb: 4096,
        jvmArgs: '-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions',
        resolutionWidth: 1280,
        resolutionHeight: 720,
        fullscreen: false,
        playtimeMinutes: 0,
        lastPlayed: null,
        createdAt: now,
        icon: 'horizon',
        badge: 'Recommended',
      },
      {
        id: 'fabric-1-21-4',
        name: '1.21.4 Fabric FPS+',
        version: '1.21.4',
        loader: 'fabric',
        ramMb: 4096,
        jvmArgs: '-XX:+UseG1GC -XX:+UseStringDeduplication',
        resolutionWidth: 1280,
        resolutionHeight: 720,
        fullscreen: false,
        playtimeMinutes: 0,
        lastPlayed: null,
        createdAt: now,
        icon: 'fabric',
        badge: 'Modern',
      },
      {
        id: 'pvp-1-8-9',
        name: '1.8.9 PvP Client',
        version: '1.8.9',
        loader: 'forge',
        ramMb: 2048,
        jvmArgs: '-XX:+UseG1GC',
        resolutionWidth: 1280,
        resolutionHeight: 720,
        fullscreen: false,
        playtimeMinutes: 0,
        lastPlayed: null,
        createdAt: now,
        icon: 'sword',
        badge: 'PvP',
      },
    ],
    activeInstanceId: 'horizon-26-3',
    content: [
      {
        id: 'mod-sodium-horizon',
        name: 'Horizon Native Renderer Boost',
        version: '2.4.1',
        author: 'Horizon Community',
        description: 'Chunk meshing & Vulkan/WGPU pipeline tuning for maximum FPS.',
        category: 'mod',
        filename: 'horizon-renderer-boost-2.4.1.jar',
        enabled: true,
        installed: true,
        sizeKb: 412,
      },
      {
        id: 'mod-zoomify',
        name: 'Freelook & Smooth Zoom',
        version: '1.3.0',
        author: 'ClientCore',
        description: 'Cinematic zoom, toggle sprint, and keystrokes HUD overlay.',
        category: 'mod',
        filename: 'freelook-zoom-1.3.0.jar',
        enabled: true,
        installed: true,
        sizeKb: 96,
      },
      {
        id: 'mod-minimap',
        name: 'Voxel Atlas Minimap',
        version: '3.1.2',
        author: 'AtlasTeam',
        description: 'Lightweight waypoints and cave minimap for singleplayer & SMP.',
        category: 'mod',
        filename: 'voxel-atlas-3.1.2.jar',
        enabled: false,
        installed: false,
        sizeKb: 684,
      },
      {
        id: 'rp-faithful',
        name: 'Faithful 32x Classic',
        version: '26.3-r1',
        author: 'Faithful Team',
        description: 'Crisp 32x textures staying true to vanilla Minecraft.',
        category: 'resourcepack',
        filename: 'faithful-32x-26.3.zip',
        enabled: true,
        installed: true,
        sizeKb: 14200,
      },
      {
        id: 'rp-dark-ui',
        name: 'Obsidian Dark GUI',
        version: '1.8.0',
        author: 'Horizon UI',
        description: 'Translucent dark-mode menus and inventory screens.',
        category: 'resourcepack',
        filename: 'obsidian-dark-gui-1.8.0.zip',
        enabled: false,
        installed: false,
        sizeKb: 1280,
      },
      {
        id: 'sh-complementary',
        name: 'Complementary Horizon',
        version: '5.3.0',
        author: 'EminGT / Horizon Port',
        description: 'Balanced volumetric clouds, water reflections, and warm torchlight.',
        category: 'shader',
        filename: 'complementary-horizon-5.3.0.zip',
        enabled: true,
        installed: true,
        sizeKb: 920,
      },
      {
        id: 'sh-bsl-lite',
        name: 'BSL Lite Atmospheric',
        version: '8.2.4',
        author: 'Capttatsu / Port',
        description: 'Soft atmospheric scattering optimized for laptops and integrated GPUs.',
        category: 'shader',
        filename: 'bsl-lite-8.2.4.zip',
        enabled: false,
        installed: false,
        sizeKb: 640,
      },
    ],
    servers: [
      {
        id: 'srv-hypixel',
        name: 'Hypixel Network (Microsoft Account)',
        address: 'mc.hypixel.net',
        port: 25565,
        motd: 'Requires Microsoft Account • BedWars, SkyBlock & Duels',
        version: '1.8.9 - 1.21.4',
        onlineMode: true,
        playersOnline: 41250,
        playersMax: 200000,
        pingMs: 28,
      },
      {
        id: 'srv-local-lan',
        name: 'Local Offline Survival',
        address: '127.0.0.1',
        port: 25565,
        motd: 'Horizon 26.3 • Offline-Mode Survival Server',
        version: '26.3',
        onlineMode: false,
        playersOnline: 1,
        playersMax: 20,
        pingMs: 2,
      },
    ],
    settings: {
      language: 'en',
      javaPath: 'auto',
      autoDetectJava: true,
      defaultRamMb: 4096,
      defaultJvmArgs: '-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions',
      closeOnLaunch: false,
      showConsoleOnLaunch: true,
      updateChannel: 'fork-releases',
      msClientId: '',
    },
    inviteCode: null,
    lanEnabled: true,
  };
}

let cachedState: LauncherState | null = null;

export function loadState(): LauncherState {
  ensureDataDirs();
  if (cachedState) return cachedState;

  if (fs.existsSync(STATE_FILE)) {
    try {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LauncherState>;
      const defaults = createDefaultState();
      const account: PlayerAccount = {
        ...defaults.account,
        ...(parsed.account ?? {}),
        id: parsed.account?.id || 'offline-default',
        type: parsed.account?.type || 'offline',
        addedAt: parsed.account?.addedAt || defaults.account.addedAt,
      };
      const accounts =
        Array.isArray(parsed.accounts) && parsed.accounts.length > 0
          ? parsed.accounts
          : [account];

      cachedState = {
        ...defaults,
        ...parsed,
        account,
        accounts,
        settings: {
          ...defaults.settings,
          ...(parsed.settings ?? {}),
        },
        resources: {
          ...defaults.resources,
          ...(parsed.resources ?? {}),
          preparing: false,
        },
      };
      return cachedState;
    } catch {
      cachedState = createDefaultState();
      saveState(cachedState);
      return cachedState;
    }
  }

  cachedState = createDefaultState();
  saveState(cachedState);
  return cachedState;
}

export function saveState(state: LauncherState): void {
  ensureDataDirs();
  cachedState = state;
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}
