# Codex 2077 Theme Console

[English](README.en.md) · 中文

给 Codex / ChatGPT 桌面应用换上 2077 风格。Windows 控制台默认使用 Deep Dive，macOS 启动器使用独立主题 **Alloy · 银翼**。这是非官方社区项目。

## Alloy · 银翼（macOS）

![银翼主题：拉丝银侧栏、居中轨道水印、石墨色气泡与橙色输入焦点](docs/afterglow.png)

上图由[示例对话](Theme/tests/alloy.html)渲染。银翼采用冷白阅读区、拉丝银侧栏和石墨色提问气泡，原版轨道标志以浅灰水印居中显示。橙色标记当前会话、输入焦点和停止按钮。代码块沿用客户端的语法配色，文件变更保留红绿计数。纹理和水印随启动器打包，离线可用。

银翼沿用原来的红色启动器图标和 `afterglow` 命令行标识。升级时请替换整个启动器，确保同时更新样式和本地资源。关闭主题时会恢复原来的显示。

**可选：紫色船坞和本地壁纸。** 侧栏、标题栏和聊天区共用一张背景。打开对话时，阅读区域的背景会稍微虚化，代码块、输入框和工具栏采用半透明靛紫色。建议选择主体略偏右、左侧较暗的横图。

构建前，把自选的 WebP 横图放在 `Theme/theme/dock.webp`，执行 `shasum -a 256 Theme/theme/dock.webp | cut -d ' ' -f 1 > Theme/theme/dock.webp.sha256`。图片及其校验文件由 Git 忽略，但会打包进本地启动器。要恢复默认轨道水印，移走这两个文件后重新构建并替换启动器。

**本机构建**：需要 macOS、Node.js 22+（`/opt/homebrew/bin/node` 或 `/usr/local/bin/node`），以及应用标识为 `com.openai.codex` 的 ChatGPT 桌面版。已在 `26.1218.51550` 验证。在仓库根目录执行：

```sh
node macOS/build.mjs
open dist
```

1. 把 `dist/ChatGPT 2077.app` 拖到桌面。升级时用 Finder 的「替换」，避免旧文件残留。
2. 保存工作，按 `⌘Q` 退出 ChatGPT，再双击启动器。它优先打开 `~/Desktop/ChatGPT.app`，其次是 `/Applications/ChatGPT.app`。如果有多个主窗口，请仅保留一个。
3. 再次双击启动器可选择「关闭主题」。主题仅对当前窗口生效；重启后请继续用启动器打开。若要同时关闭调试连接，请退出 ChatGPT 后从原应用图标启动。

启动器仅使用本机 `127.0.0.1:9341` 调试连接，检查监听地址和所属进程。此接口可以控制应用页面，请勿对外转发。构建产物为本地签名，不包含 ChatGPT 或 Node.js。

**命令行**：`node Theme/scripts/theme.mjs check --style=afterglow` 可离线校验。已建立本地主题连接时，使用 `apply --style=afterglow` 或 `apply --style=deep-dive` 切换，`remove` 关闭。省略 `--style` 仍使用 Deep Dive。

## Windows 下载和使用

Windows 控制台是原生 WPF `.exe`，支持 **中文 / English 即时切换**，可以开启、关闭主题，查看连接、版本、状态和操作结果。

在 [Releases](https://github.com/beaver-fpv/codex-2077-theme/releases) 下载 `Codex2077-v1.0.0-windows-x64.zip`，完整解压后打开 `2077主题控制台.exe`。请保留旁边的 `Theme` 文件夹。

需要 Windows x64、.NET Framework 4.8，以及 [Node.js](https://nodejs.org/) 22 或更新版本。下载包不包含 Codex、Node.js 或 .NET 安装程序。

1. 打开控制台，查看应用与连接状态。
2. 如果 Codex 正在以普通方式运行，先保存工作并自行退出，再点「启动主题连接」。控制台不会强制结束正在运行的应用。
3. 连接成功后点「开启 2077 主题」。点「关闭主题」可恢复该窗口原来的外观。
4. 右上角选择「中文」或「English」。选择保存在程序旁的 `settings.json`；目录不可写时，仅对本次会话生效。
5. 出现问题时查看「运行记录」和「诊断详情」，或点「检查主题文件」。

关闭控制台后，当前窗口的主题继续保留。Codex 重启后需要重新开启主题；本项目没有常驻后台自动注入服务。结束调试连接时，退出 Codex 后从原来的入口正常启动即可。

## 控制台预览

以下是实际 WPF 界面渲染，使用示例状态，不包含聊天内容或个人诊断数据。

| 中文 | English |
| --- | --- |
| ![中文控制台](docs/panel-zh.png) | ![English console](docs/panel-en.png) |

## 功能

- 原生图形界面开关，支持中英切换和语言偏好保存。
- 检查应用版本、Node.js、主题资源完整性和连接状态。
- 多个主窗口时明确选择目标；排除宠物、辅助层和独立聊天窗口。
- 红黑背景、荒坂风格水印、红色边角、青色交互反馈，以及侧栏、聊天、输入区和顶部菜单的主题样式。
- 合并额度菜单更新，避免监听整个聊天页面；收窄高开销的样式匹配范围。
- 应用失败或控件发生位置变化时回滚；关闭主题时恢复原有状态。

## 参考与致谢

这套方案参考了以下两个项目：

| 项目 | 本项目采用方式 |
| --- | --- |
| [zczczzc431/codex-deep-dive-theme](https://github.com/zczczzc431/codex-deep-dive-theme) | **实际主题代码来源**。以提交 `4a02de987cdba821e6b6f26ad1a1747c92f7aafa` 的 Deep Dive 主题和额度组件为基础，进行性能优化、样式调整和本地控制集成。保留 [主题 MIT 许可证](Theme/LICENSE)。 |
| [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin) | **方案参考**。参考在保留原生控件的前提下更换桌面外观、提供图形化管理的思路；本仓库没有打包其应用程序、安装器或主题库，不是其官方分支。 |

Deep Dive CSS 还包含源自 [HeiGeAi/heige-codex-skin-studio](https://github.com/HeiGeAi/heige-codex-skin-studio) 的代码，相关 MIT 声明见 [THIRD_PARTY_NOTICES](Theme/THIRD_PARTY_NOTICES.md)。

本项目新增了 Windows WPF 控制台、中英切换、应用和连接检查、主题状态回读、测试与发布流程。已有主题代码和视觉参考不宣称为原创。

## 兼容与连接方式

本地已验证的版本是 Windows 商店版 `26.1103.4239.0`，其内部运行时为 Owl。桌面应用更新可能改变页面结构或调试能力；其他版本需要单独验证。

控制台通过 `127.0.0.1:9341` 的本地调试连接向目标主窗口应用 CSS 和额度组件，不修改安装包、`app.asar`、WindowsApps 或模型/API 配置。启动前会检查应用是否正在运行，连接时检查端口是否仅监听本机、所属进程是否为目标安装版本。调试接口具有页面控制能力，请不要将此端口转发到公网。

运行记录只保留控制台本次会话的最近 50 条。语言偏好保存在程序目录；本项目不上传聊天内容。

## 从源码构建

在 Windows PowerShell 或 PowerShell 7 中运行：

```powershell
./Build.ps1
node ./Theme/scripts/theme.mjs check
node --test ./Theme/tests/*.test.mjs
./VerifyBackend.ps1
./Verify.ps1
./Package.ps1 -Version 1.0.0
```

`Build.ps1` 使用 Windows 已安装的 .NET Framework 编译器，不需要额外 NuGet 包。`VerifyBackend.ps1` 用隔离的临时目录测试路径和目标校验，不需要安装 Codex。`Verify.ps1` 渲染界面并检查状态，不执行主题开关。打包结果位于 `dist`。

```text
Panel.cs / Panel.xaml       控制台界面
Localization.cs             中英文本与偏好
Backend.cs                  安装检测、连接验证和主题操作
Theme/                      固定来源版本上的本地主题、脚本和测试
Validation/BackendTests.cs  可移植后端检查
docs/                       示例界面与性能验证边界
```

性能测试范围及限制见 [验证记录](docs/performance.md)。尚未获得可跨设备复现的整体帧率提升结论。

## 许可

新增代码使用 [MIT](LICENSE) 许可。第三方代码继续适用各自保留的许可声明。Cyberpunk 2077、Arasaka、Codex、ChatGPT 等名称及视觉参考归各自权利人所有；代码许可不授予商标或游戏美术权利。本项目不隶属于这些产品的官方团队。
