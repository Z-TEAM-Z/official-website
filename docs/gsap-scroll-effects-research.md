# ZTEAM 官网滚动动效调研报告

日期：2026-08-21  
调研对象：Landing Love 的 GSAP 网站收录页、代表性案例详情、GSAP 官方 ScrollTrigger 文档  
目标：从收录案例中筛出适合 ZTEAM 官网的滚动叙事方式，并形成可执行的优化优先级。

## 一、结论摘要

Landing Love 的 GSAP 收录页当前显示 191 个 GSAP 案例，分页共 13 页。收录页主要提供全页录屏、站点标签和简短设计说明，不提供案例源码，因此下面对具体机制的判断以页面描述、标签和可观察的交互模式为依据，不把它们当作原站源码事实。

对 ZTEAM 最有价值的不是“把首页做成一段更长的 3D”，而是把已有的全屏章节做得更有节奏：

1. 产品区：使用带阶段状态的滚动叙事，让「接住问题 → 回答 → 交给人」在同一视觉场景内逐步完成。
2. 知识区：保留当前 pin + 卡片入场，把两张卡从“进入状态”升级为可理解的章节切换，可选择性加入轻量 snap。
3. 团队区：在现有全宽头像轨道上加入滚动方向相关的反向位移、深度和章节进入/离开过渡，不改成窄卡片画廊。
4. 章节导航：让导航、当前章节、进度线和场景状态使用同一套 ScrollTrigger 状态，减少“内容已经切换但导航没跟上”的割裂。
5. 3D/WebGL：只在现有 Hero Canvas 和知识区视觉上增加少量 scroll-linked 参数；不建议把首页改造成持续运行的全屏 Three.js 场景。

建议先做 P0 的产品区状态叙事、知识区 settle/snap 试验和团队轨道滚动联动，再评估 P1 的章节进度和页面转场。全站平滑滚动、整页强制横向滚动、重型 WebGL 和每个元素都 scrub 不建议列入近期范围。

## 二、收录页中值得借鉴的模式

### 1. 横向叙事 / 时间线

收录页把 Horizontal Scroll 列为独立类别，共 131 个站点。Statement Of 被标记为 Studio、Minimal、Horizontal Scroll、GSAP；详情说明其内容以横向滚动承载工作室信息。Allagi 的详情则明确提到带日期的横向音乐发行时间线、GSAP 过渡和拖拽贴纸。

适合 ZTEAM 的用法：把产品能力或知识卡片做成一个“垂直滚动驱动的横向章节带”，只在一个局部模块使用，用户仍然通过熟悉的纵向滚轮前进。不要把整张首页变为横向滚动，因为首页已有产品、知识、团队、联系等多个清晰锚点。

实现注意：GSAP 官方要求 `containerAnimation` 的横向动画使用 `ease: "none"`；基于该 `containerAnimation` 的子触发器不能再使用 pin 和 snap，且被触发元素不应在同一方向上再次被横向移动。见 GSAP 官方文档的 `containerAnimation` 说明。

### 2. Pin + scrub 的章节舞台

收录案例的共同特征是把一段内容固定在视口中，让滚动成为时间线进度，而不是让大量元素同时飘过屏幕。Santioni Spirits 的详情描述了 loader 仪式、超大字和 scroll-linked 3D 产品时刻；Ricardo Chance 的详情提到服务章节和 scroll storytelling；Hon Tran 则把 Hero、服务、奖项和推荐组织成连续的滚动叙事。

适合 ZTEAM 的用法：产品区保留单一舞台，把步骤状态、人物插画、连接线和结尾 CTA 绑定到同一时间线。每个步骤到达阅读线时更新一个可访问的当前状态，视觉上使用颜色、透明度和轻微位移表达层级，而不是依靠快速闪烁。

### 3. Kinetic type / 文本由滚动“读出来”

Nudot 的详情强调 kinetic type 与 scroll-driven Three.js；Simon Holm Larsen 使用稀疏版式和循环运动 tile，让项目标题与运动本身承担第一层叙事；TRIONN 使用交互提示和线条动画先建立个性，再进入团队、事实和奖项内容。

适合 ZTEAM 的用法：对 Hero 说明、产品区的大标题和知识区章节词使用行级或词级 clip reveal，保持中文可读性；文本应在进入阅读线后完成清晰出现，不要让正文长期处于半透明或模糊状态。可以优先做行级 reveal，避免引入 SplitText 依赖和大量 DOM 节点。

### 4. 深度视差与滚动相关 3D

K95 的详情描述了 Three.js Hero 编排、loader/page transition 和 scroll cue；Santioni、Ricardo Chance、ASTRODITHER、SR Seventy 等案例都把 GSAP 与 WebGL/Three.js 放在同一视觉语言中。它们的价值在于“空间关系和节奏”，不是单纯增加模型数量。

适合 ZTEAM 的用法：现有 Hero Canvas、Z 字段、知识卡片背景和团队氛围层只做 2~3 层低幅度位移/缩放，全部使用 transform 和 opacity。将持续动画限制在元素进入视口时，离开视口后暂停。

### 5. 状态型导航，而不是装饰性导航

NaughtyDuk 的详情描述了紧凑的编号导航和偏运营控制台的交互；Allagi 使用 dock-style nav 和时间线；收录页多个工作室案例都用少量导航承载较长的视觉叙事。

适合 ZTEAM 的用法：导航当前项、章节进度和当前能力标签应来自同一个状态源。当前官网已有 section anchor 和 active class，可将其扩展为统一章节状态，而不是新增一套独立的 scroll listener。

## 三、当前官网基线审计

### 已经具备的能力

- 首页入口是 Hero、产品、知识、团队和 Footer，结构清晰，且符合全宽连续场景的设计约束（`src/pages/index.astro`）。
- Hero 使用 Canvas 颗粒场和 Z 字段，`home-experience.js` 已有入口 reveal、Hero symbol 的 scroll-linked `yPercent` 和可见性控制。
- 产品区已有桌面端 ScrollTrigger 时间线：intro、trace、三个 product step、portrait、closing 依次 scrub 进入，并且在移动端通过 `matchMedia` 不启用该桌面时间线。
- 知识区已经是较成熟的 pin 舞台：`stage` pin、约 2.8 个视口高度的滚动距离、卡片 stagger、divider progress、settled 状态和 hash 导航 fast-forward。
- 团队区已经是全宽头像轨道，组件使用 IntersectionObserver 和页面可见性来暂停/恢复状态，方向上比卡片堆叠更符合官网的沉浸式定位。
- CSS 已包含 `prefers-reduced-motion: reduce` 分支，HTML 的 smooth scrolling 也会在 reduced motion 下关闭。

### 当前的主要缺口

1. 产品区虽然有时间线，但没有明确的“当前步骤”状态；用户看到的是元素连续出现，不一定能感知三个步骤之间的叙事关系。
2. 知识区的 pin 和卡片入场已经很完整，但两张卡在 settle 后缺少更明显的章节到达反馈；现有 snap 试验应先小范围验证，不能直接覆盖整页。
3. 团队区的主要运动来自 CSS 轨道循环，滚动本身没有参与节奏；进入团队章节时可以加入低幅度、方向感明确的 scroll-linked motion。
4. 首页运行时入口是 `home-experience.js` 和组件自带脚本；`home-motion.js` 是另一套较旧的编排代码，修改前必须先确认调用链，不能继续把新逻辑随意堆入旧文件。
5. `home-scroll-story-lab.ts` 已经验证了 Hero pin、中心窗口放大和章节 handoff，但它属于实验页能力；应把其中的 mask/transition 逻辑抽成可复用、可回退的局部模块，不直接复制到首页。

## 四、建议路线图

### P0：优先实现，预期收益高、风险可控

#### A. 产品区“当前步骤”叙事

目标：让三个步骤在同一个全屏/全宽场景中有明确的 active、past、upcoming 状态。

建议：

- 在 `home-experience.js` 中给三个 `[data-product-step]` 建立一个共享 timeline 或少量独立触发器。
- 当前步骤使用 `is-active`、`aria-current="step"` 或等价状态；视觉上只改变 transform、opacity、颜色和 portrait 的焦点，不改 layout 尺寸。
- 在 `home-experience.css` 中为 active step 预留稳定尺寸，避免文字或边框变化导致 ScrollTrigger refresh 后的跳动。
- 移动端改成普通纵向 reveal + active 状态，不 pin、不横向滚动。

验收：滚动慢速、快速、反向各一次；三步顺序一致；键盘焦点可见；reduced motion 下三步全部可读。

#### B. 知识区 settle 与轻量 snap 试验

目标：让两张卡在完成展开后有稳定的“已到达”状态，减少滚动停在半成品的情况。

建议：

- 先只在桌面端实验 `snap`，使用 2~3 个 timeline label 或自定义 progress 点，设置短延迟和有限时长。
- 保留当前 `fastForwardToGrid`，但避免导航点击与 snap 同时抢夺滚动控制权。
- 移动端继续保持自然滚动，不能用 snap 抢回手势。
- 维护现有 `grid.inert` / `aria-hidden` 逻辑，卡片未 settle 前不应被读屏或键盘访问。

风险：pin + snap 会改变用户滚动控制感；必须在触控板、鼠标滚轮、触屏和键盘 PageDown 场景分别测试。

#### C. 团队轨道加入滚动联动

目标：在不破坏全宽头像轨道的前提下，让团队章节成为一次有方向的进入和离开。

建议：

- 在团队组件脚本中增加一个只影响 CSS 变量的 ScrollTrigger：根据 section progress 调整 north/south rail 的 `translate3d` 或 CSS variable，使用相反方向的低幅度移动。
- 中心 `OUR TEAM` 只做轻微 `y` / `scale`，头像轨道承担主要运动，避免中心标题与头像抢视觉焦点。
- 使用 `IntersectionObserver` 或 ScrollTrigger 的 active 区间暂停离屏动画；现有可见性状态可以复用。
- 保留现有静态目录和 skip link，运动层不能成为团队信息的唯一入口。

## P1：第二阶段，增强章节连续性

### D. 共享章节进度状态

把 Hero、Product、Knowledge、Team 四个章节注册到一个小型状态表，由 ScrollTrigger 的 `onToggle`/`onUpdate` 更新导航 active、当前章节标签和进度线。不要为每个组件各自安装 window scroll listener。

### E. 局部横向能力带

如果产品内容后续增加到 4~6 个能力模块，可以在产品区内部采用垂直驱动横向带；当前只有三个步骤，优先使用 P0 的状态叙事，不必为了“像案例”而引入横向滚动。若落地，使用 `containerAnimation`，横向 tween 必须 `ease: "none"`，横向子触发器不使用 pin/snap。

### F. 行级文字 clip reveal

为 Hero、Product heading 和 Knowledge heading 增加行级 reveal，统一起始/结束阅读线。不要让中文正文逐词抖动；正文只做 opacity + y 的短距离过渡，关键标题才使用 clip/遮罩。

### G. 页面转场遮罩

将 `home-scroll-story-lab.ts` 中的中心窗口/蓝色 wash 作为项目详情入口的实验模块，而非首页常驻效果。转场必须由点击触发、可跳过、支持浏览器返回和 reduced motion，不能阻塞正常 anchor 导航。

## P2：暂不建议

- 全站 ScrollSmoother 或第三方 smooth-scroll：会改变原生滚动、焦点和移动端行为，当前页面已有 native scroll + `scroll-behavior` 约束，收益不足以抵消风险。
- 整页强制横向滚动：不符合当前产品、知识、团队的语义锚点，也会降低手机端可用性。
- 持续运行的全屏 Three.js/WebGL Hero：当前 Canvas 和 Z 字段已经提供品牌识别；新增重型场景会增加首屏加载、移动端 GPU 和 reduced motion 处理成本。
- 对所有正文元素做 scrub：会增加触发器数量和 refresh 成本，且容易造成页面“每一行都在动”。
- 复制案例中的 loading 仪式、custom cursor、device motion 或音频反应：除非有明确的品牌/业务理由，否则属于高成本装饰。

## 五、工程实现约束

1. 所有新 ScrollTrigger 在创建时使用 `invalidateOnRefresh: true`，并通过 `gsap.matchMedia()` 管理桌面、移动端和 reduced motion 分支。
2. 动画优先使用 `transform`、`opacity`、CSS custom properties；不要在 `onUpdate` 中修改会触发 layout 的 width、top、margin 或大量文本内容。
3. pin 的元素本身不要被动画；将运动放在 pin 容器内部。GSAP 官方明确警告，动画化 pinned element 会破坏测量。
4. 触发器应按页面从上到下创建；如果有新增 pin，必须确认它不会改变后续触发器的位置。必要时使用 refreshPriority 或显式排序。
5. 所有视觉层都要有静态内容兜底：reduced motion、JavaScript 失败、低性能设备和触屏设备不能丢失产品/知识/团队信息。
6. 只有在本地开发时打开 markers；提交前关闭 markers，并在桌面 1440px、平板 820px、手机 390px 至少各验证一次。
7. 每个新模块需要检查快速滚动、反向滚动、窗口 resize、字体/图片加载后 refresh、键盘导航、hash 导航和浏览器返回。

## 六、推荐实施顺序

1. 先做产品区 active-step 状态，不改变页面结构。
2. 在独立分支或实验页验证知识区桌面 snap，确认触控板和键盘体验后再决定是否合入。
3. 给团队头像轨道增加低幅度 scroll-linked counter-motion，并验证移动端静态/轻动画降级。
4. 将四个章节的导航状态集中管理，清理重复 scroll listener。
5. 只有当内容数量增长到横向叙事确有必要时，才引入局部 `containerAnimation`。
6. 最后再评估项目详情入口转场和更强的 3D 视觉。

## 七、参考资料

- [Landing Love：GSAP Animation Websites](https://www.landing.love/collection/gsap/)
- [Landing Love：GSAP Animation Websites - Page 2](https://www.landing.love/collection/gsap/page/2/)
- [Landing Love：GSAP Animation Websites - Page 3](https://www.landing.love/collection/gsap/page/3/)
- [Landing Love：GSAP Animation Websites - Page 4](https://www.landing.love/collection/gsap/page/4/)
- [Santioni Spirits 案例详情](https://www.landing.love/sites/santionispirits/)
- [Simon Holm Larsen 案例详情](https://www.landing.love/sites/simonholm/)
- [Ricardo Chance 案例详情](https://www.landing.love/sites/ricardochance/)
- [Nudot Studio 案例详情](https://www.landing.love/sites/nudot/)
- [K95 案例详情](https://www.landing.love/sites/k95/)
- [Hon Tran 案例详情](https://www.landing.love/sites/hontran-2/)
- [CubiFlow 案例详情](https://www.landing.love/sites/cubiflow/)
- [TRIONN 案例详情](https://www.landing.love/sites/trionn-2/)
- [Allagi 案例详情](https://www.landing.love/sites/allagi/)
- [Statement Of 案例详情](https://www.landing.love/sites/statementof/)
- [ASTRODITHER 案例详情](https://www.landing.love/sites/astrodither/)
- [SR Seventy 案例详情](https://www.landing.love/sites/sr-seventy/)
- [GSAP ScrollTrigger 官方文档](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)

