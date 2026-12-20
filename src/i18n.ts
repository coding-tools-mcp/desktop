export type Language = "en" | "zh";
const zh: Record<string, string> = {
  "Installing cloudflared…": "正在安装 cloudflared…",
  "Cloudflare needs cloudflared": "请先安装 Cloudflare 连接器",
  "Desktop downloads and verifies the official release for this app only. Installing it does not open a tunnel.":
    "仅为本应用下载并校验官方版本。安装不会开启隧道。",
  "Install the connector on this computer. Desktop checks for it automatically.":
    "请在这台电脑上手动安装连接器，应用会自动检测。",
  "Install cloudflared": "安装 cloudflared",
  "Use the Cloudflare installation instructions for this platform.":
    "请按 Cloudflare 官方说明在此平台手动安装。",
  "Could not read the CA bundle in SSL_CERT_FILE":
    "无法读取 SSL_CERT_FILE 指定的证书文件。请检查该设置或手动安装 cloudflared。",
  "Could not download cloudflared. Check your connection or install it manually.":
    "无法下载 cloudflared，请检查网络或手动安装。",
  "The cloudflared download is too large. Nothing was installed.":
    "cloudflared 下载文件过大，已取消安装。",
  "Cloudflare download failed verification. Nothing was installed.":
    "Cloudflare 文件校验失败，已取消安装。",
  "Could not unpack cloudflared. Nothing was installed.":
    "无法解压 cloudflared，已取消安装。",
  "Connect a project to your MCP client": "让 MCP 客户端访问你的项目",
  "Desktop runs a server for each folder you choose. Start locally without a Cloudflare account.":
    "每个项目文件夹都有独立的服务。只在本机使用，不需要 Cloudflare 账号。",
  "Window controls": "窗口控制",
  "Public access requires authentication.": "公网访问必须启用身份验证。",
  "MCP server": "MCP 服务",
  "Core is installed on this computer.": "这台电脑已安装核心程序。",
  "Download Core with its own Python runtime, or choose an existing program in the next step.":
    "下载核心程序及其专用的 Python 环境，或在下一步选择已有程序。",
  "Project folder": "项目文件夹",
  "A workspace links one folder to one server. You can change its permissions later.":
    "选择一个文件夹作为工作区。以后也可以更改权限。",
  "Once the server starts, copy its address or JSON configuration from Connections.":
    "启动服务后，前往「连接」复制服务地址或 JSON 配置。",
  "Finish setup": "继续设置",
  "You can start the local service now. For public access, install cloudflared in Connections.":
    "现在就能启动本机服务。如需公网访问，请到「连接」安装 cloudflared。",
  "Enter your permanent HTTPS address before saving. You can set up the tunnel later in Connections.":
    "请先填写固定的 HTTPS 地址再保存。隧道可以稍后到「连接」设置。",
  "Public address must be an HTTPS origin with no path, credentials, query or fragment":
    "请输入 HTTPS 域名，不要附加路径、账号、密码、查询参数或锚点。",
  "Enter an HTTPS origin such as https://mcp.example.com":
    "请输入 HTTPS 地址，例如 https://mcp.example.com。",
  "Pick the project folder, not your entire home directory.":
    "请选择一个项目文件夹，不要选整个用户主目录。",
  "Only apps on this device can connect. You can change access later.":
    "仅本机应用可以连接。以后也可以更改访问方式。",
  "Have a tunnel? Enter its HTTPS address and token. Otherwise, save first and finish in Connections.":
    "已有隧道？填写 HTTPS 地址和令牌。还没有的话，先保存，再到「连接」设置。",
  "Optional if you’ll create a tunnel in Connections.":
    "如果打算在「连接」里新建隧道，这里可以留空。",
  "Safe allows file edits but restricts network commands and inline scripts. It is not read-only.":
    "安全模式限制联网命令和内联脚本，但仍允许修改文件，并非只读。",
  "Trusted allows network requests and inline scripts. Only use it with projects and clients you trust.":
    "信任模式允许联网和运行内联脚本。请只用于你信任的项目和客户端。",
  "Which folder should your client use?": "允许客户端访问哪个文件夹？",
  "File edits allowed. No public address.": "允许修改文件，不开放公网访问。",
  "Review local setup": "直接确认本机设置",
  "Who can connect?": "允许谁连接？",
  "Check your settings": "确认工作区设置",
  "Go back to enter your proxy’s HTTPS address. You can also save now and edit it later.":
    "请返回填写代理的 HTTPS 地址。也可以先保存，稍后编辑。",
  "Save this workspace first, then set up your domain and tunnel in Connections. Nothing will start yet.":
    "先保存工作区，再到「连接」设置域名和隧道。保存后不会自动启动。",
  "When running, this server accepts connections from apps on this computer without sign-in.":
    "服务启动后，本机上的应用无需登录就能连接。",
  "Copy the address into your MCP client, or use Copy config for JSON.":
    "把服务地址填入 MCP 客户端。需要 JSON 时，选择「复制配置」。",
  "Use your own domain. If you already have a tunnel token, add it in Edit workspace instead.":
    "绑定自己的域名。如果已有隧道令牌，请改到「编辑工作区」中填写。",
  "Choose Edit workspace and enter the HTTPS address of your proxy to finish setup.":
    "选择「编辑工作区」，输入代理的 HTTPS 地址即可完成设置。",
  "The last 200 tool calls for this workspace.":
    "此工作区最近的 200 次工具调用。",
  "This workspace has no public address. Use a tunnel or proxy to connect from another device.":
    "此工作区没有公网地址。若要从其他设备连接，请设置隧道或代理。",
  "There’s no public address yet. Check the access settings and connector status.":
    "暂时没有公网地址，请检查访问设置和连接器状态。",
  "Install core": "安装核心",
  "First setup needs internet to download the Core and, if needed, Python.":
    "首次设置需要联网下载核心，并在需要时下载 Python。",
  "Choose or enter an executable path": "选择或输入可执行文件路径",
  "Core installation required": "需要安装核心",
  "Install Core before creating and starting a workspace.":
    "请先安装核心，再创建并启动工作区。",
  "Back to workspace": "返回工作区",
  "For example, 0.5.0": "例如：0.5.0",
  "Enter a published version. The example is not filled in automatically.":
    "请输入已发布的版本号，示例不会自动填入。",
  "Local service is offline. You can copy this configuration, but start the workspace before connecting a client.":
    "本地服务处于离线状态。可以复制配置，但连接客户端前请先启动工作区。",
  "Local service is not ready. You can copy this configuration, but confirm it is running and healthy before connecting a client.":
    "本地服务尚未就绪。可以复制配置，但连接客户端前请确认工作区已启动且服务正常。",
  "Core readiness check timed out": "核心就绪检查超时",
  "Current startup output:": "本次启动输出：",
  "Could not open a fresh runtime log": "无法创建本次运行日志",
  "Choose a project folder, not your entire home directory":
    "请选择具体的项目文件夹，不要选择整个用户主目录。",
  "Choose the installed coding-tools-mcp executable, not another program":
    "请选择已安装的 coding-tools-mcp 可执行文件，而不是其他程序。",
  "Port is already in use. Choose another port.":
    "此端口已被占用，请换一个端口。",
  "Permission denied for this port. Choose another port.":
    "没有权限使用此端口，请换一个端口。",
  "Could not check whether this port is available": "无法检查此端口是否可用：",
  "Clipboard text is not supported": "剪贴板不支持此文本。",
  "The system clipboard is unavailable": "系统剪贴板不可用。",
  "This Core can run tools, but does not record tool-call history. You can still connect and use it.":
    "此版本不记录工具调用历史，但不影响连接和使用工具。",
  "The recommended Core 0.5.0 works for connecting and running tools. Tool-call history is not included in this release.":
    "推荐版本 0.5.0 支持连接和使用工具，本版本不含工具调用历史。",
  "Not running. Start the workspace to check its connection.":
    "尚未运行。请启动工作区后检查连接。",
  "No tool calls recorded yet.": "暂未记录工具调用。",
  "Core was not found. Open Settings to install the recommended version or choose an existing Core.":
    "找不到核心。请在设置中安装推荐版本或选择已安装的核心。",
  "Open installation log folder": "打开安装日志所在文件夹",
  "View official Core releases": "查看官方核心版本",
  "Cloudflare installation instructions": "查看 Cloudflare 安装说明",
  "Cloudflare connector is not installed. Local MCP remains available.":
    "未安装 Cloudflare 连接器。本地 MCP 仍可用。",
  "Install the Cloudflare connector before setting up public access.":
    "请先安装 Cloudflare 连接器，再配置公网访问。",
  "Recent runtime output:": "最近的运行输出：",
  "Public access is not verified. You can copy this configuration, but check the connection before using it.":
    "公网连接尚未验证。可以复制配置，但使用前请先检查连接。",
  "Python core was not found in PATH or standard user/Homebrew locations. Open Settings and install the pinned core, or select an existing coding-tools-mcp executable.":
    "未在 PATH 或标准用户目录、Homebrew 目录中找到核心。请在设置中安装指定版本的核心，或选择现有的 coding-tools-mcp 可执行文件。",
  "The selected managed core is missing or not executable. Reinstall it or roll back before starting; no other installation was selected.":
    "所选核心不存在或无法执行。启动前请重新安装或回滚；应用未选择其他安装。",
  "uv was not found in PATH or standard user/Homebrew locations. Install uv from https://docs.astral.sh/uv/getting-started/installation/ before installing a managed core":
    "未找到 uv。安装受管理的核心前，请按照 https://docs.astral.sh/uv/getting-started/installation/ 安装 uv。",
  "Enter an exact published version such as 0.5.0":
    "请输入准确的已发布版本号，例如 0.5.0。",
  "Installation failed; previous core remains selected. See core-install.log.":
    "安装失败，仍保留之前选择的核心。原因见下方，完整输出见 core-install.log。",
  "Installation timed out; previous core remains selected. See core-install.log.":
    "安装超时，仍保留之前选择的核心。请检查网络连接，并查看 core-install.log。",
  "New core failed verification; previous core remains selected":
    "新核心验证失败，仍保留之前选择的核心。",
  "No previous managed core is available": "没有可供回滚的受管理核心。",
  "Core installation is already in progress": "核心正在安装，请等待安装完成。",
  "Core installation is in progress": "核心正在安装，请等待安装完成。",
  "Choose an existing workspace folder": "请选择现有的工作区文件夹。",
  "Workspace must be a folder": "工作区路径必须指向文件夹。",
  "Enter a workspace name of 1 to 120 characters":
    "请输入 1 到 120 个字符的工作区名称。",
  "Workspace folder no longer exists": "工作区文件夹已不存在，请重新选择。",
  "Workspace no longer exists": "工作区已不存在。",
  "Workspace port is not configured; save the workspace to allocate it":
    "尚未配置工作区端口，请保存工作区以分配端口。",
  "Bearer credential is missing; save the workspace to generate one":
    "缺少 Bearer 凭据，请保存工作区以生成凭据。",
  "Password is missing; save the workspace to generate one":
    "缺少密码，请保存工作区以生成密码。",
  "Enter a username of 1 to 128 characters without a colon":
    "请输入 1 到 128 个字符且不含冒号的用户名。",
  "Credential contains characters that cannot be sent in a header":
    "凭据包含无法通过请求头发送的字符。",
  "Could not start the authentication gateway": "无法启动身份验证网关。",
  "OAuth credentials are missing; repair the workspace configuration":
    "缺少 OAuth 凭据，请修复工作区配置。",
  "Workspace operation is in progress": "工作区正在进行其他操作，请稍后重试。",
  "Workspace operation is already in progress":
    "工作区正在进行其他操作，请稍后重试。",
  "Stop the workspace before removing it, including after a crash":
    "请先停止工作区再移除；即使发生崩溃也需要先停止。",
  "Executable arguments contain invalid characters":
    "可执行文件参数包含无效字符。",
  "Custom core executable is empty": "自定义核心可执行文件不能为空。",
  "Start local MCP before retrying public access":
    "重试公网访问前，请先启动本地 MCP 服务。",
  "Choose safe or trusted permissions before starting this workspace":
    "启动工作区前，请选择安全模式或信任模式。",
  "Public access requires bearer-token or OAuth authentication. Repair this workspace before starting it.":
    "公网访问需要 Bearer 令牌或 OAuth 身份验证，请修复工作区配置后再启动。",
  "OAuth needs a fixed public address. Choose a named tunnel or bearer authentication for a temporary tunnel.":
    "OAuth 需要固定公网地址。请选择命名隧道，或为临时隧道使用 Bearer 身份验证。",
  "Another workspace already uses this port; choose a different port":
    "其他工作区已占用此端口，请选择其他端口。",
  "Port is already in use or availability could not be confirmed. Stop its owner or choose another port; no unrelated process was terminated.":
    "端口已被占用或无法确认可用。请停止占用端口的程序或选择其他端口；应用未终止无关进程。",
  "Python core exited during startup. Open runtime logs for details.":
    "核心在启动时退出，请查看运行日志了解详情。",
  "Core executable is not configured": "尚未配置核心可执行文件。",
  "Core version probe timed out": "检测核心版本超时，请检查所选可执行文件。",
  "Core version probe failed": "检测核心版本失败，请检查所选可执行文件。",
  "Executable did not identify itself as coding-tools-mcp":
    "所选可执行文件未被识别为 coding-tools-mcp。",
  "No active public endpoint": "当前没有可用的公网端点。",
  "Desktop backend unavailable. Open the installed desktop app to manage workspaces.":
    "桌面后端不可用，请打开已安装的桌面应用来管理工作区。",
  "Not connected": "未连接",
  "Local access only": "仅允许本地访问",
  "Starting the external Python core": "正在启动外部核心",
  "Stopping owned processes and verifying port release":
    "正在停止受管理的进程并确认端口释放",
  "Start the core to check tool-call history support":
    "启动核心以检查是否支持工具调用历史",
  "Core startup did not finish; inspect runtime logs and retry":
    "核心未完成启动，请查看运行日志后重试。",
  "Local MCP did not start; public access is unavailable":
    "本地 MCP 服务未启动，公网访问不可用。",
  "This core build does not expose a tool-call journal. Published 0.5.0 supports launch and connection; history requires an event-capable official core executable.":
    "此核心版本不提供工具调用日志。已发布的 0.5.0 支持启动和连接；历史记录需要支持事件日志的官方核心可执行文件。",
  "Port is still unavailable": "端口仍不可用",
  "Owned processes have stopped, but the port is not available. Retry Stop to check again, or edit this workspace to choose another port. No unrelated process will be stopped.":
    "受管理的进程已停止，但端口仍不可用。可重试停止以再次检查，或编辑工作区选择其他端口。不会停止无关进程。",
  "Background operation": "后台操作",
  "Installing core…": "正在安装核心…",
  "Restoring core…": "正在恢复核心…",
  "Authorizing Cloudflare…": "正在授权 Cloudflare…",
  "Setting up tunnel…": "正在配置隧道…",
  "You can switch workspaces and stop services that are not busy.":
    "可以切换工作区，并停止没有其他操作正在进行的服务。",
  "Core installation completed": "核心安装完成",
  "Core rollback completed": "核心回滚完成",
  "Workspace stopped": "工作区已停止",
  "That workspace is no longer available. Nothing was removed.":
    "该工作区已不存在，未移除任何其他工作区。",
  "Stop this workspace before removing it.": "请先停止工作区，再将其移除。",
  "Log output was truncated or restarted. Showing the latest available segment.":
    "日志已截断或重新开始，正在显示最新可用片段。",
  "After restarting or upgrading the core, reconnect your MCP client. If authorization fails, remove this server's saved authorization in the client and sign in again using the password from Show credentials.":
    "重启或升级核心后，请重新连接 MCP 客户端。如果授权失败，请移除该服务器在客户端中的已保存授权，并使用“显示凭据”中的密码重新登录。",
  Details: "详情",
  "Tool history unavailable": "工具调用历史不可用",
  "This core build does not expose tool-call history. Install an event-capable official core and select its executable in Settings. No calls are fabricated.":
    "此核心版本不提供工具调用历史。请安装支持事件日志的官方核心，并在设置中选择其可执行文件。应用不会生成虚假调用数据。",
  "Published core 0.5.0 supports launch and connections, but does not expose per-tool-call history. History requires an event-capable official core.":
    "已发布的核心 0.5.0 支持启动和连接，但不提供逐次工具调用历史。历史记录需要支持事件日志的官方核心。",
  "Existing core executable": "现有核心可执行文件",
  "Select an already installed official core for this workspace. Leave the executable empty to use the managed core. Arguments are passed directly, without a shell.":
    "为当前工作区选择已安装的官方核心。可执行文件留空则使用受管理的核心。参数会直接传递，不经过命令行 shell。",
  "Executable path": "可执行文件路径",
  "Arguments (one per line)": "参数（每行一个）",
  "Save runtime selection": "保存核心选择",
  "Use Show credentials to find the password for your MCP client's browser sign-in.":
    "在“显示凭据”中查看密码，用于 MCP 客户端的浏览器登录。",
  "Connected, unverified": "已连接，未验证",
  Unverified: "未验证",
  "Connecting…": "连接中…",
  Unhealthy: "健康检查失败",
  Automatic: "自动",
  Warning: "警告",
  "Show credentials": "显示凭据",
  "Configuration may contain credentials. Keep it private.":
    "配置可能包含凭据，请妥善保管。",
  "Enter a tunnel name and a valid hostname.": "请输入隧道名称和有效的主机名。",
  "No checks returned": "没有返回检查结果",
  "Run checks again or inspect the runtime logs.":
    "请重新检查，或查看运行日志。",
  "Showing the most recent log output.": "正在显示最近的日志。",
  "Leave empty to generate a secure credential": "留空以自动生成安全凭据",
  "Tunnel token configured": "隧道令牌已配置",
  "Local service is not running. Start it before retrying the tunnel.":
    "本地服务未运行。重试隧道前请先启动。",
  "Open navigation": "打开导航",
  "Main navigation": "主导航",
  "Toggle password visibility": "显示或隐藏密码",
  Dashboard: "概览",
  Connections: "连接",
  Activity: "工具调用",
  Diagnostics: "诊断",
  Settings: "设置",
  WORKSPACE: "工作区",
  "New workspace": "新建工作区",
  "Add workspace": "添加工作区",
  "Choose workspace": "选择工作区",
  "No workspaces yet": "尚无工作区",
  "Create your first workspace": "创建第一个工作区",
  "Get started": "开始设置",
  "Desktop backend unavailable": "桌面后端不可用",
  "Browser preview only. No services are running here. Open the desktop app to create and manage real workspaces.":
    "此页面仅为浏览器预览，没有正在运行的服务。请打开桌面应用来创建和管理真实工作区。",
  Retry: "重试",
  Refresh: "刷新",
  "Loading your workspaces…": "正在加载工作区…",
  "Could not load workspaces": "无法加载工作区",
  "Start workspace": "启动工作区",
  "Stop workspace": "停止工作区",
  Restart: "重启",
  "Starting…": "正在启动…",
  "Stopping…": "正在停止…",
  Running: "运行中",
  Stopped: "已停止",
  Error: "错误",
  Ready: "就绪",
  Unavailable: "不可用",
  "Not configured": "未配置",
  Checking: "检查中",
  Unknown: "未知",
  Online: "在线",
  Offline: "离线",
  "Local service": "本地服务",
  "Public access": "公网访问",
  "Local only": "仅本地",
  "Configure access": "配置访问",
  "Copy endpoint": "复制端点",
  "Copy config": "复制配置",
  Copied: "已复制",
  "Copied with its token. Keep this address private.":
    "已复制，地址中包含令牌，请勿公开。",
  "Credentials are unavailable": "凭据不可用",
  "Operation feedback": "操作反馈",
  "Dismiss notification": "关闭通知",
  "Copy failed": "复制失败",
  Safe: "安全模式",
  Trusted: "信任模式",
  "Mode: Safe": "权限模式：安全",
  "Mode: Trusted": "权限模式：信任",
  "Core version": "核心版本",
  "CPU usage": "CPU 使用率",
  Memory: "内存",
  Uptime: "运行时间",
  "Process ID": "进程 ID",
  "Recent tool calls": "最近的工具调用",
  "View all": "查看全部",
  "No tool calls yet": "还没有工具调用",
  "Connect an MCP client and run a tool. Real calls will appear here automatically.":
    "连接 MCP 客户端并调用工具，真实调用会自动显示在这里。",
  Tool: "工具",
  Outcome: "结果",
  Duration: "耗时",
  Started: "开始时间",
  "All outcomes": "所有结果",
  "Search tools": "搜索工具",
  "No matching calls": "没有匹配的调用",
  "Try another search or filter.": "请尝试其他搜索或筛选条件。",
  Success: "成功",
  Failed: "失败",
  "In progress": "进行中",
  Interrupted: "已中断",
  "No workspace selected": "未选择工作区",
  "Select or create a workspace to continue.": "选择或创建工作区以继续。",
  "Workspace details": "工作区详情",
  "Open folder": "打开文件夹",
  "Edit workspace": "编辑工作区",
  "Remove workspace": "移除工作区",
  "Stop this workspace before changing its configuration.":
    "请先停止工作区，再修改配置。",
  "Access and authentication": "访问与身份验证",
  "Local service remains available. Fix the tunnel without restarting your tools.":
    "本地服务仍然可用。可以修复隧道，无需重启工具。",
  "Retry tunnel": "重试隧道",
  "Temporary Quick Tunnel": "临时隧道",
  "This URL changes after a restart. Use a named tunnel for a stable address and browser authentication.":
    "重启后地址会改变。固定地址和浏览器认证请使用命名隧道。",
  "Stable Cloudflare tunnel": "稳定的 Cloudflare 隧道",
  "Authorize Cloudflare": "授权 Cloudflare",
  "Create tunnel and DNS": "创建隧道与 DNS",
  "Tunnel name": "隧道名称",
  Hostname: "主机名",
  "Cloudflare will open your browser. Sign in and select a domain you own.":
    "Cloudflare 将打开浏览器。登录并选择你拥有的域名。",
  "This creates a Cloudflare tunnel and a DNS record in your account.":
    "此操作将在你的账户中创建 Cloudflare 隧道和 DNS 记录。",
  Cancel: "取消",
  Continue: "继续",
  Back: "上一步",
  "Save changes": "保存更改",
  "Save workspace": "保存工作区",
  "Create workspace": "创建工作区",
  "Choose folder": "选择文件夹",
  "Workspace name": "工作区名称",
  "Folder path": "文件夹路径",
  Browse: "浏览",
  Access: "访问方式",
  "Only this device": "仅此设备",
  "Temporary sharing": "临时共享",
  "Stable public access": "稳定公网访问",
  Authentication: "身份验证",
  "No authentication (local only)": "无需认证（仅本地）",
  "Bearer token": "Bearer 令牌",
  "Browser sign-in (OAuth)": "浏览器登录（OAuth）",
  "Token in URL": "URL 令牌（?token=）",
  "Username and password": "用户名和密码",
  "URL token": "URL 令牌",
  Username: "用户名",
  Password: "密码",
  "For clients that cannot send an Authorization header. The token is part of the address, so keep the whole URL private.":
    "适用于无法发送 Authorization 请求头的客户端。令牌包含在地址中，请将整个 URL 视为机密。",
  "For clients that sign in with HTTP Basic authentication.":
    "适用于使用 HTTP Basic 认证登录的客户端。",
  "Permission mode": "权限模式",
  "Allow tools to modify files": "允许工具修改文件",
  "Public HTTPS URL": "公网 HTTPS 地址",
  "OAuth password": "OAuth 密码",
  "Cloudflare tunnel token": "Cloudflare 隧道令牌",
  "Leave empty to keep the saved secret": "留空以保留已保存的密钥",
  Port: "端口",
  "0 selects an available port": "0 表示自动选择可用端口",
  Advanced: "高级",
  "Review workspace": "确认工作区",
  "Create and start": "创建并启动",
  "Workspace created": "工作区已创建",
  "Refresh status to see the current address.": "刷新状态后即可查看当前地址。",
  "Start your workspace to connect an MCP client.":
    "启动工作区以连接 MCP 客户端。",
  Done: "完成",
  "Name and folder are required.": "请填写名称和文件夹。",
  "Remote access requires authentication.": "公网访问需要身份验证。",
  "OAuth requires a stable HTTPS URL.": "OAuth 需要固定的 HTTPS 地址。",
  "Username cannot contain a colon.": "用户名不能包含冒号。",
  "Select a folder first.": "请先选择文件夹。",
  "Remove this workspace?": "移除此工作区？",
  "This removes the saved configuration. Your source files are never deleted. Backups and logs are retained.":
    "这会移除保存的配置。不会删除源代码，备份和日志会保留。",
  Remove: "移除",
  "Run checks": "运行检查",
  "Export diagnostics": "导出诊断",
  "Checks cover runtime, folder access, and local/public connectivity.":
    "检查核心运行环境、文件夹权限及本地和公网连接。",
  "Run diagnostics to see what needs attention.":
    "运行诊断以了解需要处理的问题。",
  "Runtime logs": "运行日志",
  "Tunnel logs": "隧道日志",
  "No logs available": "暂无日志",
  "Refresh logs": "刷新日志",
  "Diagnostics exported": "诊断已导出",
  "Redacted report. Review the file before sharing.":
    "报告已做脱敏处理，分享前请检查文件。",
  Preferences: "偏好设置",
  Language: "语言",
  Appearance: "外观",
  Light: "浅色",
  Dark: "深色",
  "Close to tray": "关闭窗口后留在托盘",
  "Keep services running when the window closes. Use Quit to stop all services.":
    "关闭窗口后服务继续运行。“退出”会停止所有服务。",
  "Managed core": "受管理的核心",
  "Install a verified version of the external coding-tools-mcp runtime.":
    "安装指定版本的外部 coding-tools-mcp 运行环境。",
  "Version to install": "要安装的版本",
  "Install version": "安装版本",
  "Roll back": "回滚",
  "Changes apply to the next start. Running services are not restarted.":
    "更改会在下次启动时生效，不会重启正在运行的服务。",
  Installed: "已安装",
  Missing: "未安装",
  "Cloudflare connector": "Cloudflare 连接器",
  "Quit application": "退出应用",
  "Quit and stop services?": "退出并停止服务？",
  "All running workspaces will be stopped.": "所有运行中的工作区都将停止。",
  Quit: "退出",
  "Check your setup": "检查设置",
  "Connect a client": "连接客户端",
  "Set up a Core before starting a workspace.": "请先配置核心，再启动工作区。",
  "Install recommended Core": "安装推荐版本",
  "Choose a Core to start this workspace": "选择用于启动工作区的核心",
  "Use existing Core": "使用已有核心",
  "Enter an existing core executable.": "请输入已有核心的可执行文件。",
  "The selected core executable was not found or is not executable":
    "找不到所选核心，或文件不可执行。",
  "Enter an absolute workspace folder path": "请输入工作区目录的绝对路径。",
  "Choose a project folder, not a filesystem root":
    "请选择项目目录，而不是磁盘根目录。",
  "Choose or enter an absolute folder path": "选择或输入绝对目录路径",
  "Enter a whole port number from 1 to 65535, or leave blank for automatic.":
    "请输入 1 到 65535 的整数端口，或留空自动选择。",
  "Leave blank to choose an available port.": "留空时自动选择可用端口。",
  "A workspace already has this name; choose a different name":
    "工作区名称已存在，请换一个名称。",
  "Public discovery check expired; run diagnostics to verify the route.":
    "公网验证已过期，请运行诊断重新检查。",
  "Previous checks are stale. Run checks again.":
    "上次检查已过期，请重新检查。",
  "Last diagnostics check": "上次诊断检查",
  Stale: "已过期",
  "Check public address": "检查公网地址",
  "Last public discovery check": "上次公网探测",
  "Public discovery is reachable": "公网探测可达",
  Saved: "已保存",
  "Operation completed": "操作已完成",
  "Working…": "处理中…",
  "Could not load activity": "无法加载工具调用",
  "Unable to refresh status": "无法刷新状态",
  "Last checked": "最近检查",
  "Not running": "未运行",
  "Configuration copied. Keep it private; it may contain credentials.":
    "配置已复制，请妥善保管，其中可能包含凭据。",
  "Configure your client": "配置客户端",
  "Paste the configuration into an MCP-compatible client. It reflects saved settings only.":
    "将配置粘贴到兼容 MCP 的客户端中。此配置仅反映已保存的设置。",
  "View configuration": "查看配置",
  Close: "关闭",
  "Managed by external proxy": "由外部代理管理",
  "FRP / existing HTTPS proxy": "FRP / 现有 HTTPS 代理",
  "Configure and run your external proxy separately. Desktop verifies the public endpoint.":
    "请单独配置并运行外部代理，桌面应用会验证公网端点。",
  "Credentials file": "凭据文件",
  "Status unavailable": "状态不可用",
  "No telemetry data": "暂无遥测数据",
  "Secrets stay in your local desktop configuration. Never paste them into issue reports.":
    "密钥保存在本机桌面配置中，请勿粘贴到问题报告。",
  "Install requires uv and network access.": "安装需要 uv 和网络访问。",
  "Enter an exact version, for example 0.5.0.":
    "请输入准确版本号，例如 0.5.0。",
  "Created successfully. Start failed; your workspace is saved and can be retried.":
    "已创建并保存，但启动失败。你可以重试启动。",
  "Connect an MCP client and run tools as usual. This Core does not record calls, so none will appear here.":
    "可以照常连接 MCP 客户端并使用工具。此版本的核心不记录调用，因此这里不会显示记录。",
  "Core installation": "核心安装",
  "Core version not found": "未找到该核心版本：",
  "Check the version number; previous core remains selected.":
    "请检查版本号；仍保留之前选择的核心。",
  "Core version is too old": "核心版本过旧：",
  "The minimum supported Core version is 0.5.0.":
    "支持的最低核心版本为 0.5.0。",
  "Core process exit code": "核心进程退出码：",
  "Python core exited unexpectedly. Inspect logs and restart.":
    "核心意外退出，请查看日志并重新启动。",
  "Python core exited; cleanup is not confirmed. Retry Stop before editing or deleting.":
    "核心已退出，但清理尚未确认。请先重试停止，再编辑或删除。",
  "Startup cleanup is not confirmed. Retry Stop before editing or deleting":
    "启动清理尚未确认。请先重试停止，再编辑或删除：",
  "Waiting for MCP readiness": "正在等待 MCP 就绪",
  "Waiting for the Python core to finish starting. macOS hostname lookup can take about 30 seconds; readiness is still being checked.":
    "正在等待核心完成启动。macOS 主机名查询可能需要约 30 秒，仍在检查就绪状态。",
  "Reading real calls from this core's private event journal":
    "正在从此核心的私有事件日志读取真实调用",
  "Tunnel cleanup is not confirmed. Retry Stop before editing or deleting.":
    "隧道清理尚未确认。请先重试停止，再编辑或删除。",
  "Cloudflare cleanup is not confirmed. Retry Stop before editing or deleting.":
    "Cloudflare 清理尚未确认。请先重试停止，再编辑或删除。",
  "Local MCP exited; public access is unavailable":
    "本地 MCP 已退出，公网访问不可用",
  "Could not stop the previous tunnel; replacement was not started":
    "无法停止之前的隧道，未启动新的隧道：",
  "Connecting Cloudflare; local MCP is ready":
    "正在连接 Cloudflare；本地 MCP 已就绪",
  "Temporary tunnel connected. Address changes when restarted.":
    "临时隧道已连接。重启后地址会变化。",
  "Fixed tunnel connected. Run diagnostics to verify the public route.":
    "固定隧道已连接。运行诊断以验证公网线路。",
  "Cloudflare process exited. Local MCP is still available; retry public access.":
    "Cloudflare 进程已退出。本地 MCP 仍可用，请重试公网访问。",
  "Cloudflare process exited. See tunnel logs; local MCP remains available.":
    "Cloudflare 进程已退出。请查看隧道日志；本地 MCP 仍可用。",
  "Cloudflare exited but cleanup is not confirmed. Retry Stop or public access":
    "Cloudflare 已退出，但清理尚未确认。请重试停止或公网访问：",
  "Cloudflare did not establish a connection within 25 seconds. Local MCP remains available; retry public access.":
    "Cloudflare 未在 25 秒内建立连接。本地 MCP 仍可用，请重试公网访问。",
  "Workspace operation is in progress; wait for startup to finish":
    "工作区操作正在进行，请等待启动完成",
  "Desktop is shutting down; no new operations can start":
    "桌面应用正在关闭，无法开始新的操作",
  "Endpoint is reachable but is not a Coding Tools MCP server":
    "端点可达，但不是 Coding Tools MCP 服务器",
  "MCP initialize did not return the expected server identity":
    "MCP 初始化未返回预期的服务器标识",
  "Workspace folder": "工作区文件夹",
  "Folder exists": "文件夹存在",
  "Folder no longer exists": "文件夹已不存在",
  "Core executable": "核心可执行文件",
  "Local MCP protocol": "本地 MCP 协议",
  "Public discovery": "公网探测",
  "Tool activity": "工具活动",
};
// Backend lines that embed a value in the middle of the sentence.
const zhPatterns: [RegExp, string][] = [
  [/^Core (\S+): MCP initialize succeeded$/, "核心 $1：MCP 初始化成功"],
  [
    /^Core (\S+) is reachable; OAuth authorization is required$/,
    "核心 $1 可达；需要 OAuth 授权",
  ],
  [
    /^Core (\S+) discovery is reachable; client authentication still needs verification$/,
    "核心 $1 探测可达；客户端认证仍需验证",
  ],
  [
    /^(\d+) recent tool calls read from the core event journal$/,
    "已从核心事件日志读取最近 $1 次工具调用",
  ],
];
export const translator = (language: Language) => (text: string) => {
  if (language !== "zh") return text;
  if (zh[text]) return zh[text];
  // Backend failures can append OS details and log output to a known summary.
  // Translate the application text while retaining diagnostic details verbatim.
  return text
    .split("\n")
    .map((line) => {
      if (zh[line]) return zh[line];
      for (const [pattern, replacement] of zhPatterns)
        if (pattern.test(line)) return line.replace(pattern, replacement);
      const separator = line.indexOf(": ");
      const summary = line.slice(0, separator);
      return separator >= 0 && zh[summary]
        ? `${zh[summary]} ${line.slice(separator + 2)}`
        : line;
    })
    .join("\n");
};
export type Translate = ReturnType<typeof translator>;
