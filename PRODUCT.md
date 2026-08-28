# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

正在评估 AI 产品、服务或内部工具的业务负责人、产品负责人和技术负责人。

## Product Purpose

ZTEAM 是一家以业务为导向的 AI 产品工作室，把 AI 能力转化为人们真正会使用、可理解、可运行并可持续演进的产品系统。官网的目标是让访客在几秒内理解团队定位、当前可公开展示的能力和下一步联系入口。

## Positioning

ZTEAM 从业务问题出发，将业务上下文、产品体验、AI 能力与工程交付放在同一条落地链路中，而不是只提供模型演示或单点界面设计。

## Operating Context

官网是潜在合作方了解 ZTEAM、审阅当前公开能力与进入后续联系的入口。现阶段公开展示以 AI 数字人为主；AI 知识系统通过官网链接前往外部网站了解。页面与路由的存在不等同于新增对外能力或客户交付承诺。

## Capabilities and Constraints

当前对外公开能力范围仅包括 AI 数字人与 AI 知识系统：AI 数字人在官网中展示，AI 知识系统由官网跳转至外部网站。官网保留现有首页、项目详情、团队、Field Notes 和联系页面及其路由；这些页面不应被自动视为新增公开能力。首页使用 Astro 静态输出，部分视觉场景由 Vue 和 GSAP 驱动；内容中的项目案例和团队资料必须保持真实，不新增未经确认的客户、数据、结果、生产能力或交付承诺。

## Brand Commitments

保留 ZTEAM 品牌名、深蓝底色、编辑式衬线标题、低饱和空间动效和全宽连续场景。整体表达应理性、温暖、克制，并优先保证业务清晰度。

## Evidence on Hand

现有项目视觉素材位于 `public/assets/projects/`，团队素材位于 `public/assets/team/`，ZTEAM 签名素材位于 `public/assets/zteam-signature-transparent.png`。AI 数字人是当前官网中的公开展示内容；AI 知识系统通过官网跳转至外部网站。Field Notes 是 Agent 课程内容的站内发布与阅读入口。当前没有可公开写入的客户、结果指标或生产性能证据。

## Product Principles

1. 先让访客理解业务价值，再展示视觉与动效。
2. 相关内容用紧凑间距形成组，不同业务段落用更大的留白区分。
3. 颜色按语义使用：蓝色代表行动、当前状态和少量元信息。
4. 全宽场景可以沉浸，但可读内容始终沿共享内容轴对齐。

## Accessibility & Inclusion

所有主要操作保留键盘焦点状态，触控目标至少 44px；`prefers-reduced-motion` 下内容直接可读，首页无 JavaScript 时仍可阅读和导航。
