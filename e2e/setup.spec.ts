import { expect, test, type Page } from "@playwright/test";
import { changeError, ipcCalls, mockDesktop, resumeIpc } from "./fixtures";
import { fixtureSnapshot } from "../src/test/fixtures";
import { translator } from "../src/i18n";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "artifacts/" + name + "-mocked-ipc.png",
    fullPage: true,
    animations: "disabled",
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}

const initial = () => ({
  ...fixtureSnapshot({ empty: true }),
  cloudflaredAvailable: false,
  cloudflaredInstallVersion: "test-version",
});

for (const language of ["en", "zh"] as const) {
  const t = translator(language);
  test(
    "local shortcut reviews the inferred folder without starting or installing in " +
      language,
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 840 });
      await mockDesktop(page, { snapshot: initial() });
      await page.goto("/");
      if (language === "zh") await button(page, "简体中文").click();
      await expect(
        button(page, t("Create your first workspace")),
      ).toBeVisible();
      await capture(page, "first-run-" + language);
      await button(page, t("Create your first workspace")).click();
      const path = page.getByLabel(t("Folder path"));
      const name = page.getByLabel(t("Workspace name"));
      await path.fill("C:\\\\Project Files\\\\New app\\\\");
      await expect(name).toHaveValue("New app");
      await button(page, t("Browse")).click();
      await expect(name).toHaveValue("picked-project");
      await name.fill("Custom name");
      await path.fill("/test-fixtures/project");
      await expect(name).toHaveValue("Custom name");
      await capture(page, "folder-" + language);
      await button(page, t("Review local setup")).click();
      await expect(
        page.getByRole("heading", { name: t("Check your settings") }),
      ).toBeVisible();
      expect(await ipcCalls(page, "validate_workspace_path")).toHaveLength(1);
      expect(await ipcCalls(page, "save_workspace")).toHaveLength(0);
      await button(page, t("Create workspace")).click();
      await expect(page.getByRole("dialog")).toBeHidden();
      expect(await ipcCalls(page, "install_cloudflared")).toHaveLength(0);
      expect(await ipcCalls(page, "start_workspace")).toHaveLength(0);
      expect(
        (await ipcCalls(page, "save_workspace"))[0].args?.workspace,
      ).toMatchObject({
        access: "local",
        auth: "noauth",
        permissionMode: "safe",
        name: "Custom name",
      });
    },
  );

  test(
    "named setup survives a failed install and never opens a tunnel on its own in " +
      language,
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 840 });
      const snapshot = initial();
      snapshot.settings.language = language;
      const failed =
        "Cloudflare download failed verification. Nothing was installed.";
      await mockDesktop(page, {
        snapshot,
        errors: { install_cloudflared: failed },
        heldCommands: ["install_cloudflared"],
      });
      await page.goto("/");
      await button(page, t("Create your first workspace")).click();
      await button(page, t("Browse")).click();
      await button(page, t("Continue")).click();
      await page
        .getByRole("textbox", { name: t("Access"), exact: true })
        .click();
      await page
        .getByRole("option", { name: t("Stable public access") })
        .click();
      const install = button(page, t("Install cloudflared") + " test-version");
      await expect(install).toBeVisible();
      expect(await ipcCalls(page, "install_cloudflared")).toHaveLength(0);
      await capture(page, "connector-" + language);
      await install.click();
      await button(page, t("Continue")).click();
      await expect(install).toBeDisabled();
      await resumeIpc(page, "install_cloudflared");
      await expect(page.getByRole("dialog")).toContainText(t(failed));
      await button(page, t("Back")).click();
      await expect(page.getByRole("dialog")).toContainText(t(failed));
      await changeError(page, "install_cloudflared");
      await install.click();
      await expect(install).toBeHidden();
      await button(page, t("Continue")).click();
      await expect(button(page, t("Create and start"))).toBeDisabled();
      await button(page, t("Create workspace")).click();
      await expect(button(page, t("Authorize Cloudflare"))).toBeVisible();
      await expect(button(page, t("Start workspace"))).toHaveCount(0);
      expect(await ipcCalls(page, "install_cloudflared")).toHaveLength(2);
      for (const command of [
        "start_workspace",
        "cloudflare_login",
        "setup_named_tunnel",
      ])
        expect(await ipcCalls(page, command)).toHaveLength(0);
    },
  );
}

test("cancelled install keeps manual help available and no access changes", async ({
  page,
}) => {
  await mockDesktop(page, { snapshot: initial(), confirmConnector: false });
  await page.goto("/");
  await button(page, "Settings").click();
  const install = button(page, "Install cloudflared test-version");
  await install.click();
  await expect(install).toBeEnabled();
  await button(page, "Cloudflare installation instructions").click();
  expect(await ipcCalls(page, "open_setup_help")).toHaveLength(1);
  expect(await ipcCalls(page, "save_workspace")).toHaveLength(0);
  expect(await ipcCalls(page, "cloudflare_login")).toHaveLength(0);
});

test("unsupported hardware offers the manual path, never an unverified binary", async ({
  page,
}) => {
  const snapshot = {
    ...initial(),
    cloudflaredInstallVersion: null,
    coreAvailable: false,
  };
  await mockDesktop(page, { snapshot });
  await page.setViewportSize({ width: 840, height: 600 });
  await page.goto("/");
  await expect(button(page, "Install core")).toBeVisible();
  await expect(
    page.getByText("Connect a client", { exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await capture(page, "first-run-minimum");
  await button(page, "Settings").click();
  await expect(
    button(page, "Cloudflare installation instructions"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Install cloudflared/ }),
  ).toHaveCount(0);
  expect(await ipcCalls(page, "install_cloudflared")).toHaveLength(0);
});

test("editing a remote draft back to local does not store discarded secrets", async ({
  page,
}) => {
  await mockDesktop(page, { snapshot: initial() });
  await page.goto("/");
  await button(page, "Create your first workspace").click();
  await button(page, "Browse").click();
  await button(page, "Continue").click();
  const access = page.getByRole("textbox", { name: "Access", exact: true });
  await access.click();
  await page.getByRole("option", { name: "Stable public access" }).click();
  await page
    .getByRole("textbox", { name: "Authentication", exact: true })
    .click();
  await page.getByRole("option", { name: "Browser sign-in (OAuth)" }).click();
  await expect(
    page.getByText(/Enter your permanent HTTPS address before saving/),
  ).toBeVisible();
  await button(page, "Continue").click();
  await expect(
    page.getByText("OAuth requires a stable HTTPS URL."),
  ).toBeVisible();
  await page.getByLabel("Public HTTPS URL").fill("https://example.com/path");
  await button(page, "Continue").click();
  await expect(
    page.getByText(/Public address must be an HTTPS origin/),
  ).toBeVisible();
  await page.getByLabel("Cloudflare tunnel token").fill("TEST-ONLY-NONSECRET");
  await access.click();
  await page.getByRole("option", { name: "Only this device" }).click();
  await button(page, "Continue").click();
  await button(page, "Create workspace").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  expect((await ipcCalls(page, "save_workspace"))[0].args?.secrets).toEqual({});
  expect(await ipcCalls(page, "install_cloudflared")).toHaveLength(0);
});

test("review explains Trusted, keeps keyboard focus, and allows a safe change of mind", async ({
  page,
}) => {
  await mockDesktop(page, { snapshot: initial() });
  await page.setViewportSize({ width: 840, height: 600 });
  await page.goto("/");
  await button(page, "Create your first workspace").click();
  await button(page, "Browse").click();
  await button(page, "Continue").click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "Who can connect?" }),
  ).toBeFocused();
  await dialog.getByText("Trusted", { exact: true }).click();
  const note = dialog.getByText(/Trusted allows network requests/);
  await expect(note).toBeVisible();
  await expect(button(page, "Continue")).toBeInViewport({ ratio: 1 });
  await button(page, "Continue").click();
  await expect(
    dialog.getByRole("heading", { name: "Check your settings" }),
  ).toBeFocused();
  await expect(note).toBeVisible();
  await expect(button(page, "Create and start")).toBeInViewport({ ratio: 1 });
  await capture(page, "review-trusted-minimum");
  await button(page, "Back").click();
  await dialog.getByText("Safe", { exact: true }).click();
  await button(page, "Continue").click();
  await expect(note).toHaveCount(0);
  await button(page, "Create workspace").click();
  await expect(dialog).toHaveCount(0);
  expect(
    (await ipcCalls(page, "save_workspace"))[0].args?.workspace,
  ).toMatchObject({ permissionMode: "safe", access: "local" });
  expect(await ipcCalls(page, "start_workspace")).toHaveLength(0);
});

test("saving a new domain updates the same workspace's DNS confirmation", async ({
  page,
}) => {
  const snapshot = fixtureSnapshot({ stopped: true });
  const workspace = snapshot.workspaces[0];
  Object.assign(workspace, {
    access: "named",
    auth: "bearer",
    name: "我的项目",
    publicUrl: "https://old.example.test",
  });
  await mockDesktop(page, { snapshot });
  await page.goto("/");
  await button(page, "Connections").click();
  const hostname = page.getByLabel("Hostname", { exact: true });
  await expect(hostname).toHaveValue("old.example.test");
  await button(page, "Edit workspace").click();
  await page.getByLabel("Public HTTPS URL").fill("https://new.example.test");
  await button(page, "Save changes").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(hostname).toHaveValue("new.example.test");
  await expect(page.getByLabel("Tunnel name")).toHaveValue(
    /^[a-z0-9][a-z0-9-]*$/,
  );
  await button(page, "Create tunnel and DNS").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("new.example.test");
  await expect(dialog).not.toContainText("old.example.test");
  expect(await ipcCalls(page, "setup_named_tunnel")).toHaveLength(0);
});

test("a missing connector does not block a configured workspace's local service", async ({
  page,
}) => {
  const snapshot = fixtureSnapshot({ stopped: true, tunnelFailure: true });
  snapshot.cloudflaredAvailable = false;
  await mockDesktop(page, { snapshot });
  await page.goto("/");
  await expect(button(page, "Start workspace")).toBeEnabled();
  await button(page, "Connections").click();
  await expect(button(page, "Create tunnel and DNS")).toBeDisabled();
  await button(page, "Start workspace").click();
  await expect(button(page, "Stop workspace")).toBeEnabled();
  await expect(page.locator(".local-card")).toContainText(
    "http://127.0.0.1:8765/mcp",
  );
  expect(await ipcCalls(page, "start_workspace")).toHaveLength(1);
  for (const command of [
    "install_cloudflared",
    "save_workspace",
    "setup_named_tunnel",
  ])
    expect(await ipcCalls(page, command)).toHaveLength(0);
});
