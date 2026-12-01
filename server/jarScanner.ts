import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DetectedLauncher, JarInfo } from '../shared/types.js';

function getLauncherSearchPaths(): Array<{ name: string; basePath: string }> {
  const home = os.homedir();
  const appData = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
  const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  const isWin = process.platform === 'win32';
  const isMac = process.platform === 'darwin';

  if (isWin) {
    return [
      { name: 'Official Launcher', basePath: path.join(appData, '.minecraft') },
      { name: 'TLauncher', basePath: path.join(appData, '.tlauncher') },
      { name: 'Prism Launcher', basePath: path.join(appData, 'PrismLauncher') },
      { name: 'MultiMC', basePath: path.join(appData, 'MultiMC') },
      { name: 'Modrinth App', basePath: path.join(appData, 'com.modrinth.theseus') },
      { name: 'AstralRinth', basePath: path.join(appData, 'AstralRinth') },
      { name: 'ATLauncher', basePath: path.join(appData, 'ATLauncher') },
      { name: 'GDLauncher', basePath: path.join(appData, 'gdlauncher_next') },
      { name: 'Dawn Launcher', basePath: path.join(localAppData, 'Dawn') },
      { name: 'SKLauncher', basePath: path.join(appData, '.minecraft', 'sklauncher') },
    ];
  }

  if (isMac) {
    const appSupport = path.join(home, 'Library', 'Application Support');
    return [
      { name: 'Official Launcher', basePath: path.join(appSupport, 'minecraft') },
      { name: 'TLauncher', basePath: path.join(appSupport, 'tlauncher') },
      { name: 'Prism Launcher', basePath: path.join(appSupport, 'PrismLauncher') },
      { name: 'MultiMC', basePath: path.join(appSupport, 'MultiMC') },
      { name: 'Modrinth App', basePath: path.join(appSupport, 'com.modrinth.theseus') },
      { name: 'AstralRinth', basePath: path.join(appSupport, 'AstralRinth') },
      { name: 'ATLauncher', basePath: path.join(appSupport, 'ATLauncher') },
      { name: 'GDLauncher', basePath: path.join(appSupport, 'gdlauncher_next') },
      { name: 'Dawn Launcher', basePath: path.join(appSupport, 'Dawn') },
      { name: 'SKLauncher', basePath: path.join(appSupport, 'sklauncher') },
    ];
  }

  // Linux
  const localShare = path.join(home, '.local', 'share');
  return [
    { name: 'Official Launcher', basePath: path.join(home, '.minecraft') },
    { name: 'TLauncher', basePath: path.join(home, '.tlauncher') },
    { name: 'Prism Launcher', basePath: path.join(localShare, 'PrismLauncher') },
    { name: 'MultiMC', basePath: path.join(localShare, 'multimc') },
    { name: 'Modrinth App', basePath: path.join(localShare, 'com.modrinth.theseus') },
    { name: 'AstralRinth', basePath: path.join(localShare, 'AstralRinth') },
    { name: 'ATLauncher', basePath: path.join(localShare, 'ATLauncher') },
    { name: 'GDLauncher', basePath: path.join(home, '.config', 'gdlauncher_next') },
    { name: 'Dawn Launcher', basePath: path.join(localShare, 'Dawn') },
    { name: 'SKLauncher', basePath: path.join(home, '.minecraft', 'sklauncher') },
  ];
}

function findVersionJars(basePath: string): string[] {
  const found: string[] = [];
  const versionsDir = path.join(basePath, 'versions');
  if (!fs.existsSync(versionsDir)) return found;

  try {
    const entries = fs.readdirSync(versionsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const candidate = path.join(versionsDir, entry.name, `${entry.name}.jar`);
        if (fs.existsSync(candidate)) {
          found.push(candidate);
        }
      }
    }
  } catch {
    // Ignore permission errors
  }

  return found;
}

export function scanInstalledLaunchers(): DetectedLauncher[] {
  return getLauncherSearchPaths().map(({ name, basePath }) => {
    const exists = fs.existsSync(basePath);
    const jarsFound = exists ? findVersionJars(basePath) : [];
    return {
      name,
      path: basePath,
      found: exists,
      jarsFound,
    };
  });
}

export function inspectJarFile(jarPath: string, source = 'Custom jar'): JarInfo {
  const stats = fs.statSync(jarPath);
  const hash = crypto.createHash('sha256');
  const data = fs.readFileSync(jarPath);
  hash.update(data);
  const sha256 = hash.digest('hex');

  const filename = path.basename(jarPath);
  const versionMatch = filename.match(/(\d+\.\d+(?:\.\d+)?)/);
  const version = versionMatch ? versionMatch[1] : '26.3';

  return {
    path: jarPath,
    filename,
    version,
    source,
    sizeBytes: stats.size,
    sha256,
    verified: filename.endsWith('.jar') && stats.size > 0,
  };
}
