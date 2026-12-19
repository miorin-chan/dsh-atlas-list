# 项目文档

- [产品设计](../DESIGN.md)：主题定位、成员范围与成功标准。
- [中文使用说明](../README.zh.md) · [English README](../README.md)

## 使用

在详情页点击已启用的成员名，可分别设置会话列表和常驻会话的**默认视图**，以及侧栏中控台的**无内容时隐藏**与**默认展开**。
这些选择在下次打开或刷新页面时生效。

- [会话列表视图](../../dsh-session-list-toggle/README.zh.md)。
  点击列表标题或箭头，在「全部」「收起」和「需关注」之间切换。
- [会话草稿](../../dsh-session-draft/README.zh.md)。
  有未发送草稿的空闲会话旁会显示铅笔。
  启用「会话列表视图」后，这些会话也会出现在「需关注」视图中。
- [会话工作区副标题](../../dsh-session-workspace-label/README.zh.md)。
  在 **视图选项 → 分组方式 → 单列表** 下，标题下方显示工作区和时间，悬停可看全名。
  关闭成员即可恢复单行。会话列表视图和常驻会话可分别启停。
- [常驻会话](../../dsh-watched-sessions/README.zh.md)。
  把会话拖到列表顶部的常驻区，可重新排序或只看需关注的会话。
- [侧栏中控台](../../dsh-activity-hub/README.zh.md)。
  在侧栏底部提供统一平铺列表与收起态汇总入口，支持无内容自动隐藏、默认展开与高度自适应，
  接收审批、后台任务与外部服务提案等采集源。
- [侧栏待审批](../../dsh-approval-inbox/README.zh.md)。
  接入侧栏中控台逐条核对工具请求，拒绝、允许一次或按 Esc 留待稍后。
  停用该成员可恢复原生审批卡。在同一配置中只启用一种安装方式，避免再装独立包。
- [侧栏待答复](../../dsh-question-inbox/README.zh.md)。
  点击普通提问打开面板，收起后可从同一请求续答。点击计划审阅回到来源会话操作原生卡片。
  此开关独立于新版「侧栏待审批」。
- [后台任务侧栏](../../dsh-background-jobs-sidebar/README.zh.md)。
  将所有会话与共享任务中仍在运行的后台任务推送到侧栏中控台，点击有归属会话的任务即可打开对话。
- [合起侧栏会话状态](../../dsh-collapsed-sidebar-status/README.zh.md)。
  左侧栏合上时，在展开按钮旁显示运行中、待处理、已完成和置顶对话计数，支持在详情页开关与排序；
  同时启用 Mod+K 插件时可切换为直接打开该切换器。
- [浮鲸传信](../../dsh-whale-post/README.zh.md)（默认关闭）。
  作为侧栏中控台的可选水面伴生层，在跨会话待审批、待回答等请求到来时让蓝色大肥鱼破水冒头，
  点击原位展开与中控台一致的交互弹窗，支持切换内置形象、自定义导入图片、水域与水滴音效。

## 兼容条件

适用于 DeepSeek Harness `0.3.0-rc.4` 至 `0.3.0` 的 Web 客户端与桌面版。
本地构建需要 Node.js 22.18 或更新版本。

## 安装

先按照[共享交互组件说明](../../../packages/dsh-interaction-ui/README.zh.md)构建审批所需的组件库。
在[聚合清单](../aggregate.yml)中查看使用 `link:` 的成员。
在这些成员的源码目录依次运行 `pnpm install --frozen-lockfile`，再在聚合包目录运行同一命令。

在 **插件 → 添加插件** 中选择 `dsh-atlas-list` 目录。
每个成员在「列表模块化改良计划」详情页都有独立开关。

## 维护

[聚合清单](../aggregate.yml)声明成员及顺序。
修改后运行 `npm test` 重新生成，运行 `npm run check` 核对生成结果。
发布前用 `npm run prepublishOnly` 检查成员的固定 npm 版本。

## 独立采集器验证

2026-12-19 使用 Cordis 4.2.1 加载本地构建的中控台、待审批、待答复与拆分前客户端。
会话、原生卡片、插槽和导航使用测试替身。
每个会话各有一条待处理请求，记录每次列表更新，检查重复行、计数、原生卡片入口、来源跳转和退订。
新版三者的 6 种加载顺序、加入旧混合源的 24 种顺序、两种旧中控台回退和两项交接回归共 34 项通过。
本次未在桌面窗口或真实会话中操作。

默认 `npm test` 检查新版组合。
复测迁移时，将中控台提交 `80f9cbd`、待审批提交 `5bf119a` 的客户端构建分别保存为 `hub.js`、
`approval.js`，把 `DSH_INBOX_BASELINE` 指向存放两份构建的目录，再运行 `npm test`。
旧中控台不支持互斥，独立待答复会提示升级。
先更新中控台能避免拆分时暂时失去侧栏提问入口。

## 侧栏待审批验证

2026-12-18 在 DeepSeek Harness `0.3.0-rc.4` 的一次性 Web 配置中装入七成员版本。
三个会话各有一条模拟审批。分别关闭再开启待审批成员和整个聚合包，列表均从三行变为零行再恢复三行，期间没有产生答复。
在浅色桌面和深色窄屏检查了待审批与后台任务的顺序、键盘操作和处理反馈。
桌面配置安装后核对了侧栏和会话标题栏的注册状态，未操作真实审批。

## 会话工作区副标题验证

2026-12-18 在 DeepSeek Harness `0.3.0-rc.4` 桌面版操作三个成员开关，测量普通单列表中的会话行。
三态切换和常驻会话的四种组合均分别检查了副标题的开启与关闭。

| 三态切换 | 常驻会话 | 副标题开启 | 副标题关闭 |
| --- | --- | --- | --- |
| 关 | 关 | 双行，46 px | 单行，32 px |
| 开 | 关 | 双行，46 px | 单行，32 px |
| 关 | 开 | 双行，46 px | 单行，32 px |
| 开 | 开 | 双行，46 px | 单行，32 px |

两个浏览区的悬停卡片均能显示工作区全名。悬停操作出现在标题旁，第二行保留工作区与时间。
按工作区、按工作区树分组和顶部常驻区的会话行均为 32 px，搜索结果保持原生的 48 px 布局。
一次性 Web 配置另行核对了八种组合、整包停用与恢复，以及副标题单独安装与移除。

## Usage

Select each enabled member on the detail page to choose the default views for the session list
and watched sessions, and Activity hub auto-hide or default expansion.
Choices apply when you next open or reload the page.

- [Three sidebar list modes](../../dsh-session-list-toggle/README.md).
  Select the list heading or its arrow to cycle through **All**, **Collapsed**, and **Needs attention**.
- [Session drafts](../../dsh-session-draft/README.md).
  A pencil marks idle sessions with unsent drafts.
  The sidebar list toggle keeps those sessions visible in **Needs attention**.
- [Session workspace subtitle](../../dsh-session-workspace-label/README.md).
  Choose **View options → Group by → In one list** to see workspace names and times below session titles.
  Hover for the full name. Turn off this member to restore single-line rows in either sidebar browser.
- [Watched sessions](../../dsh-watched-sessions/README.md).
  Drag a session to the watched section at the top, where you can reorder sessions or filter
  for those needing attention.
- [Activity hub](../../dsh-activity-hub/README.md).
  Unifies approvals, background jobs, and registered activity sources into one flat sidebar section
  with auto-hide and adaptive height.
- [Approval inbox](../../dsh-approval-inbox/README.md).
  Publishes pending tool approvals into Activity hub.
  Reject, allow once, or press Escape to decide later.
  Disable this member to restore native approval cards.
  Avoid installing the standalone bundle in the same profile.
- [Question inbox](../../dsh-question-inbox/README.md).
  Answer questions in place or resume a draft.
  Open plan reviews in the original session’s native card.
  This switch works independently of Approval inbox.
- [Background jobs sidebar](../../dsh-background-jobs-sidebar/README.md).
  Streams active jobs into Activity hub.
  Select a job linked to a session to open its conversation.
- [Collapsed sidebar status](../../dsh-collapsed-sidebar-status/README.md).
  Show running, waiting, completed, and pinned session counts beside the collapsed sidebar controls
  with configurable toggles and order, plus an optional Mod+K switcher trigger.
- [Whale post](../../dsh-whale-post/README.md) (disabled by default).
  Optional water-surface companion for Activity hub that surfaces waiting approvals and questions as breaching whales,
  opening the same native dialogs in place with customizable characters, water zones, and waterdrop cues.

## Compatibility and installation

For DeepSeek Harness `0.3.0-rc.4` through `0.3.0` on Desktop or Web, use Node.js 22.18 or newer.
Build the [shared interaction components](../../../packages/dsh-interaction-ui/README.md) first.
Run `pnpm install --frozen-lockfile` in each checkout listed with `link:` in the [aggregate manifest](../aggregate.yml),
then run the same command in the bundle directory.
Select the bundle directory in **Plugins → Add plugin**.
Each feature has its own switch in the bundle details.
