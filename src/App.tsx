import { useCallback, useEffect, useState } from 'react';
import type { GameLogEntry, GameProcessState, LauncherState } from '../shared/types';
import { api, type BootstrapResponse } from './api';
import { AccountsModal } from './components/AccountsModal';
import { ConsoleDrawer } from './components/ConsoleDrawer';
import { ContentPage } from './components/ContentPage';
import { FriendsPage } from './components/FriendsPage';
import { HomePage } from './components/HomePage';
import { InstancesPage } from './components/InstancesPage';
import { ServersPage } from './components/ServersPage';
import { SettingsPage } from './components/SettingsPage';
import { Sidebar, type NavTab } from './components/Sidebar';
import { TopBar } from './components/TopBar';

export default function App() {
  const [data, setData] = useState<BootstrapResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [accountsOpen, setAccountsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const refresh = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await api.getState();
      setData(res);
    } catch (err) {
      const msg = (err as Error).message;
      setLoadError(msg);
      showToast(msg);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Poll while resources are preparing
  useEffect(() => {
    if (!data?.state.resources.preparing) return;
    const id = setInterval(refresh, 350);
    return () => clearInterval(id);
  }, [data?.state.resources.preparing, refresh]);

  // Live SSE log stream (only open when console is open or game is running)
  const shouldStreamLogs = consoleOpen || Boolean(data?.process.running);
  useEffect(() => {
    if (!shouldStreamLogs) return;
    const es = new EventSource('/api/game/logs/stream');
    es.onmessage = (event) => {
      try {
        const entry = JSON.parse(event.data) as GameLogEntry;
        setData((prev) => {
          if (!prev) return prev;
          if (prev.process.logs.some((l) => l.id === entry.id)) return prev;
          return {
            ...prev,
            process: {
              ...prev.process,
              logs: [...prev.process.logs.slice(-499), entry],
            },
          };
        });
      } catch {
        // ignore malformed event
      }
    };
    return () => es.close();
  }, [shouldStreamLogs]);

  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#0b0d14] text-zinc-400 text-sm">
        <div>{loadError ? `Failed to load: ${loadError}` : 'Loading Horizon Offline Launcher...'}</div>
        {loadError && (
          <button
            onClick={refresh}
            className="px-4 py-2 rounded-xl glass-btn text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const { state, process: processState, system } = data;
  const activeInstance =
    state.instances.find((i) => i.id === state.activeInstanceId) ?? state.instances[0];

  const updateState = (updater: (s: LauncherState) => LauncherState) => {
    setData((prev) => (prev ? { ...prev, state: updater(prev.state) } : prev));
  };

  const updateProcess = (proc: GameProcessState) => {
    setData((prev) => (prev ? { ...prev, process: proc } : prev));
  };

  const handleLaunch = async (instanceId?: string, serverAddress?: string) => {
    try {
      if (state.settings.showConsoleOnLaunch) setConsoleOpen(true);
      const proc = await api.launchGame(instanceId ?? activeInstance?.id, serverAddress);
      updateProcess(proc);
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const handleStop = async () => {
    try {
      const proc = await api.stopGame();
      updateProcess(proc);
      refresh();
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  return (
    <div className="h-full flex bg-[#090c12] text-zinc-100 relative overflow-hidden">
      {/* Blurred atmospheric backdrop so glass panels refract real color & depth */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center scale-110 blur-3xl opacity-30"
        style={{ backgroundImage: "url('/hero-art.png')" }}
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-[#070a10]/80 via-[#0a1018]/75 to-[#06090f]/90" />

      <Sidebar
        activeTab={activeTab}
        onSelect={setActiveTab}
        language={state.settings.language}
        running={processState.running}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <TopBar
          account={state.account}
          activeInstance={activeInstance}
          language={state.settings.language}
          consoleOpen={consoleOpen}
          onToggleConsole={() => setConsoleOpen((v) => !v)}
          onChangeLanguage={async (lang) => {
            const settings = await api.updateSettings({ language: lang });
            updateState((s) => ({ ...s, settings }));
          }}
          onOpenAccounts={() => setAccountsOpen(true)}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'home' && (
            <HomePage
              account={state.account}
              resources={state.resources}
              instances={state.instances}
              activeInstance={activeInstance}
              content={state.content}
              processState={processState}
              language={state.settings.language}
              onSelectInstance={async (id) => {
                await api.selectInstance(id);
                updateState((s) => ({ ...s, activeInstanceId: id }));
              }}
              onPrepare={async () => {
                const resources = await api.prepareResources();
                updateState((s) => ({ ...s, resources }));
              }}
              onUploadJar={async (file) => {
                const resources = await api.uploadJar(file);
                updateState((s) => ({ ...s, resources }));
                showToast(`Selected ${resources.jar?.filename ?? 'jar'}`);
              }}
              onSelectJarPath={async (jarPath, source) => {
                const resources = await api.selectJarPath(jarPath, source);
                updateState((s) => ({ ...s, resources }));
                showToast(`Selected jar from ${source}`);
              }}
              onLaunch={() => handleLaunch()}
              onStop={handleStop}
            />
          )}

          {activeTab === 'instances' && (
            <InstancesPage
              instances={state.instances}
              activeInstanceId={state.activeInstanceId}
              runningInstanceId={processState.instanceId}
              onSelect={async (id) => {
                await api.selectInstance(id);
                updateState((s) => ({ ...s, activeInstanceId: id }));
              }}
              onLaunch={(id) => handleLaunch(id)}
              onCreate={async (instData) => {
                const created = await api.createInstance(instData);
                updateState((s) => ({
                  ...s,
                  instances: [...s.instances, created],
                  activeInstanceId: created.id,
                }));
              }}
              onDelete={async (id) => {
                const res = await api.deleteInstance(id);
                updateState((s) => ({
                  ...s,
                  instances: s.instances.filter((i) => i.id !== id),
                  activeInstanceId: res.activeInstanceId,
                }));
              }}
            />
          )}

          {activeTab === 'mods' && (
            <ContentPage
              category="mod"
              title="Mods"
              subtitle="Manage native & Fabric/Quilt mods for your offline instances."
              items={state.content}
              onToggle={async (id, patch) => {
                const updated = await api.toggleContent(id, patch);
                updateState((s) => ({
                  ...s,
                  content: s.content.map((c) => (c.id === id ? updated : c)),
                }));
              }}
              onUpload={async (file, cat) => {
                const created = await api.uploadContent(file, cat);
                updateState((s) => ({ ...s, content: [created, ...s.content] }));
              }}
              onDelete={async (id) => {
                await api.deleteContent(id);
                updateState((s) => ({ ...s, content: s.content.filter((c) => c.id !== id) }));
              }}
            />
          )}

          {activeTab === 'resourcepacks' && (
            <ContentPage
              category="resourcepack"
              title="Resource Packs"
              subtitle="Customize block textures, sounds, and UI themes."
              items={state.content}
              onToggle={async (id, patch) => {
                const updated = await api.toggleContent(id, patch);
                updateState((s) => ({
                  ...s,
                  content: s.content.map((c) => (c.id === id ? updated : c)),
                }));
              }}
              onUpload={async (file, cat) => {
                const created = await api.uploadContent(file, cat);
                updateState((s) => ({ ...s, content: [created, ...s.content] }));
              }}
              onDelete={async (id) => {
                await api.deleteContent(id);
                updateState((s) => ({ ...s, content: s.content.filter((c) => c.id !== id) }));
              }}
            />
          )}

          {activeTab === 'shaders' && (
            <ContentPage
              category="shader"
              title="Shaders"
              subtitle="Enable volumetric lighting, water reflections, and atmospheric shaders."
              items={state.content}
              onToggle={async (id, patch) => {
                const updated = await api.toggleContent(id, patch);
                updateState((s) => ({
                  ...s,
                  content: s.content.map((c) => (c.id === id ? updated : c)),
                }));
              }}
              onUpload={async (file, cat) => {
                const created = await api.uploadContent(file, cat);
                updateState((s) => ({ ...s, content: [created, ...s.content] }));
              }}
              onDelete={async (id) => {
                await api.deleteContent(id);
                updateState((s) => ({ ...s, content: s.content.filter((c) => c.id !== id) }));
              }}
            />
          )}

          {activeTab === 'servers' && (
            <ServersPage
              servers={state.servers}
              onAdd={async (srv) => {
                const created = await api.addServer(srv);
                updateState((s) => ({ ...s, servers: [...s.servers, created] }));
              }}
              onDelete={async (id) => {
                await api.deleteServer(id);
                updateState((s) => ({ ...s, servers: s.servers.filter((x) => x.id !== id) }));
              }}
              onJoin={(address) => handleLaunch(activeInstance?.id, address)}
            />
          )}

          {activeTab === 'friends' && (
            <FriendsPage
              inviteCode={state.inviteCode}
              lanEnabled={state.lanEnabled}
              onGenerateInvite={async () => {
                const { inviteCode } = await api.generateInvite();
                updateState((s) => ({ ...s, inviteCode }));
              }}
              onToggleLan={async (lanEnabled) => {
                await api.setLanEnabled(lanEnabled);
                updateState((s) => ({ ...s, lanEnabled }));
              }}
              onJoinInvite={(code) => handleLaunch(activeInstance?.id, `invite://${code}`)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              account={state.account}
              settings={state.settings}
              systemInfo={system}
              onUpdateAccount={async (patch) => {
                const account = await api.updateAccount(patch);
                updateState((s) => ({ ...s, account }));
              }}
              onUploadSkin={async (file) => {
                const account = await api.uploadSkin(file);
                updateState((s) => ({ ...s, account }));
              }}
              onDeleteSkin={async () => {
                const account = await api.deleteSkin();
                updateState((s) => ({ ...s, account }));
              }}
              onUploadCape={async (file) => {
                const account = await api.uploadCape(file);
                updateState((s) => ({ ...s, account }));
              }}
              onDeleteCape={async () => {
                const account = await api.deleteCape();
                updateState((s) => ({ ...s, account }));
              }}
              onUpdateSettings={async (patch) => {
                const settings = await api.updateSettings(patch);
                updateState((s) => ({ ...s, settings }));
              }}
            />
          )}
        </main>

        <ConsoleDrawer
          open={consoleOpen}
          processState={processState}
          onClose={() => setConsoleOpen(false)}
          onClear={async () => {
            await api.clearLogs();
            updateProcess({ ...processState, logs: [] });
          }}
          onStop={handleStop}
        />
      </div>

      <AccountsModal
        open={accountsOpen}
        account={state.account}
        accounts={state.accounts}
        msClientId={state.settings.msClientId}
        onClose={() => setAccountsOpen(false)}
        onAccountsChanged={(account, accounts) => {
          updateState((s) => ({ ...s, account, accounts }));
          showToast(`Switched to ${account.username} (${account.type})`);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl glass-panel border-emerald-400/30 text-xs font-medium text-zinc-100 shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
