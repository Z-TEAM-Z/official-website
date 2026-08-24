# ZTEAM 官网动效与页面过渡分析报告

日期：2026-08-24  
范围：首页 `/official-website`、联系页、团队名录、项目详情、Field Notes 列表与详情  
目标：补齐模块之间的连续性，建立统一的页面/章节/文字动效语言，同时保持业务清晰、全宽连续场景和可访问性。

## 结论先行

当前官网并不是缺少 GSAP，而是缺少一个跨模块的编排层。GSAP 3.15.0 已在 `package.json` 中，首页已有 Hero 入场、产品区 scrub 时间线、Knowledge pin 舞台、Team 轨道视差和若干旧版 handoff 试验；但这些能力分散在多个脚本中，导致模块之间的视觉交接不稳定，部分独立页面仍然硬切。

推荐的技术选择：

1. **全站路由切换**：Astro View Transitions 作为基础，配合一个极短的 GSAP/ CSS 遮罩进出场。不要用 ScrollTrigger 处理路由切换。
2. **首页章节交接**：GSAP Timeline + ScrollTrigger，使用同一组 CSS custom properties 表达 `scene progress`、`handoff fog`、`curtain` 和导航状态。不要给每个 section 再加一套独立的 fade-up。
3. **产品/知识/团队内部叙事**：继续使用 GSAP；产品和知识保留 scrub/pin，团队增加低幅度方向性滚动联动。
4. **关键标题文字**：优先使用 GSAP SplitText 的 `lines` 或 `words` + mask；现有首页手写的 `home-scroll-text.js` 适合正文级词语 reveal。Vue Bits 的 Split Text 可作为视觉参考或移植源码，但不建议为了标题引入新的 Vue island。
5. **移动端与 reduced motion**：移动端使用自然纵向 reveal 和短 transition，关闭 pin、snap、重型 blur 和长距离 parallax；`prefers-reduced-motion` 下内容直接可读。

核心 motion thesis：**“从构想进入系统，再从系统回到真实的人。”** Hero 的粒子/字场进入产品的深蓝系统场，产品的 handoff 过渡到 Knowledge 的信息节点，Knowledge 的节点和线条再消散为 Team 的头像轨道，最后以安静的 Footer/Contact 收束。每个转场只保留一个主材料：遮罩、雾化、轨道或 shared-element，不叠加所有效果。

## 调研方法与证据

- 已按 `agent-reach` 要求运行 `agent-reach doctor --json`，并使用 Exa 搜索公开网页资料。Exa 免费后端随后触发速率限制；参考站点的浏览器读取也被当前环境的外部站点安全策略拒绝，因此本文不把无法直接验证的第三方实现细节写成源码事实。
- [OriginKit Integrations](https://www.originkit.dev/integrations) 的搜索摘要明确提到 Framer Motion 和组件化动效；可借鉴的是“可复用组件/统一 motion API”的方法，而不是把 Framer Motion 引入 Astro。
- [Landing Love GSAP collection](https://www.landing.love/collection/gsap/) 提供 GSAP 案例索引和录屏说明。其案例详情反复体现 loader、章节 pin、scroll storytelling、WebGL/GSAP 协作和编辑式节奏，适合作为模式参考，不能替代对 ZTEAM 真实内容的判断。
- [GSAP SplitText](https://gsap.com/docs/v3/Plugins/SplitText/) 官方资料：支持 chars/words/lines、mask、responsive re-splitting、`aria` 处理；中文标题应优先 `lines`/`words`，不要默认逐字。
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) 官方资料：pin、scrub、`matchMedia()`、`refresh()`、`containerAnimation`、`ease: 'none'` 等约束均适用于本项目。
- [Vue Bits Split Text](https://vue-bits.dev/text-animations/split-text) 提供 Vue 组件化的 chars/words/lines 入场参数；项目当前没有 `vue-bits` 依赖，也没有现成 Vue Bits 引用，因此这里只建议“借鉴参数和交互范式”，不建议直接新增依赖。

## 当前实现审计

### 已有且应保留

- `src/scripts/home-experience.js`：Hero `[data-hero-reveal]` 入场、Hero symbol 的 scroll-linked 位移、产品区桌面时间线、产品步骤状态和 reduced-motion 分支。
- `src/scripts/knowledge-motion.ts`：Knowledge stage pin、两张卡的 stagger、divider progress、settled 状态、hash 导航 fast-forward 和 inert/`aria-hidden` 保护。这是当前最接近“章节舞台”的实现。
- `src/scripts/home-team-scroll.js`：团队轨道和中心内容已有 ScrollTrigger 联动；`team-avatar-loop-demo.css` 负责持续轨道动画，并通过 IntersectionObserver/visibility 状态暂停离屏运动。
- `src/scripts/home-motion-team.js` 与 `src/styles/home.css`：已有 `handoff fog`、`curtain`、`edge opacity` 等连续场景变量，说明项目曾经验证过跨章节交接的方向，可抽成统一模块。
- `src/scripts/home-scroll-text.js`：已有按词拆分、blur + y + opacity、ScrollTrigger scrub 和 reduced-motion 兜底，适合正文和短说明。
- `src/scripts/team-directory-transition.js`：团队目录已有 180ms 离场 + `pageshow` 清理的局部路由转场，但它是单点实现，尚未成为全站约定。

### 主要缺口

1. 首页 Hero、Product、Knowledge、Team、Footer 由不同脚本初始化，没有共享章节状态或统一 handoff timeline。
2. Knowledge 已经 pin 很长一段；如果再给所有内容加 scrub，容易让用户感觉“页面被动画控制”，应把新效果集中在章节边界和 settle 时刻。
3. Team 的核心运动目前仍是 CSS 轨道循环，滚动方向与章节进入/离开关系较弱。
4. `BaseLayout` 当前没有 Astro View Transitions；联系页、团队名录、项目详情、Field Notes 路由默认硬切。
5. 首页 `home-motion.js`、`home-motion-team.js`、`home-motion-philosophy.js` 与当前 `home-experience.js` 存在历史编排并存现象。新增逻辑前必须确认入口，不能继续向旧脚本堆叠。
6. `vue-bits` 未安装。直接把 Vue Bits 组件塞入 Astro 首页会增加 hydration 边界和跨框架通信成本，收益低于直接使用已有 GSAP。

## 页面与模块切换建议矩阵

| 起点 → 终点 | 用户感知 | 首选实现 | 推荐时间 | 文字实现 | 移动端/降级 |
|---|---|---|---:|---|---|
| 首页 Hero → Product | 粒子场/品牌字场压入深蓝产品系统，完成一次“概念落地” | GSAP top-level timeline + ScrollTrigger；Hero 内容轻微上移/淡出，产品背景 wash 与 trace 同步进入 | 700–1000ms 的滚动距离，不是固定等待 | Product kicker 先行，标题行级 clip reveal；正文只做 18–24px y + opacity | 不 pin；保留自然滚动，150–350ms reveal |
| Product → Knowledge | 三步交付链收束，连接线变成知识区的 divider/节点 | 共享 CSS 变量 handoff：product portrait/closing 向上退场，Knowledge stage 的 divider 从同一方向展开；只选“线/雾”一个主材料 | 500–800ms 视觉交接 | Knowledge `NEWS / NOTES` 使用 words/lines；卡片标题不逐字 | 取消 fog/blur，使用背景色和 12px 位移 |
| Knowledge → Team | 信息节点和卡片完成 settle 后，转为人的头像轨道 | Knowledge timeline 末段不再突然结束；在 Team 入场区用 rail counter-motion + 中心标题 scale 1→1.02 | 600–900ms 滚动区间 | `OUR TEAM` 两行标题按行交错；成员数量和 GitHub 为普通 opacity 入场 | 轨道可静态或极低幅度，标题正常出现 |
| Team → Footer | 沉浸场景安静收束，给出下一步联系 | Team rails 在离场时降低对比度/速度，Footer statement 以一次性 reveal 进入；不使用大遮罩 | 300–500ms | Footer statement 用词级短 reveal，CTA 不延迟可用 | 直接显示 Footer |
| 首页 → 联系页 | 从探索场景进入明确行动场景 | Astro View Transitions + 轻量 `contact` shared root/遮罩；不要把 SplashCursor 带入跨页 | 300–450ms；离场短于入场 | Contact `CONTACT` 行级 clip；email/action 150–250ms 依次进入 | 180–250ms opacity/transform |
| 首页 → 团队名录 | 从全宽人群场进入可操作目录 | 复用团队头像轨道的一个头像/圆点作为 shared element（可选）；否则统一 curtain fade | 300–450ms | 目录标题整体入场，筛选输入和成员列表 stagger ≤ 240ms | 禁用 shared-element，直接静态可读 |
| 首页/Team → 项目详情 | 从章节预览进入证据页 | 以项目封面或 `digital-human` portrait 做 shared-element/GSAP Flip；详情页首屏 copy 与 cover 同步落位 | 450–650ms | 项目 kicker → title → meta；不要让长正文等待 | 无 Flip 时用普通 fade + scale 0.98→1 |
| 首页/Knowledge → Field Notes 列表 | 从“洞察入口”进入可扫描列表 | 以 Knowledge card 的色块/标题位置做轻量 shared-element；列表页采用 staggered rows | 350–500ms | 列表标题行级，featured note 先于 stream rows | 移动端只做 180–280ms row reveal |
| Field Notes 列表 → 详情 | 从一条记录进入长文 | 首选 Astro View Transition + note title/featured surface 的 shared-element；详情内容不做全页 loading | 350–500ms | 标题 lines reveal；正文按段落/小节进入，不逐词 scrub | 详情内容立即可读，transition 可缩短到 200ms |
| Contact/Team/Project/Notes → 首页 | 返回品牌主场 | shared root 保持导航/品牌位置，Hero 场景只做一次轻微 re-entry；不要重复 1.45s 首屏仪式 | 300–450ms | Hero 标题不重复逐字播放；只恢复场景状态 | 直接显示内容，保留背景色变化 |

## 首页内部的推荐编排

### 1. Hero → Product：一个真正的 focal transition

这是首页最值得投入的主转场。当前 Hero 有粒子 canvas 和 symbol 入场，Product 有自己的深蓝背景、trace、steps、portrait 和 closing；建议把它们放入一个跨 section 的顶层 timeline：

```text
Hero copy: y 0 → -24px, autoAlpha 1 → 0.18
Hero symbol: yPercent 0 → -8, scale 1 → 0.96
Hero field: opacity 1 → 0.35
Product wash/trace: 0 → 1
Product intro: y 32 → 0, autoAlpha 0 → 1
Product steps: stagger 0.08–0.12
```

关键点：不要动画化会改变布局的 `height`、`top`、`margin`；使用 transform、opacity 和 CSS 变量。产品 pinned stage 内部元素可以运动，但 pinned 元素本身不要横向移动。

### 2. Product 内部：状态叙事，不是更多装饰

`home-experience.js` 已经计算 `active/past/upcoming`，下一步应让三个状态在视觉上更明确：active 保持完整对比度，past 降低到约 0.5–0.7，upcoming 只保留标题/编号可读性。状态变化只改 opacity、color、transform 和 pseudo-element，不改变卡片尺寸。

推荐的步骤文字入场：编号和标题用 words/lines，说明文本用整体短 reveal；状态切换时使用 180–280ms 的 `power2.out`，不要重新播放整段标题动画。

### 3. Knowledge：保留 pin，增加 settle 反馈

`knowledge-motion.ts` 已具备成熟的 pin + card arrival。建议只做两项增强：

- 在 `grid-ready` label 后加一次短促的 divider/卡片 settle（scale 1.015 → 1、opacity 0.82 → 1），让用户知道章节已完成；
- 将导航点击、hash fast-forward、snap 统一交给一个控制器，避免多个 scrollTo 同时抢夺滚动位置。

桌面端可以试验有限 snap；移动端不使用 snap。Knowledge cards 未 settle 前已有 `inert`/`aria-hidden`，这一点必须保留。

### 4. Team：以“轨道方向”完成章节交接

团队区不需要再添加卡片或窄 stage。推荐让北/南两条头像轨道随滚动产生相反方向的低幅度 counter-motion（例如 ±48–84px），中心 `OUR TEAM` 只做 `yPercent: -4~ -6` 和 `scale: 1.02`。进入 Team 时，背景 seam/atmosphere 逐步提升；离开时降低对比度，而不是让整个团队场景突然消失。

持续运行的 CSS rail 动画应继续由 `data-loop-visible` 和 `document.hidden` 控制；离屏时暂停，避免后台浪费 GPU。

## 文字出场动效选择

### 推荐分层

| 文字类型 | 推荐方式 | 参数建议 | 原因 |
|---|---|---|---|
| Hero 主标题 | GSAP SplitText `lines` + line mask | 500–800ms；`yPercent: 110 → 0`；stagger 0.06–0.10；`power3.out` | 中文标题的“整行”比逐字更稳，保持编辑式语气 |
| Product/Knowledge/Team 章节标题 | SplitText `lines` 或现有两行 DOM | 400–650ms；stagger ≤ 0.08 | 让章节建立层级，不制造阅读延迟 |
| 正文、lede、Footer statement | 现有 `home-scroll-text.js` 词级 reveal 或整体 opacity/y | 250–450ms；blur ≤ 2px；scrub 仅在长滚动场景 | 已有实现，DOM 成本低；正文逐字会损害中文扫描 |
| 卡片列表、成员、meta | GSAP stagger | 220–420ms 总时长；stagger 0.04–0.08 | 列表应该以列表节奏出现，不需要 SplitText |
| 状态切换中的动态文案 | `gsap.fromTo` 整体内容组 | 180–280ms；autoAlpha + y 6px | 这是反馈，不是章节入场 |

### GSAP SplitText 与 Vue Bits 的取舍

- **GSAP SplitText**：与当前 Astro + vanilla/TS GSAP 结构直接匹配；官方支持 `aria`、mask、responsive re-splitting，适合 Hero/section heading。建议在一个共享 helper 中创建和 revert，避免字体加载或 resize 后 DOM 被重复拆分。
- **现有 `home-scroll-text.js`**：继续用于正文。它已经保存原文、按词拆分、支持 ScrollTrigger 和 reduced motion，不需要迁移。
- **Vue Bits Split Text**：其 `splitType`、`delay`、`duration`、`from/to` 参数很适合快速试验，但当前项目未安装 Vue Bits，也没有 Vue island 承担首页文字。除非后续决定把整个 MotionText 组件系统统一迁移到 Vue，否则不建议只为文字入场引入它。
- **BlurText / Fuzzy / Glitch 类组件**：只适合 Knowledge 的少量背景词或项目状态标签，不适合中文主标题和正文。主标题需要清晰、稳定和可翻译。

## 全站路由转场建议

建议在 `BaseLayout` 引入 Astro View Transitions（具体 API 以当前 Astro 6 版本文档为准），并建立统一的 `data-page-transition` 命名：

1. `before-preparation`：保留旧页面可见，不隐藏正文。
2. `start`：旧页面 180–260ms 离场，优先 opacity/translate；如果使用遮罩，限制为一个 fixed pseudo-element。
3. `after-swap`：新页面内容立即可访问；启动 300–450ms 入场 timeline。
4. `after`：重新初始化该页面自己的 GSAP/ScrollTrigger，并调用一次 `ScrollTrigger.refresh()`。
5. `prefers-reduced-motion`：跳过遮罩和长动画，直接完成 swap。

页面转场和滚动转场必须分开：路由 transition 不等待图片/Canvas/字体完成，也不应该在返回时重复 Hero 长仪式。对于项目详情，只有在能可靠保留封面位置时才使用 GSAP Flip/shared-element；否则使用统一 curtain/fade，避免“半成品 shared element”比硬切更糟。

## 实施优先级

### P0：先做，收益高且风险可控

1. 抽出一个 `home-section-handoff` 编排层，先连接 Hero → Product，再连接 Product → Knowledge。
2. 将 Product 三步状态做成可见的 active/past/upcoming 层级，保持当前 `aria-current="step"`。
3. 给 Team 增加低幅度 scroll-linked rail counter-motion 与进入/离场 atmosphere。
4. 将 `home-scroll-text.js` 的正文 reveal 与 SplitText line reveal 统一 timing token。
5. 建立全站 reduced-motion、快速滚动、反向滚动、hash 导航和 resize 的验收用例。

### P1：验证后再合入

1. Astro View Transitions 覆盖首页、Contact、Team、Project、Field Notes。
2. Knowledge 桌面端有限 snap；触屏和移动端保持自然滚动。
3. 项目封面/数字人视觉的 Flip shared-element。
4. 统一章节导航、当前章节标签和 progress rail 的状态源。

### 暂不建议

- 全站 ScrollSmoother 或第三方 smooth-scroll。
- 整页横向滚动。
- 持续运行的全屏 Three.js 场景。
- 每个正文元素都挂 ScrollTrigger scrub。
- 为少量标题引入完整 Vue Bits 运行时。

## 性能与可访问性验收

- 动画属性优先 `x/y/xPercent/scale/rotation/opacity`；避免 `width/height/top/left/margin/padding`。
- `will-change` 只放在真实会运动的元素上，并在完成后清理。
- ScrollTrigger 按页面从上到下创建；动态内容、字体和图片完成后只调用一次 `refresh()`。
- Canvas/WebGL/无限轨道离开视口或页面隐藏后暂停。
- 所有文字在 JS 失败和 reduced motion 下保持可见；SplitText 使用 `aria: 'auto'`，含链接/交互控件的文本不要直接依赖自动 aria label。
- 检查 1440px、1024px、820px、390px；至少覆盖鼠标滚轮、触控板、触屏、键盘 PageDown/Shift+Tab、浏览器返回和 hash 导航。
- 不以“动画播放完”作为 CTA 可用条件；按钮、导航和邮件链接应在新页面出现后立即可操作。

## 最终推荐组合

如果只选择一套方案：

```text
路由：Astro View Transitions
编排：GSAP Timeline
滚动：ScrollTrigger（产品/知识 pin + scrub，团队低幅度联动）
关键标题：GSAP SplitText lines + mask
正文：现有 home-scroll-text.js 词级/整体 reveal
布局变化：GSAP Flip 仅用于项目封面或数字人视觉
降级：CSS opacity/transform + prefers-reduced-motion
```

这套组合能把官网从“多个漂亮的局部动效”提升为“一个连续的产品工作室叙事”，同时不增加不必要的框架依赖，也不会牺牲移动端和键盘用户的可用性。

