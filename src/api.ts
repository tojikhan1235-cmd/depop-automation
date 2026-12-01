import type {
  ContentItem,
  DetectedLauncher,
  DeviceCodeSession,
  GameProcessState,
  Instance,
  LauncherSettings,
  LauncherState,
  PlayerAccount,
  ResourcesState,
  ServerEntry,
} from '../shared/types';

export interface BootstrapResponse {
  state: LauncherState;
  process: GameProcessState;
  system: {
    platform: string;
    arch: string;
    dataDir: string;
    javaDetected: boolean;
  };
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getState: () => req<BootstrapResponse>('/api/state'),

  updateAccount: (data: { username?: string; skinModel?: 'classic' | 'slim' }) =>
    req<PlayerAccount>('/api/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  uploadSkin: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return req<PlayerAccount>('/api/account/skin', { method: 'POST', body: form });
  },

  deleteSkin: () => req<PlayerAccount>('/api/account/skin', { method: 'DELETE' }),

  uploadCape: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return req<PlayerAccount>('/api/account/cape', { method: 'POST', body: form });
  },

  deleteCape: () => req<PlayerAccount>('/api/account/cape', { method: 'DELETE' }),

  addOfflineAccount: (username: string) =>
    req<{ account: PlayerAccount; accounts: PlayerAccount[] }>('/api/accounts/offline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    }),

  selectAccount: (id: string) =>
    req<{ account: PlayerAccount; accounts: PlayerAccount[] }>(`/api/accounts/${id}/select`, {
      method: 'POST',
    }),

  deleteAccount: (id: string) =>
    req<{ account: PlayerAccount; accounts: PlayerAccount[] }>(`/api/accounts/${id}`, {
      method: 'DELETE',
    }),

  startMicrosoftLogin: (clientId?: string) =>
    req<DeviceCodeSession>('/api/auth/microsoft/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId }),
    }),

  pollMicrosoftLogin: () =>
    req<
      | { status: 'pending' }
      | { status: 'complete'; account: PlayerAccount; accounts: PlayerAccount[] }
    >('/api/auth/microsoft/poll', { method: 'POST' }),

  scanLaunchers: () => req<{ launchers: DetectedLauncher[] }>('/api/resources/scan'),

  uploadJar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return req<ResourcesState>('/api/resources/jar/upload', { method: 'POST', body: form });
  },

  selectJarPath: (jarPath: string, source?: string) =>
    req<ResourcesState>('/api/resources/jar/path', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jarPath, source }),
    }),

  prepareResources: () =>
    req<ResourcesState>('/api/resources/prepare', { method: 'POST' }),

  createInstance: (data: Partial<Instance>) =>
    req<Instance>('/api/instances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  updateInstance: (id: string, data: Partial<Instance>) =>
    req<Instance>(`/api/instances/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  selectInstance: (id: string) =>
    req<{ activeInstanceId: string }>(`/api/instances/${id}/select`, { method: 'POST' }),

  deleteInstance: (id: string) =>
    req<{ ok: boolean; activeInstanceId: string }>(`/api/instances/${id}`, {
      method: 'DELETE',
    }),

  toggleContent: (id: string, data: { enabled?: boolean; installed?: boolean }) =>
    req<ContentItem>(`/api/content/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  uploadContent: (file: File, category: 'mod' | 'resourcepack' | 'shader') => {
    const form = new FormData();
    form.append('file', file);
    form.append('category', category);
    return req<ContentItem>('/api/content/upload', { method: 'POST', body: form });
  },

  deleteContent: (id: string) =>
    req<{ ok: boolean }>(`/api/content/${id}`, { method: 'DELETE' }),

  addServer: (data: { name: string; address: string; port: number }) =>
    req<ServerEntry>('/api/servers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  deleteServer: (id: string) =>
    req<{ ok: boolean }>(`/api/servers/${id}`, { method: 'DELETE' }),

  generateInvite: () =>
    req<{ inviteCode: string }>('/api/friends/invite', { method: 'POST' }),

  setLanEnabled: (lanEnabled: boolean) =>
    req<{ lanEnabled: boolean }>('/api/friends/lan', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lanEnabled }),
    }),

  updateSettings: (data: Partial<LauncherSettings>) =>
    req<LauncherSettings>('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  launchGame: (instanceId?: string, serverAddress?: string) =>
    req<GameProcessState>('/api/game/launch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instanceId, serverAddress }),
    }),

  stopGame: () => req<GameProcessState>('/api/game/stop', { method: 'POST' }),

  clearLogs: () => req<{ ok: boolean }>('/api/game/logs', { method: 'DELETE' }),
};
