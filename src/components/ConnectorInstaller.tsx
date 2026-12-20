import { Alert, Button, Group, Text } from "@mantine/core";
import { Cloud, Download, ArrowUpRight } from "lucide-react";
import { api } from "../api";
import type { RunAction } from "../App";
import { errorText } from "../types";
import type { Translate } from "../i18n";

export function ConnectorInstaller({
  version,
  error,
  setError,
  run,
  busy,
  t,
}: {
  version?: string | null;
  error: string;
  setError: (message: string) => void;
  run: RunAction;
  busy: string;
  t: Translate;
}) {
  const installing = busy === "install-connector";
  function install() {
    void run("install-connector", async () => {
      setError("");
      try {
        return await api.installCloudflared();
      } catch (e) {
        // Keep errors inside the wizard, not behind its modal.
        setError(errorText(e));
        return false;
      }
    });
  }
  return (
    <Alert
      color="blue"
      icon={<Cloud size={18} />}
      title={t("Cloudflare needs cloudflared")}
    >
      <Text size="sm">
        {version
          ? t(
              "Desktop downloads and verifies the official release for this app only. Installing it does not open a tunnel.",
            )
          : t(
              "Install the connector on this computer. Desktop checks for it automatically.",
            )}
      </Text>
      <Group gap="xs" mt="sm">
        {version && (
          <Button
            size="xs"
            leftSection={<Download size={14} />}
            onClick={install}
            disabled={!!busy}
            loading={installing}
          >
            {t("Install cloudflared")} {version}
          </Button>
        )}
        <Button
          size="xs"
          variant="subtle"
          rightSection={<ArrowUpRight size={13} />}
          onClick={() =>
            void run("open-cloudflare-help", () =>
              api.openSetupHelp("cloudflare"),
            )
          }
        >
          {t("Cloudflare installation instructions")}
        </Button>
      </Group>
      {error && (
        <Text role="alert" c="red" size="sm" mt="xs">
          {t(error)}
        </Text>
      )}
    </Alert>
  );
}
