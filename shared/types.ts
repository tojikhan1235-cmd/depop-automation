export type ArmModel = 'classic' | 'slim';
export type Language = 'en' | 'ru';
export type ModLoader = 'vanilla' | 'horizon-native' | 'fabric' | 'forge' | 'quilt';
export type AccountType = 'microsoft' | 'offline';

export interface PlayerAccount {
  id: string;
  type: AccountType;
  username: string;
  uuid: string;
  accessToken?: string;
  skinUrl: string | null;
  skinModel: ArmModel;
  capeUrl: string | null;
  addedAt: string;
}

export interface DeviceCodeSession {
  userCode: string;
  verificationUri: string;
  message: string;
  expiresIn: number;
  interval: number;
}

export interface JarInfo {
  path: string;
  filename: string;
  version: string;
  source: string;
  sizeBytes: number;
  sha256: string;
  verified: boolean;
}

export interface ResourcesState {
  prepared: boolean;
  preparing: boolean;
  progress: number;
  stage: string;
  jar: JarInfo | null;
  preparedAt: string | null;
}

export interface Instance {
  id: string;
  name: string;
  version: string;
  loader: ModLoader;
  ramMb: number;
  jvmArgs: string;
  resolutionWidth: number;
  resolutionHeight: number;
  fullscreen: boolean;
  playtimeMinutes: number;
  lastPlayed: string | null;
  createdAt: string;
  icon: string;
  badge?: string;
}

export interface ContentItem {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  category: 'mod' | 'resourcepack' | 'shader';
  filename: string;
  enabled: boolean;
  installed: boolean;
  sizeKb: number;
}

export interface ServerEntry {
  id: string;
  name: string;
  address: string;
  port: number;
  motd: string;
  version: string;
  onlineMode: boolean;
  playersOnline: number;
  playersMax: number;
  pingMs: number;
}

export interface LauncherSettings {
  language: Language;
  javaPath: string;
  autoDetectJava: boolean;
  defaultRamMb: number;
  defaultJvmArgs: string;
  closeOnLaunch: boolean;
  showConsoleOnLaunch: boolean;
  updateChannel: 'fork-releases' | 'nightly';
  msClientId: string;
}

export interface DetectedLauncher {
  name: string;
  path: string;
  found: boolean;
  jarsFound: string[];
}

export interface GameLogEntry {
  id: number;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SYSTEM';
  message: string;
}

export interface GameProcessState {
  running: boolean;
  instanceId: string | null;
  pid: number | null;
  startedAt: string | null;
  mode: 'native' | 'simulated' | null;
  logs: GameLogEntry[];
}

export interface LauncherState {
  account: PlayerAccount;
  accounts: PlayerAccount[];
  resources: ResourcesState;
  instances: Instance[];
  activeInstanceId: string;
  content: ContentItem[];
  servers: ServerEntry[];
  settings: LauncherSettings;
  inviteCode: string | null;
  lanEnabled: boolean;
}
