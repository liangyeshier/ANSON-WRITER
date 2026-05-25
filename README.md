# ANSON WRITER

中文 | [English](#english)

## 中文

ANSON WRITER 是一个面向小说作者、网文作者、长文创作者的本地桌面写作工具。

它的目标很简单：把写作时容易散落在各处的内容集中起来，比如作品、章节、角色、设定、资料、大纲、灵感和导出文件。你可以把它理解成一个本地写作工作台，而不是一个必须登录、必须联网、必须连接作者服务器的软件。

这个仓库是从旧版私有产品中整理出来的开源版本。为了适合公开发布，已经移除了旧产品里的私有服务器、云端登录、支付会员、后台管理、自动更新、混淆构建文件、历史备份，以及专有 AI 提示规则和风格矩阵。

## 它能做什么？

- 在本地管理多本作品
- 创建、编辑和整理章节
- 管理角色、设定、资料和世界观内容
- 导入文档资料
- 导出 TXT、DOCX、PDF、EPUB 等文件
- 保存本地项目数据
- 可选配置你自己的 AI API Key
- 不强制连接任何私人服务器

## 它适合谁？

- 写小说、网文、剧本、长文的人
- 希望把章节、角色、设定集中管理的人
- 想要一个本地优先写作工具的人
- 想学习或改造 Electron 写作软件的人
- 想接入自己 AI 模型服务进行辅助写作的人

## 开源版和旧版有什么区别？

开源版保留的是本地写作工具主体。

以下内容已经被移除：

- 私有服务器地址
- 云端登录和注册系统
- 短信验证码
- 支付、会员、订阅和充值系统
- 后台管理和用户管理功能
- 强制更新和自动更新通道
- 混淆构建产物
- 打包好的 `node_modules`
- 历史备份、压缩包和旧服务快照
- 专有 AI 提示词矩阵
- 商业版风格库和内部规则

部分高级 AI 功能在开源版中会显示“已移除”的本地提示，不再执行旧版私有逻辑。

## 本地运行

先安装依赖：

```bash
npm install
```

然后启动：

```bash
npm start
```

如果 Electron 下载较慢，可以使用镜像：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ npm install
npm start
```

## AI Key 说明

ANSON WRITER 不自带任何 AI 账号，也不会内置作者的 API Key。

第一次启动时，你可以选择模型服务，并填写自己的 API Key。这个 Key 会保存在你自己的电脑上，用于调用你自己选择的模型服务。

你也可以不填写 API Key，直接使用本地写作、章节管理、书架、资料整理和导出功能。

## 隐私说明

开源版默认以本地使用为主。

你的作品、章节、角色、设定和本地配置都保存在你自己的电脑上。项目不会连接作者的私人服务器，也不会上传你的写作内容。

如果你配置了第三方 AI 服务，比如 DeepSeek、OpenAI、通义千问、豆包等，你发送给 AI 的内容会由对应服务商处理。请在使用前了解对应服务商的隐私政策。

## 项目结构

```text
ANSON WRITER/
├── assets/              # 图标、字体等静态资源
├── src/                 # Electron 渲染层和功能模块
│   ├── config/          # 开源版配置
│   └── modules/         # 写作、书架、导出、资料等模块
├── ui/                  # 页面 HTML 和样式
│   └── styles/          # CSS 样式文件
├── main.js              # Electron 主进程
├── package.json         # 项目依赖和启动命令
├── README.md            # 项目说明
├── LICENSE              # 开源许可证
└── .gitignore           # Git 忽略规则
```

## 许可证

本项目使用 MIT License。

你可以自由使用、学习、修改和二次开发，但请保留许可证声明。

---

## English

ANSON WRITER is a local-first desktop writing workspace for novelists, web fiction authors, and long-form writers.

The idea is simple: keep the messy parts of writing in one place. Books, chapters, characters, lore, notes, outlines, drafts, and exports can all live inside one local workspace. It is not a cloud SaaS product, and it does not require a private server to run.

This repository is an open-source version extracted from an older private product. Before publishing, private cloud services, login flows, payment systems, membership checks, admin tools, auto-update endpoints, obfuscated build output, old backups, and proprietary AI prompt/style matrices were removed.

## What Can It Do?

- Manage multiple writing projects locally
- Create, edit, and organize chapters
- Manage characters, lore, notes, and worldbuilding material
- Import document material
- Export TXT, DOCX, PDF, EPUB, and related files
- Store project data locally
- Optionally connect to your own AI API key
- Run without connecting to the original private server

## Who Is It For?

- Novelists and web fiction writers
- Long-form writers who need structured project management
- Writers who want a local-first writing tool
- Developers who want to study or customize an Electron writing app
- Users who want to bring their own AI model provider

## What Changed From The Private Version?

The open-source version keeps the local writing workspace.

The following private/commercial parts were removed:

- Private server IPs and cloud endpoints
- Cloud login and registration
- SMS verification
- Payment, membership, subscription, and recharge flows
- Admin and user-management tools
- Forced update and auto-update channels
- Obfuscated build output
- Bundled `node_modules`
- Backups, zip archives, and old service snapshots
- Proprietary AI prompt matrices
- Commercial style libraries and internal rules

Some advanced AI features are intentionally stubbed in this open-source build. They show a local notice instead of running private product logic.

## Local Usage

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

If Electron downloads slowly, you can use a mirror:

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ npm install
npm start
```

## AI Key

ANSON WRITER does not include any built-in AI account or private API key.

On first launch, you can choose a model provider and save your own API key locally. You can also skip AI setup and use the editor, bookshelf, local project management, notes, and export features without an API key.

## Privacy

This open-source version is local-first.

Your books, chapters, characters, lore, and local settings stay on your own computer. The app does not connect to the original author's private server and does not upload your writing content.

If you configure a third-party AI provider such as DeepSeek, OpenAI, Qianwen, or Doubao, the text you send to AI will be handled by that provider. Please check the provider's privacy policy before use.

## Project Structure

```text
ANSON WRITER/
├── assets/              # Icons, fonts, and static assets
├── src/                 # Electron renderer code and feature modules
│   ├── config/          # Open-source configuration
│   └── modules/         # Writing, bookshelf, export, lore, and other modules
├── ui/                  # HTML pages and UI files
│   └── styles/          # CSS stylesheets
├── main.js              # Electron main process
├── package.json         # Dependencies and scripts
├── README.md            # Project documentation
├── LICENSE              # Open-source license
└── .gitignore           # Git ignore rules
```

## License

This project is released under the MIT License.

You may use, study, modify, and redistribute it, as long as the license notice is preserved.
