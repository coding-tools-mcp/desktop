import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusReturn } from "@mantine/hooks";
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Select,
  Text,
  Title,
  Tooltip,
  useMantineColorScheme,
} from "@mantine/core";
import {
  Activity as ActivityIcon,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleAlert,
  Languages,
  Cpu,
  FolderOpen,
  Globe2,
  HardDrive,
  LayoutDashboard,
  Menu,
  Moon,
  Play,
  Plus,
  RefreshCw,
  Settings2,
  Download,
  Square,
  Sun,
  Terminal,
  Timer,
  Wrench,
  X,
} from "lucide-react";
import { api, backendAvailable } from "./api";
import type { Activity, Settings, Snapshot, Status, Workspace } from "./types";
import {
  errorText,
  isActive,
  needsRoute,
  usesCloudflare,
  RECOMMENDED_CORE_VERSION,
} from "./types";
import { blockingOperation, isMaintenance } from "./operations";
import type { Operation } from "./operations";
import { translator } from "./i18n";
import {
  CallList,
  EndpointCard,
  formatDuration,
  formatTime,
  StateBadge,
  TOKEN_ENDPOINT_COPIED,
  tokenEndpoint,
} from "./components/Common";
import { ConnectorInstaller } from "./components/ConnectorInstaller";
import { ConfirmModal, WorkspaceModal } from "./components/WorkspaceModal";
import {
  ActivityPage,
  ConnectionsPage,
  DiagnosticsPage,
  SettingsPage,
} from "./components/Pages";
export type RunAction = <T>(
  key: string,
  fn: () => Promise<T>,
  success?: string,
) => Promise<T | undefined>;
type Confirmation =
  { kind: "delete"; id: string; name: string } | { kind: "quit" };
type Page =
  "Dashboard" | "Connections" | "Activity" | "Diagnostics" | "Settings";
const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Connections", icon: Globe2 },
  { name: "Activity", icon: ActivityIcon },
  { name: "Diagnostics", icon: Wrench },
  { name: "Settings", icon: Settings2 },
] as const;
// These commands do not change the manager snapshot. In particular, a
// stalled status read must not delay a local copy or reveal.
const readOnlyOperations = new Set([
  "config",
  "copy-config",
  "credentials",
  "open",
]);
const lifecycleOperations = new Set([
  "start",
  "stop",
  "restart",
  "retry-tunnel",
]);

function isWorkspaceStatus(value: unknown, id: string): value is Status {
  return (
    value !== null &&
    typeof value === "object" &&
    "workspaceId" in value &&
    value.workspaceId === id &&
    "state" in value
  );
}

function selectedWorkspace(snapshot: Snapshot | null, id: string) {
  return (
    snapshot?.workspaces.find((item) => item.id === id) ??
    snapshot?.workspaces[0]
  );
}

export default function App() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [selection, setSelected] = useState("");
  const workspace = selectedWorkspace(snapshot, selection);
  const selected = workspace?.id ?? "";
  const [page, setPage] = useState<Page>("Dashboard");
  const [loadError, setLoadError] = useState("");
  // One system-wide download may span multiple wizard steps or pages.
  const [connectorError, setConnectorError] = useState("");
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [operations, setOperations] = useState<Operation[]>([]);
  const operationLock = useRef<Operation[]>([]);
  const feedbackRequest = useRef(0);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const request = useRef(0);
  const snapshotFlight = useRef<Promise<void> | null>(null);
  const mounted = useRef(true);
  const [workspaceModal, setWorkspaceModal] = useState<
    Workspace | null | undefined
  >(undefined);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const editorSaved = useRef(false);
  const confirmationCompleted = useRef(false);
  // These dialogs unmount on dismissal. Keep focus-return lifecycle in the
  // persistent parent so Mantine observes both the opening and closing edges.
  useFocusReturn({
    opened: workspaceModal !== undefined && page !== "Settings",
    shouldReturnFocus: !editorSaved.current && page !== "Settings",
  });
  useFocusReturn({
    opened: confirm !== null,
    shouldReturnFocus: !confirmationCompleted.current,
  });
  const [activity, setActivity] = useState<{
    target: string;
    calls: Activity[];
    error: string;
  }>();
  const [menuOpen, setMenuOpen] = useState(false);
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const available = backendAvailable();
  const t = translator(snapshot?.settings.language ?? "en");
  const status = snapshot?.statuses.find((s) => s.workspaceId === selected);
  const activityTarget = JSON.stringify([selected, status?.pid]);
  const calls = activity?.target === activityTarget ? activity.calls : [];
  const activityError =
    activity?.target === activityTarget ? activity.error : "";
  const active = isActive(status);
  const missingCore = snapshot?.coreAvailable === false;
  // A workspace may explicitly select its own official executable.
  const needsCore = missingCore && !workspace?.coreCommand.length;
  const busy = operations.length > 0;
  const workspaceBusy =
    blockingOperation(operations, { key: "workspace", workspaceId: selected })
      ?.key ?? "";
  const settingsBusy =
    blockingOperation(operations, { key: "settings" })?.key ?? "";
  const maintenanceBusy =
    blockingOperation(operations, { key: "install" })?.key ?? "";
  const maintenance = operations.find(isMaintenance);
  const maintenanceLabel =
    maintenance &&
    {
      install: "Installing core…",
      "install-connector": "Installing cloudflared…",
      rollback: "Restoring core…",
      "cloudflare-login": "Authorizing Cloudflare…",
      "tunnel-setup": "Setting up tunnel…",
    }[maintenance.key];
  const transitional =
    status?.state === "starting" || status?.state === "stopping";
  const refresh = useCallback((afterMutation = false): Promise<void> => {
    // Polling joins an outstanding read rather than continually invalidating a slow response.
    // A completed mutation may explicitly supersede an older read with a fresh snapshot.
    if (snapshotFlight.current && !afterMutation) return snapshotFlight.current;
    const sequence = ++request.current;
    const flight = (async () => {
      try {
        const next = await api.snapshot();
        if (!mounted.current || sequence !== request.current) return;
        setSnapshot(next);
        if (next.cloudflaredAvailable) setConnectorError("");
        setSelected((id) => selectedWorkspace(next, id)?.id ?? "");
        setLoadError("");
      } catch (e) {
        if (mounted.current && sequence === request.current)
          setLoadError(errorText(e));
      } finally {
        if (mounted.current && sequence === request.current) setLoading(false);
      }
    })();
    snapshotFlight.current = flight;
    void flight.then(() => {
      if (snapshotFlight.current === flight) snapshotFlight.current = null;
    });
    return flight;
  }, []);
  useEffect(() => {
    mounted.current = true;
    if (available) {
      void refresh();
      const timer = window.setInterval(() => void refresh(), 4000);
      return () => {
        mounted.current = false;
        window.clearInterval(timer);
      };
    }
    setLoading(false);
    return () => {
      mounted.current = false;
    };
  }, [available, refresh]);
  useEffect(() => {
    document.documentElement.lang =
      snapshot?.settings.language === "zh" ? "zh-CN" : "en";
  }, [snapshot?.settings.language]);
  useEffect(() => {
    if (feedback?.kind !== "success") return;
    const timer = setTimeout(() => setFeedback(null), 6500);
    return () => clearTimeout(timer);
  }, [feedback]);
  useEffect(() => {
    let cancelled = false;
    let activityPending = false;
    if (!selected || !available) return;
    const update = async () => {
      if (activityPending) return;
      activityPending = true;
      try {
        const next = await api.activity(selected);
        if (!cancelled)
          setActivity({ target: activityTarget, calls: next, error: "" });
      } catch (e) {
        if (!cancelled)
          setActivity((current) => ({
            target: activityTarget,
            calls: current?.target === activityTarget ? current.calls : [],
            error: errorText(e),
          }));
      } finally {
        activityPending = false;
      }
    };
    void update();
    const timer = setInterval(() => void update(), 3500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [selected, available, activityTarget]);
  function reportFailure(message: string) {
    // Concurrent operations may both fail. Keep each actionable error visible,
    // even when an older operation finishes after a newer independent action.
    setFeedback((current) => ({
      kind: "error",
      message:
        current?.kind === "error" ? `${current.message}\n${message}` : message,
    }));
  }
  function applyStatus(id: string, result: unknown) {
    if (!isWorkspaceStatus(result, id)) return;
    setSnapshot((current) =>
      current?.workspaces.some((item) => item.id === id)
        ? {
            ...current,
            statuses: [
              ...current.statuses.filter((item) => item.workspaceId !== id),
              result,
            ],
          }
        : current,
    );
  }
  const run = async <T,>(
    key: string,
    fn: () => Promise<T>,
    success?: string,
    workspaceId?: string,
  ): Promise<T | undefined> => {
    const operation = { key, workspaceId };
    if (blockingOperation(operationLock.current, operation)) return;
    operationLock.current = [...operationLock.current, operation];
    setOperations(operationLock.current);
    const feedbackSequence = ++feedbackRequest.current;
    const targetName = snapshot?.workspaces.find(
      (item) => item.id === workspaceId,
    )?.name;
    const contextualMessage = (message: string) =>
      workspaceId && workspaceId !== selectedRef.current
        ? `${targetName ?? workspaceId}: ${message}`
        : message;
    setFeedback(null);
    const shouldRefresh = key !== "quit" && !readOnlyOperations.has(key);
    try {
      const result = await fn();
      if (mounted.current) {
        if (workspaceId && lifecycleOperations.has(key))
          applyStatus(workspaceId, result);
        if (key === "delete" && workspaceId) {
          // The command already confirmed removal. Never wait on a status
          // read to retire the workspace, its controls, or its addresses.
          setSnapshot(
            (current) =>
              current && {
                ...current,
                workspaces: current.workspaces.filter(
                  (w) => w.id !== workspaceId,
                ),
                statuses: current.statuses.filter(
                  (s) => s.workspaceId !== workspaceId,
                ),
              },
          );
          void refresh(true);
        } else if (shouldRefresh) await refresh(true);
        if (
          mounted.current &&
          success &&
          feedbackSequence === feedbackRequest.current
        )
          setFeedback((current) =>
            current?.kind === "error"
              ? current
              : {
                  kind: "success",
                  message: contextualMessage(success),
                },
          );
      }
      return result;
    } catch (e) {
      if (mounted.current) {
        // Some lifecycle operations stop a process or change its port status
        // before reporting failure. Reconcile even on rejection.
        if (shouldRefresh) void refresh(true);
        const action = {
          install: "Core installation",
          rollback: "Roll back",
          "cloudflare-login": "Authorize Cloudflare",
          "tunnel-setup": "Create tunnel and DNS",
        }[key];
        reportFailure(
          contextualMessage(
            action ? `${t(action)}: ${t(errorText(e))}` : t(errorText(e)),
          ),
        );
      }
      return undefined;
    } finally {
      operationLock.current = operationLock.current.filter(
        (item) => item !== operation,
      );
      if (mounted.current) setOperations(operationLock.current);
    }
  };
  // Capture the workspace at invocation, even when its page is subsequently removed.
  const runWorkspace: RunAction = (key, fn, success) =>
    run(key, fn, success, workspace?.id);
  async function copyEndpoint(endpoint: string) {
    // Only a URL token needs a lookup; every other address is copied at once.
    if (workspace?.auth !== "url-token") return copy(endpoint);
    const result = await runWorkspace("copy-endpoint", () =>
      tokenEndpoint(workspace, endpoint),
    );
    if (result) await copy(result, t(TOKEN_ENDPOINT_COPIED));
  }
  async function copy(value: string, success = t("Copied")) {
    const sequence = ++feedbackRequest.current;
    setFeedback(null);
    try {
      // Native Linux reports true after taking ownership of the GTK clipboard.
      // Browser preview uses Web Clipboard, as do the other desktop targets.
      if (
        !available ||
        !navigator.userAgent.includes("Linux") ||
        (await api.copyText(value)) !== true
      )
        await navigator.clipboard.writeText(value);
      if (mounted.current && sequence === feedbackRequest.current)
        setFeedback((current) =>
          current?.kind === "error"
            ? current
            : { kind: "success", message: success },
        );
    } catch (e) {
      if (mounted.current && sequence === feedbackRequest.current)
        reportFailure(`${t("Copy failed")}: ${t(errorText(e))}`);
    }
  }
  function navigate(next: Page) {
    setPage(next);
    setMenuOpen(false);
    setFeedback(null);
  }
  function openEditor(workspace: Workspace | null) {
    if (!workspace) navigate("Dashboard");
    if (!workspace && workspaceModal === null) return;
    editorSaved.current = false;
    setWorkspaceModal(workspace);
  }
  async function installRecommendedCore(onError?: (message: string) => void) {
    await run(
      "install",
      async () => {
        try {
          return await api.installCore(RECOMMENDED_CORE_VERSION);
        } catch (error) {
          if (!onError) throw error;
          onError(errorText(error));
          return undefined;
        }
      },
      onError ? undefined : t("Core installation completed"),
    );
  }
  function installCore() {
    void installRecommendedCore();
  }
  function openConfirmation(confirmation: Confirmation) {
    confirmationCompleted.current = false;
    setConfirm(confirmation);
  }
  function workspaceSaved(next: Workspace, add = false) {
    if (!mounted.current) return;
    ++request.current;
    setSnapshot((current) => {
      if (!current) return current;
      const previous = current.workspaces.find((w) => w.id === next.id);
      if (!previous && !add) return current;
      return {
        ...current,
        workspaces: previous
          ? current.workspaces.map((w) => (w.id === next.id ? next : w))
          : [...current.workspaces, next],
        // Save returns a workspace, not a validated endpoint. If the manager
        // assigned a different port, don't display or copy the old address.
        statuses:
          previous && previous.port !== next.port
            ? current.statuses.filter((s) => s.workspaceId !== next.id)
            : current.statuses,
      };
    });
  }
  function saved(next: Workspace) {
    if (!mounted.current) return;
    if (workspaceModal !== undefined) editorSaved.current = true;
    workspaceSaved(next, true);
    setSelected(next.id);
    setPage(
      needsRoute(next) || (usesCloudflare(next.access) && connectorSetup)
        ? "Connections"
        : "Dashboard",
    );
  }
  function settingsSaved(settings: Settings) {
    if (!mounted.current) return;
    ++request.current;
    setSnapshot((current) => (current ? { ...current, settings } : current));
  }
  const closeEditor = () => {
    setWorkspaceModal(undefined);
    void refresh(true);
  };
  async function confirmed() {
    setFeedback(null);
    if (confirm?.kind === "delete") {
      const target = snapshot?.workspaces.find(
        (item) => item.id === confirm.id,
      );
      if (!target) {
        setConfirm(null);
        setFeedback({
          kind: "error",
          message: t(
            "That workspace is no longer available. Nothing was removed.",
          ),
        });
        return;
      }
      if (
        isActive(
          snapshot?.statuses.find((item) => item.workspaceId === target.id),
        )
      ) {
        setConfirm(null);
        setFeedback({
          kind: "error",
          message: t("Stop this workspace before removing it."),
        });
        return;
      }
      const result = await run(
        "delete",
        async () => {
          await api.deleteWorkspace(target.id);
          return true;
        },
        t("Operation completed"),
        target.id,
      );
      if (result) {
        confirmationCompleted.current = true;
        setConfirm(null);
      }
    } else if (confirm?.kind === "quit") {
      await run("quit", api.quit);
      // The desktop may reject Quit; reveal the operation feedback rather
      // than leaving it behind the confirmation modal.
      setConfirm(null);
    }
  }
  const connectorSetup =
    available && snapshot?.cloudflaredAvailable === false ? (
      <ConnectorInstaller
        version={snapshot.cloudflaredInstallVersion}
        error={connectorError}
        setError={setConnectorError}
        run={run}
        busy={maintenanceBusy}
        t={t}
      />
    ) : null;
  const missingConnector =
    workspace && usesCloudflare(workspace.access) && connectorSetup;
  // Start brings up the local core before trying the connector.
  const incomplete = workspace && needsRoute(workspace);
  return (
    <div className="desktop-shell">
      <aside className={`sidebar ${menuOpen ? "is-open" : ""}`}>
        <div className="brand">
          <img
            className="brand-mark"
            alt=""
            src={
              new URL("../src-tauri/icons/128x128.png", import.meta.url).href
            }
          />
          <div>
            <strong>Coding Tools</strong>
            <span>MCP DESKTOP</span>
          </div>
          <ActionIcon
            className="mobile-close"
            variant="subtle"
            color="gray"
            aria-label={t("Close")}
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </ActionIcon>
        </div>
        <div className="workspace-switch">
          {!!snapshot?.workspaces.length && (
            <>
              <span className="nav-eyebrow">{t("WORKSPACE")}</span>
              <Select
                aria-label={t("Choose workspace")}
                placeholder={t("No workspaces yet")}
                value={selected || null}
                onChange={(id) => id && setSelected(id)}
                data={
                  snapshot?.workspaces.map((w) => ({
                    value: w.id,
                    label: snapshot.workspaces.some(
                      (other) =>
                        other.id !== w.id &&
                        other.name.trim().toLowerCase() ===
                          w.name.trim().toLowerCase(),
                    )
                      ? `${w.name} · ${w.path} (${w.id.slice(0, 8)})`
                      : w.name,
                  })) ?? []
                }
                disabled={
                  !snapshot?.workspaces.length ||
                  operations.some((item) => item.key === "quit")
                }
                leftSection={<FolderOpen size={15} />}
                allowDeselect={false}
              />
            </>
          )}
          <button
            className="add-workspace"
            onClick={() => openEditor(null)}
            disabled={busy || (available && !snapshot)}
          >
            <Plus size={15} />
            {t("New workspace")}
          </button>
        </div>
        <nav aria-label={t("Main navigation")}>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "active" : ""}`}
              aria-current={page === item.name ? "page" : undefined}
              disabled={
                !workspace &&
                item.name !== "Dashboard" &&
                item.name !== "Settings"
              }
              onClick={() => navigate(item.name)}
            >
              <item.icon size={18} />
              <span>{t(item.name)}</span>
              {page === item.name && <span className="nav-active-dot" />}
              {item.name === "Connections" &&
                status?.publicState === "error" && (
                  <span className="nav-warning-dot" />
                )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="runtime-mini">
            <span
              className={`runtime-indicator ${snapshot?.coreAvailable ? "installed" : ""}`}
            />
            <div>
              <strong>coding-tools-mcp</strong>
              <span>
                {t(
                  !available
                    ? "Desktop backend unavailable"
                    : !snapshot
                      ? "Unknown"
                      : snapshot.coreAvailable
                        ? "Installed"
                        : "Missing",
                )}
              </span>
            </div>
            <Terminal size={17} />
          </div>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label={t("Close")}
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="main-shell">
        <section className="topbar" aria-label={t("Window controls")}>
          <Group gap="sm">
            <ActionIcon
              className="mobile-menu"
              variant="subtle"
              color="gray"
              onClick={() => setMenuOpen(true)}
              aria-label={t("Open navigation")}
            >
              <Menu size={22} />
            </ActionIcon>
            <span className="breadcrumb-root">Coding Tools</span>
            <span className="breadcrumb-slash">/</span>
            <span>{t(page)}</span>
          </Group>
          <Group gap="md">
            {snapshot && !workspace && page !== "Settings" && (
              <Button
                size="compact-sm"
                variant="subtle"
                color="gray"
                leftSection={<Languages size={16} />}
                disabled={!!settingsBusy}
                onClick={async () => {
                  const settings = await run("settings", () =>
                    api.saveSettings({
                      ...snapshot.settings,
                      language:
                        snapshot.settings.language === "en" ? "zh" : "en",
                    }),
                  );
                  if (settings) settingsSaved(settings);
                }}
              >
                {snapshot.settings.language === "en" ? "简体中文" : "English"}
              </Button>
            )}
            <Tooltip label={t(colorScheme === "dark" ? "Light" : "Dark")}>
              <ActionIcon
                variant="default"
                size={32}
                onClick={toggleColorScheme}
                aria-label={t(colorScheme === "dark" ? "Light" : "Dark")}
              >
                {colorScheme === "dark" ? (
                  <Sun size={17} />
                ) : (
                  <Moon size={17} />
                )}
              </ActionIcon>
            </Tooltip>
          </Group>
        </section>
        <main className="content">
          {!available && (
            <Alert
              mb="lg"
              color="orange"
              icon={<CircleAlert size={18} />}
              title={t("Desktop backend unavailable")}
              role="alert"
            >
              {t(
                "Browser preview only. No services are running here. Open the desktop app to create and manage real workspaces.",
              )}
            </Alert>
          )}
          {loadError && available && (
            <Alert
              mb="lg"
              color="red"
              title={t(
                snapshot
                  ? "Unable to refresh status"
                  : "Could not load workspaces",
              )}
              role="alert"
            >
              {t(loadError)}
              <Button
                ml="sm"
                size="xs"
                color="red"
                variant="light"
                onClick={() => void refresh()}
              >
                {t("Retry")}
              </Button>
            </Alert>
          )}
          {maintenanceLabel && (
            <Alert
              mb="lg"
              color="blue"
              role="status"
              aria-label={t("Background operation")}
            >
              <Text fw={600}>{t(maintenanceLabel)}</Text>
              {t(
                "You can switch workspaces and stop services that are not busy.",
              )}
            </Alert>
          )}
          {snapshot?.migrationNotice && (
            <Alert mb="lg" color="blue">
              {snapshot.migrationNotice}
            </Alert>
          )}
          {needsCore && workspace && !active && page !== "Settings" && (
            <Alert
              mb="lg"
              color="orange"
              icon={<CircleAlert size={18} />}
              title={t("Core installation required")}
            >
              {t(
                "First setup needs internet to download the Core and, if needed, Python.",
              )}
            </Alert>
          )}
          {loading ? (
            <div className="loading-screen">
              <Loader color="teal" />
              <Text c="dimmed">{t("Loading your workspaces…")}</Text>
            </div>
          ) : page === "Settings" ? (
            <SettingsPage
              settings={
                snapshot?.settings ?? { language: "en", closeToTray: true }
              }
              available={available && !!snapshot}
              coreAvailable={snapshot?.coreAvailable ?? null}
              rollbackAvailable={snapshot?.rollbackAvailable}
              cloudflaredAvailable={snapshot?.cloudflaredAvailable ?? null}
              connectorSetup={connectorSetup}
              run={run}
              busy={settingsBusy}
              maintenanceBusy={maintenanceBusy}
              runtimeBusy={workspaceBusy}
              anyBusy={busy}
              runWorkspace={runWorkspace}
              onQuit={() => openConfirmation({ kind: "quit" })}
              onSettingsSaved={settingsSaved}
              workspace={workspace}
              status={status}
              onSaved={workspaceSaved}
              onContinue={() =>
                workspace ? navigate("Dashboard") : openEditor(null)
              }
              t={t}
            />
          ) : !workspace ? (
            <section className="setup-guide">
              <Title order={1}>
                {t("Connect a project to your MCP client")}
              </Title>
              <Text c="dimmed" mt="sm">
                {t(
                  "Desktop runs a server for each folder you choose. Start locally without a Cloudflare account.",
                )}
              </Text>
              <Paper withBorder component="ol" className="setup-list">
                <li>
                  <div className="setup-icon">
                    {snapshot?.coreAvailable ? (
                      <Check size={20} />
                    ) : (
                      <Terminal size={19} />
                    )}
                  </div>
                  <div>
                    <Text fw={620}>{t("MCP server")}</Text>
                    <Text c="dimmed" size="sm">
                      {t(
                        snapshot?.coreAvailable
                          ? "Core is installed on this computer."
                          : "Download Core with its own Python runtime, or choose an existing program in the next step.",
                      )}
                    </Text>
                  </div>
                  {needsCore && (
                    <Button
                      leftSection={<Download size={15} />}
                      onClick={installCore}
                      loading={maintenanceBusy === "install"}
                      disabled={
                        !!maintenanceBusy && maintenanceBusy !== "install"
                      }
                    >
                      {t("Install core")}
                    </Button>
                  )}
                </li>
                <li>
                  <div className="setup-icon">
                    <FolderOpen size={19} />
                  </div>
                  <div>
                    <Text fw={620}>{t("Project folder")}</Text>
                    <Text c="dimmed" size="sm">
                      {t(
                        "A workspace links one folder to one server. You can change its permissions later.",
                      )}
                    </Text>
                  </div>
                  <Button
                    variant={needsCore ? "default" : "filled"}
                    rightSection={<ArrowRight size={15} />}
                    disabled={busy || (available && !snapshot)}
                    onClick={() => openEditor(null)}
                  >
                    {t("Create your first workspace")}
                  </Button>
                </li>
                <li>
                  <div className="setup-icon">
                    <Globe2 size={19} />
                  </div>
                  <div>
                    <Text fw={620}>{t("Connect a client")}</Text>
                    <Text c="dimmed" size="sm">
                      {t(
                        "Once the server starts, copy its address or JSON configuration from Connections.",
                      )}
                    </Text>
                  </div>
                </li>
              </Paper>
            </section>
          ) : (
            <>
              <div className="workspace-heading">
                <div>
                  <div className="workspace-kicker">
                    <span className="workspace-symbol">
                      <FolderOpen size={16} />
                    </span>
                    {t("WORKSPACE")}
                    <StateBadge state={status?.state} t={t} />
                  </div>
                  <Title order={1}>{workspace.name}</Title>
                  <button
                    className="folder-path mono"
                    onClick={() =>
                      void runWorkspace("open", () =>
                        api.openWorkspace(workspace.id),
                      )
                    }
                    disabled={!!workspaceBusy}
                  >
                    {workspace.path}
                    <ArrowUpRight size={13} />
                  </button>
                </div>
                <Group gap="xs" className="workspace-controls">
                  {active || status?.portReleasePending ? (
                    <>
                      <Button
                        variant="default"
                        leftSection={<RefreshCw size={15} />}
                        disabled={
                          !!workspaceBusy ||
                          transitional ||
                          !!status?.portReleasePending ||
                          (needsCore && !!maintenanceBusy)
                        }
                        loading={needsCore && maintenanceBusy === "install"}
                        onClick={() =>
                          needsCore
                            ? installCore()
                            : void runWorkspace("restart", () =>
                                api.restart(workspace.id),
                              )
                        }
                      >
                        {t(needsCore ? "Install core" : "Restart")}
                      </Button>
                      <Button
                        color="red"
                        variant="light"
                        leftSection={<Square size={14} />}
                        loading={workspaceBusy === "stop"}
                        disabled={
                          (!!workspaceBusy && workspaceBusy !== "stop") ||
                          transitional
                        }
                        onClick={() =>
                          void runWorkspace(
                            "stop",
                            () => api.stop(workspace.id),
                            t("Workspace stopped"),
                          )
                        }
                      >
                        {t("Stop workspace")}
                      </Button>
                    </>
                  ) : needsCore ? (
                    <Button
                      leftSection={<Terminal size={16} />}
                      loading={maintenanceBusy === "install"}
                      disabled={
                        (!!maintenanceBusy && maintenanceBusy !== "install") ||
                        !available
                      }
                      onClick={installCore}
                    >
                      {t("Install core")}
                    </Button>
                  ) : incomplete ? (
                    page !== "Connections" ? (
                      <Button
                        rightSection={<ArrowRight size={15} />}
                        onClick={() => navigate("Connections")}
                      >
                        {t("Finish setup")}
                      </Button>
                    ) : null
                  ) : (
                    <Button
                      leftSection={<Play size={16} />}
                      loading={workspaceBusy === "start"}
                      disabled={
                        (!!workspaceBusy && workspaceBusy !== "start") ||
                        !available
                      }
                      onClick={() =>
                        void runWorkspace("start", () =>
                          api.start(workspace.id),
                        )
                      }
                    >
                      {t("Start workspace")}
                    </Button>
                  )}
                </Group>
              </div>
              {status?.portReleasePending && (
                <Alert
                  mb="lg"
                  color="orange"
                  title={t("Port is still unavailable")}
                >
                  {t(
                    "Owned processes have stopped, but the port is not available. Retry Stop to check again, or edit this workspace to choose another port. No unrelated process will be stopped.",
                  )}
                </Alert>
              )}
              {page === "Dashboard" ? (
                <>
                  {missingConnector && !active && !needsCore && !incomplete && (
                    <Alert mb="md" color="blue">
                      {t(
                        "You can start the local service now. For public access, install cloudflared in Connections.",
                      )}
                    </Alert>
                  )}
                  <div className="endpoint-grid">
                    <EndpointCard
                      status={status}
                      access={workspace.access}
                      isPublic={false}
                      onConfigure={() => navigate("Connections")}
                      t={t}
                      onCopy={(endpoint) => void copyEndpoint(endpoint)}
                    />
                    <EndpointCard
                      status={status}
                      access={workspace.access}
                      isPublic
                      t={t}
                      onCopy={(endpoint) => void copyEndpoint(endpoint)}
                      onConfigure={() => navigate("Connections")}
                    />
                  </div>
                  <div className="metrics-grid">
                    {[
                      {
                        icon: Cpu,
                        label: "CPU usage",
                        value: status
                          ? `${status.cpuPercent.toFixed(1)}%`
                          : "—",
                        detail:
                          status?.state === "running"
                            ? "Running"
                            : "Not running",
                      },
                      {
                        icon: HardDrive,
                        label: "Memory",
                        value: status
                          ? `${(status.memoryBytes / 1024 / 1024).toFixed(1)} MB`
                          : "—",
                        detail: status?.pid
                          ? `PID ${status.pid}`
                          : "Not running",
                      },
                      {
                        icon: Timer,
                        label: "Uptime",
                        value: status
                          ? formatDuration(status.uptimeSeconds)
                          : "—",
                        detail:
                          status?.state === "running"
                            ? "Running"
                            : "Not running",
                      },
                      {
                        icon: Terminal,
                        label: "Core version",
                        value:
                          (workspace.coreCommand.length
                            ? status?.localState === "ready" &&
                              status.coreVersion
                            : status?.coreVersion || workspace.coreVersion) ||
                          "—",
                        detail:
                          workspace.permissionMode === "safe"
                            ? "Mode: Safe"
                            : "Mode: Trusted",
                      },
                    ].map((metric) => (
                      <div className="metric-card" key={metric.label}>
                        <div className="metric-label">
                          <metric.icon size={16} />
                          {t(metric.label)}
                        </div>
                        <div className="metric-value">{metric.value}</div>
                        <div className="metric-detail">{t(metric.detail)}</div>
                      </div>
                    ))}
                  </div>
                  {status?.publicState === "error" && (
                    <Alert
                      mt="lg"
                      color="orange"
                      title={t("Public access")}
                      icon={<CircleAlert size={18} />}
                    >
                      {t(
                        ["running", "ready", "online", "ok"].includes(
                          status.localState,
                        )
                          ? "Local service remains available. Fix the tunnel without restarting your tools."
                          : "Local service is not running. Start it before retrying the tunnel.",
                      )}
                      <Button
                        size="xs"
                        variant="light"
                        ml="sm"
                        onClick={() => navigate("Connections")}
                      >
                        {t("Configure access")}
                      </Button>
                    </Alert>
                  )}
                  <Paper withBorder className="activity-panel">
                    <div className="panel-title">
                      <Group gap="xs">
                        <ActivityIcon size={18} />
                        <Text component="h2" fw={650}>
                          {t("Recent tool calls")}
                        </Text>
                        {calls.length > 0 && (
                          <Badge color="gray" variant="light" size="sm">
                            {calls.length}
                          </Badge>
                        )}
                      </Group>
                      <Button
                        size="compact-xs"
                        variant="subtle"
                        rightSection={<ArrowRight size={14} />}
                        onClick={() => navigate("Activity")}
                      >
                        {t("View all")}
                      </Button>
                    </div>
                    {status?.activityState === "unavailable" &&
                      calls.length > 0 && (
                        <Alert
                          color="yellow"
                          m="md"
                          title={t("Tool history unavailable")}
                        >
                          {t(
                            "This Core can run tools, but does not record tool-call history. You can still connect and use it.",
                          )}
                        </Alert>
                      )}
                    {activityError ? (
                      <Alert
                        color="red"
                        m="md"
                        title={t("Could not load activity")}
                      >
                        {activityError}
                      </Alert>
                    ) : (
                      <CallList
                        unavailable={status?.activityState === "unavailable"}
                        calls={calls}
                        t={t}
                        language={snapshot?.settings.language ?? "en"}
                        limit={5}
                      />
                    )}
                  </Paper>
                </>
              ) : page === "Connections" ? (
                <ConnectionsPage
                  // Only a changed saved route should reset drafts and any pending DNS confirmation.
                  key={JSON.stringify([
                    workspace.id,
                    workspace.access,
                    workspace.publicUrl,
                    workspace.tunnelName,
                    workspace.tunnelName ? null : workspace.name,
                    workspace.credentialsFile,
                    workspace.tokenConfigured,
                  ])}
                  workspace={workspace}
                  status={status}
                  run={runWorkspace}
                  busy={workspaceBusy}
                  maintenanceBusy={maintenanceBusy}
                  connectorSetup={missingConnector}
                  t={t}
                  onEdit={() => openEditor(workspace)}
                  onRemove={() =>
                    openConfirmation({
                      kind: "delete",
                      id: workspace.id,
                      name: workspace.name,
                    })
                  }
                  onCopy={copy}
                  onSaved={workspaceSaved}
                />
              ) : page === "Activity" ? (
                <ActivityPage
                  calls={calls}
                  error={activityError}
                  status={status}
                  language={snapshot?.settings.language ?? "en"}
                  t={t}
                />
              ) : page === "Diagnostics" ? (
                <DiagnosticsPage
                  key={workspace.id}
                  status={status}
                  workspace={workspace}
                  run={runWorkspace}
                  busy={workspaceBusy}
                  t={t}
                />
              ) : null}
            </>
          )}
        </main>
        <footer className="main-footer">
          <span>
            Coding Tools MCP <span className="footer-dot">·</span> Desktop
          </span>
          <span>
            {available
              ? status?.checkedAt
                ? `${t("Last checked")} ${formatTime(status.checkedAt, snapshot?.settings.language)}`
                : ""
              : "BROWSER PREVIEW"}
          </span>
        </footer>
      </div>
      {feedback && (
        <div
          className="operation-feedback"
          role="region"
          aria-label={t("Operation feedback")}
        >
          <Alert
            className="operation-alert"
            tabIndex={feedback.kind === "error" ? 0 : undefined}
            color={feedback.kind === "error" ? "red" : "teal"}
            variant="filled"
            icon={
              feedback.kind === "error" ? (
                <CircleAlert size={17} />
              ) : (
                <Check size={17} />
              )
            }
            withCloseButton
            closeButtonLabel={t("Dismiss notification")}
            onClose={() => setFeedback(null)}
            role={feedback.kind === "error" ? "alert" : "status"}
            aria-atomic="true"
          >
            {feedback.message}
          </Alert>
        </div>
      )}
      {workspaceModal !== undefined && (
        <WorkspaceModal
          opened={page !== "Settings"}
          workspace={workspaceModal}
          workspaceNames={snapshot?.workspaces.map((item) => item.name) ?? []}
          locked={
            !!workspaceModal &&
            isActive(
              snapshot?.statuses.find(
                (s) => s.workspaceId === workspaceModal.id,
              ),
            )
          }
          onClose={closeEditor}
          onSaved={saved}
          onStarted={applyStatus}
          coreAvailable={!missingCore}
          onInstallCore={installRecommendedCore}
          installBusy={maintenanceBusy}
          connectorSetup={connectorSetup}
          t={t}
        />
      )}{" "}
      {confirm && (
        <ConfirmModal
          title={t(
            confirm.kind === "delete"
              ? "Remove this workspace?"
              : "Quit and stop services?",
          )}
          detail={`${confirm.kind === "delete" ? `${confirm.name}\n` : ""}${t(
            confirm.kind === "delete"
              ? "This removes the saved configuration. Your source files are never deleted. Backups and logs are retained."
              : "All running workspaces will be stopped.",
          )}`}
          label={t(confirm.kind === "delete" ? "Remove" : "Quit")}
          requiresAcknowledgement={confirm.kind === "delete"}
          onConfirm={() => void confirmed()}
          onClose={() => setConfirm(null)}
          busy={
            !!blockingOperation(operations, {
              key: confirm.kind,
              workspaceId: confirm.kind === "delete" ? confirm.id : undefined,
            })
          }
          t={t}
        />
      )}
    </div>
  );
}
