# AGENTS.local

本仓库维护列表 Atlas 聚合包。中文界面标题是「列表模块化改良计划」，英文是 `List Modular Improvement Plan`。
卡片元数据同步维护八种语言。

[聚合清单](aggregate.yml)记录成员来源。
列表三态、常驻会话和后台任务侧栏链接到同工作区内的源码，保留本地已在使用的构建。
会话草稿固定 npm 版本。本包使用 `@miorin/dsh-aggregate` 生成依赖、契约、
`cordis.patch.yml` 与 `src/` 下的 TypeScript 入口，再编译为 `index.js`、`client.js`。
生成器更新依赖字段与 patch，保留源插件的行 ID 和配置。
成员行为在各自的源码仓库维护。保留成员的独立安装方式，同一 profile 选择一种加载方式。

聚合包界面默认沿用 DSH 原生样式和交互。
以插件管理页的成员列表为参照，优先复用原生控件、图标和主题变量，保持两侧留白、控件对齐和操作反馈一致。
只有经少量适配即可跨宿主复用的通用组件，才可以在内部保留自己的设计。
DSH 中的入口和设置仍遵循原生约定。
验收时在实际页面检查深浅主题下的可读性、窄屏布局和键盘操作。

[产品设计](DESIGN.md)是本聚合包的设计入口（修改成员范围或聚合契约前先阅读它，成功标准只写目标不标已实现/已通过）。
[用户说明](README.md)与[中文说明](README.zh.md)保持简短。
[项目文档](docs/README.md)记录安装、维护和验证；进度、排期与调试记录留在任务记录，
任务收尾前将已确认的产品决定写回 [DESIGN.md](DESIGN.md) 并在任务记录中留链接。
变更清单后运行 `npm test` 与工作区脚手架的 `--check`，在一次性 profile 验证整包和成员行启停。
使用 `docs/scripts/reflow md <path>` 重排 Markdown。
保持生成的 [AGENTS.md](AGENTS.md) 与工作区模板一致。
