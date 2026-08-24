# ZTEAM 官网 UI/UX 全站体验评审报告

> 评审日期：2026-07-16  
> 评审范围：首页、项目索引、团队画廊、Manifesto、页脚、4 个项目详情页、Field Notes 列表页与文章详情页、键盘操作、减少动效、无 JavaScript 降级。  
<!-- 移动端评审现阶段暂不纳入：390 × 844 视口及相关问题保留在报告源码中，后续可恢复。 -->
> 测试视口：1440 × 1000。  
> 说明：截图底部出现的黑色工具条是 Astro 开发环境工具条，不属于正式页面设计问题。

---

## 1. 结论先行

目前官网已经有相当明确的视觉辨识度，并不是需要推倒重来。暖纸张底色、低饱和体积光、编辑式大字号、中文宋体与英文衬线混排、全宽场景衔接，已经构成了 ZTEAM 可以长期延展的视觉母体。

下一阶段应从“继续增加视觉效果”切换到“删减浏览摩擦、补齐可信证据、完成转化闭环”。当前最大的问题不是不够精致，而是：

1. **首屏引导过长**：签名引导约 5.1 秒，期间锁定滚动；没有 JavaScript 时遮罩永久停留，页面几乎不可用。
2. **品牌表达需从情绪转向业务**：`Build what AI makes possible.` 有气质，但没有在第一眼说明 ZTEAM 的团队类别、解决的问题与交付价值；首屏已确认改为“业务导向定位 → 核心结果 → 对象、能力与交付”的三层表达。
3. **项目缺少案例证据**：四个详情页更像四类服务能力介绍，没有客户、背景、约束、交付过程、实物界面与结果指标，和“Selected work / Project”命名不完全匹配。
4. **团队内容存在可信度风险**：8 个英文姓名只重复使用 2 张人物肖像，并且无障碍文本里直接写着 `Mock team members`。正式上线前必须替换或缩减。
5. **长滚动缺少方向感**：首页桌面高度约 9,776 px，Manifesto 单独占桌面 5,000 px；用户中途没有章节进度、快速返回或重新导航入口。
6. **次级页面尚未闭环**：Field Notes 宣布“会员访问”，但没有登录、加入或权限说明；分类胶囊看起来像筛选器，实际只是页面锚点。
7. **交互与性能有隐藏债务**：团队 WebGL 画廊离屏后仍持续 `requestAnimationFrame` 渲染；进入团队段时会自动抢夺键盘焦点；控制台持续出现 3 条 GSAP 空目标警告。

### 建议定位

保留现在的“温暖、理性、编辑式、带空间感的 AI 产品工作室”方向，避免改成常规 SaaS 官网。优化原则可以压缩成一句话：

> **保留氛围，减少等待；保留大场景，补上证据；保留动效，明确下一步。**

---

## 2. 综合评分

| 维度 | 当前评分 | 判断 |
| --- | ---: | --- |
| 品牌辨识度 | 8.5 / 10 | 已形成非模板化视觉语言，是最值得保留的资产 |
| 视觉一致性 | 8.0 / 10 | 首页强，项目详情与 Field Notes 的导航和字体逻辑仍有分叉 |
| 信息架构 | 6.3 / 10 | 主路径清楚，但页面过长、锚点语义和二级页入口有错配 |
| 内容可信度 | 5.5 / 10 | 占位团队、抽象案例、无结果证据是主要短板 |
| 交互可理解性 | 6.2 / 10 | 动效流畅，但团队可拖动、分类可跳转、章节进度都缺少提示 |
| 可访问性 | 5.8 / 10 | 有 focus 样式与 reduced-motion 基础，但语言、自动聚焦和无 JS 降级存在明显问题 |
| 性能稳健性 | 5.9 / 10 | 静态输出是优势，但持续 WebGL、长期 `will-change`、大面积 blur 与外链字体仍会带来性能成本 |
| 转化能力 | 5.6 / 10 | 首屏与页脚都没有形成明确的“联系 / 启动项目”转化闭环 |
| 上线成熟度 | 6.4 / 10 | 适合作为 Beta 展示，完成 P0/P1 后再对外正式发布 |

<!-- 暂缓的移动端评分：移动端适配 | 7.2 / 10 | 无横向页面溢出，主版式成立；触控尺寸、团队裁切和长滚动需优化 -->

---

## 3. 上线前优先级

### P0：正式公开前必须处理

| 编号 | 问题 | 影响 | 修改建议 | 验收标准 |
| --- | --- | --- | --- | --- |
| P0-01 | 无 JavaScript 时签名遮罩永久覆盖页面 | 页面不可读、不可操作 | 默认渲染正常页面；只有检测到 JS 后再显示引导层，或通过 `<noscript>` 强制隐藏遮罩 | 禁用 JS 后首页内容与链接仍可正常阅读和使用 |
| P0-02 | 引导动画约 5.1 秒并锁定滚动 | 首次访问等待过长，回访更明显 | 总时长压缩至 1.2–1.8 秒；首次会话播放，回访直接进入；支持点击/按键跳过 | 首屏主标题 2 秒内可读；第二次访问不再强制播放 |
| P0-03 | 8 位团队成员只重复 2 张肖像，且出现 `Mock team members` | 直接损害团队真实性和品牌信任 | 上真实成员；若资料未齐，只展示真实的 2–4 人，并增加“核心团队 / 合作网络”说明 | 页面不出现虚构姓名、重复头像或 Mock 文案 |
| P0-04 | 页脚 公众号、小红书、抖音等 7 个入口都回到 `#contact` | 用户误以为链接有效，形成欺骗式反馈 | 未开通的平台直接删除；已开通的平台使用真实 URL；即将上线的入口改为不可点击文本并标注 Soon | 全站无伪链接、空锚点或错误标签 |
| P0-05 | 项目详情页 `FAQ` 实际跳到首页团队段内部的 `#notes` | 信息架构错误 | 删除 FAQ，或创建真正 FAQ；`Notes` 应指向 `/field-notes/` | 每个导航文案与落点含义一致 |
| P0-06 | 进入团队段时 WebGL 容器自动 `focus()` | 抢夺键盘焦点，破坏阅读和辅助技术操作 | 仅在用户点击画廊或 Tab 进入时聚焦，滚动触发绝不能改变焦点 | 纯滚动过程中 `document.activeElement` 不变化 |
| P0-07 | 中文项目页仍输出 `<html lang="en">` | 屏幕阅读器读音、搜索语义错误 | BaseLayout 接收 `lang`；中文页设 `zh-CN`，混排片段按需单独标记语言 | 各路由 HTML language 与主内容一致 |

### P1：第一轮产品打磨

1. 按已确认的三层结构重写首屏：团队类别使用 `BUSINESS-LED AI PRODUCT STUDIO`，核心结果使用 `Turn AI capability into products people can use.`，支持句说明利用 AI 解决用户业务难点并提供可持续的优质服务；删除与顶部导航重复的两枚 Hero 按钮。
2. 给项目详情补真实案例证据；若暂时没有公开案例，将 `Projects / Selected work` 改为 `Capabilities / Product systems`。
3. 在 Manifesto 前后增加章节进度和快速跳转；压缩页面总滚动长度约 25%–35%。
4. 增加真正的联系转化模块：邮件、项目简报或预约入口，而不是只把 Contact 定位到普通页脚。
5. 统一首页、项目详情、Field Notes 三套导航的结构和活动状态。
6. 让 Field Notes 分类真正筛选，或明确改名为 `Browse by format / Browse by topic`，避免伪装成筛选器。
7. 解决团队画廊离屏持续渲染和图片纹理重复问题。
<!-- 8. 所有移动端触控目标达到至少 44 × 44 CSS px。 -->

### P2：质感与增长优化

1. 优化 Hero → Project、Team → Manifesto 的接缝，避免首尾文字被裁出一小截。
2. 自托管字体并建立明确的中英文排版 token。
3. 为项目卡、团队画廊、Manifesto 建立统一的动效节奏表。
4. 增加无障碍、视觉回归、核心 Web Vitals 的自动化检查。
5. 补齐 Open Graph、项目封面、文章分享图和结构化数据。

---

## 4. 首页首屏与导航

![桌面端首页首屏](./ux-audit-assets/desktop-01-hero.png)

<!-- ![移动端首页首屏](./ux-audit-assets/mobile-01-hero.png) -->

![首屏文案位置标注](./ux-audit-assets/desktop-01-hero-copy-map.png)

### 做得好的部分

- 第一屏没有做成常见的左右分栏卡片，符合全宽连续场景方向。
- 主标题在桌面端能快速形成视觉中心。
<!-- - 移动端导航能在 390 px 内完整容纳，没有出现横向滚动或折叠菜单负担。 -->
- 暖黄、冷青和纸张纹理建立了空间，但没有喧宾夺主。

### 需要修改

#### 4.1 已确认的首屏定位、文案与结构

本轮确认采用“**业务导向定位 → 核心结果 → 对象、能力与交付**”的三层结构。首屏不再保留两个重复导航按钮，也不再保留底部三条抽象描述；顶部导航已经提供 `Product`、`Field Notes`、`Team` 和 `Contact` 四个明确入口，Hero 应专注建立定位与价值，而不是再复制一层导航。

| 首屏位置 | 最终文案 | 文案职责 |
| --- | --- | --- |
| ① 团队类别 | `BUSINESS-LED AI PRODUCT STUDIO` | 表达“以业务为导向的 AI 产品工作室”；`BUSINESS-LED` 比 `BUSINESS-ORIENTED` 更自然，也更强调由业务问题和业务结果驱动 |
| ② 核心结果 | `Turn AI capability into products people can use.` | 保留已确认的核心承诺：把 AI 能力转化为人们真正会使用的产品 |
| ③ 对象、能力与交付 | `We use AI to solve users' business challenges and provide high-quality services built for sustainable, long-term value.` | 表达利用 AI 解决用户的业务难点，并为用户提供可持续的优质服务 |
| ④ Hero actions | 删除 `See selected work` 与 `Field notes` | 两个入口已在顶部导航中出现，不再占用 Hero 的核心视觉空间 |
| ⑤ Descriptor row | 删除三条 notes | 其内容与①重复，且③已经承担业务说明 |

对应的中文语义是：

> **以业务为导向的 AI 产品工作室**  
> **把 AI 能力转化为人们真正会使用的产品。**  
> **利用 AI 解决用户的业务难点，为用户提供可持续的优质服务。**

建议的视觉层级如下：

```text
BUSINESS-LED AI PRODUCT STUDIO

Turn AI capability into products people can use.

We use AI to solve users' business challenges and provide high-quality
services built for sustainable, long-term value.

                         ↓
              Project section begins naturally
```

这样处理后，首屏从“口号 + 重复导航 + 重复标签”变成“定位 + 结果 + 价值”。项目区自然成为下一步，用户仍可以随时通过顶部导航进入 Field Notes、Team 或 Contact。

实现时，支持文案应占用当前按钮所在的视觉区域，建议控制在 2–3 行、最大宽度约 620–680 px；原本的按钮容器和 `hero-notes` 容器可整体删除。页面会获得更安静的留白，主标题也不会被下方多个小元素切碎。

相关源码位置：

- Category label：`src/pages/index.astro:258`
- Headline：`src/pages/index.astro:259`
- 空的支持文案位置：`src/pages/index.astro:263`
- 建议删除的 Hero actions：`src/pages/index.astro:265`
- 建议删除的 Descriptor row：`src/pages/index.astro:276`

#### 4.2 两个按钮与三条说明为什么可以删除

标注图中的 ④ 并不是“两个按钮长得相似”，而是它们在信息架构上的目的已被顶部导航完整覆盖：

| Hero 内容 | 顶部导航中的同一入口 | 判断 |
| --- | --- | --- |
| `See selected work` | `Product` | 都跳转到项目索引，Hero 按钮没有提供新的任务 |
| `Field notes` | `Field Notes` | 都进入同一个内容频道，Hero 按钮没有提供新的任务 |
| `Human-centered systems` | ① 的 `HUMAN-CENTERED SYSTEMS` | 几乎逐字重复 |
| `Product-shaped delivery` | ① 的 `PRODUCT DELIVERY` | 同义重复 |
| `Field-tested workflows` | 无明确证据；且与 `Field Notes` 连续复用 `Field` | 抽象声明，不能增加可信度 |

因此，按钮和 notes 都不是必须保留的首屏元素。删除后并不会失去页面可达性：顶部导航仍可进入项目和 Field Notes，Hero 下方的项目区仍然是视觉上的自然下一章。

这版调整的关键不是“减少按钮”，而是把空出来的注意力交给③支持文案。用户在完成首屏阅读后应明确知道：ZTEAM 是以业务为导向的 AI 产品工作室，利用 AI 解决用户的业务难点，并为用户提供可持续的优质服务。

#### 4.3 引导动画需要从“展示”变成“品牌签名”

当前主笔画从 0.48 秒开始，绘制 2.96 秒，叠加页面显现和遮罩退出后总时长约 5.1 秒，并在播放期间锁定根节点与 body 滚动。这个时长更接近片头，而不是网站引导。

建议时序：

| 阶段 | 建议时长 | 说明 |
| --- | ---: | --- |
| 签名出现与绘制 | 700–900 ms | 不必逐点还原完整长路径，可加速中段 |
| 签名稳定 | 150–250 ms | 给用户识别品牌的停顿 |
| 首屏交叉淡入 | 350–500 ms | 页面应在签名尚未完全消失前就可读 |
| 总时长 | 1.2–1.8 s | 只在首次会话播放 |

增加以下逻辑：

- `sessionStorage` 记录本次会话是否播放过；
- 点击、触摸、Enter、Space、Escape 均可跳过；
- `prefers-reduced-motion` 直接显示静态签名 150–250 ms，或完全跳过；
- 页面内容默认可见，引导层只作为增强，不能成为入口依赖。

#### 4.4 导航活动状态在首屏不准确

首页刚打开时 `Product` 已经带下划线和 `aria-current="location"`，但用户仍在 Hero。视觉上像是误选，辅助技术也会收到错误位置提示。

建议：

- Hero 区间不激活任何栏目；或增加 Home / Studio 对应状态。
- 点击 Field Notes 离开当前页前无需保留本页活动状态。
- 长页面离开首屏后，导航可改为“向上滚时出现、向下滚时隐藏”的轻量浮动条；不建议全程占据大量高度。

<!--
#### 4.5 移动端触控尺寸不足

实测移动端导航链接高度约 28 px，Hero CTA 约 40 px，项目按钮约 33–36 px，页脚链接约 30 px。视觉上干净，但不满足舒适触控。

建议所有交互项使用至少 44 px 的实际点击盒，不一定需要把文字或视觉胶囊同步放大，可以通过透明 padding 扩充命中区。
-->

#### 4.6 首屏底部露出下一段的方式不够可控

桌面端能看到 `PROJECT INDEX` 的上缘或局部内容，像被上一屏裁掉。连续场景可以保留，但建议只露出一个明确的“下一章信号”：

- 章节编号 `01 / Selected systems`；
- 细线与向下箭头；
- 8–16 px 的下一段色彩，而不是半行文字。

---

## 5. 项目索引与项目详情

![桌面端项目索引](./ux-audit-assets/desktop-02-project-intro.png)

![项目卡悬停状态](./ux-audit-assets/desktop-02b-project-hover.png)

<!-- ![移动端项目索引](./ux-audit-assets/mobile-02-project.png) -->

### 做得好的部分

- 项目区仍然保持全宽，不被装进常规卡片栅格，符合品牌的空间连续性。
- 中文大标题与柔和水彩封面形成记忆点，四个条目在桌面端有清晰的左右信息分工。
- Hover 时的半透明承托层能帮助聚焦，主项与次项层次明显。
<!-- - 移动端改为单列，核心标题、角色、标签与详情入口仍然保留。 -->

### 需要修改

#### 5.1 “项目”与“能力介绍”的命名不匹配

四个详情页目前主要说明：这个系统是什么、有哪些模块、流程怎么运作、适合什么场景。缺少真实项目通常应有的内容：

- 客户或项目背景；
- 业务目标与约束；
- ZTEAM 负责范围；
- 项目周期与协作方式；
- 关键界面、原型、架构或交付物；
- 上线结果、使用指标、客户反馈；
- 哪些内容因保密不能公开。

因此建议二选一：

1. **补齐真实案例**，继续使用 `Projects / Selected work`；
2. 暂时改名为 **Product systems / Capabilities / What we build**，不要让用户以为会看到客户案例。

真实案例最少应有以下数据结构：

| 字段 | 最低内容要求 |
| --- | --- |
| Context | 客户类型、业务阶段、原始问题 |
| Challenge | 1–3 个必须解决的约束 |
| Role | ZTEAM 的职责边界 |
| Process | 关键判断与迭代节点，而不是通用流程 |
| Artifacts | 真实界面、架构图、原型片段、交付截图 |
| Outcome | 定量结果；不能公开时给定性反馈与验证方式 |
| Credits | 团队成员与合作方 |

#### 5.2 项目详情缺乏视觉连续证据

![项目详情首屏](./ux-audit-assets/desktop-08-project-detail.png)

<!-- ![移动端项目详情首屏](./ux-audit-assets/mobile-08-project-detail.png) -->

首页使用了有辨识度的项目封面，但进入详情后首屏变成相似的抽象轨迹和圆点。用户点击后得到的“视觉奖励”反而下降。

建议：

- 把首页项目封面或其动态图形语言延续到详情首屏；
- 第二屏尽快出现真实产品界面或系统图，不要连续使用纯抽象装饰；
- 四个项目的色彩、动效机制、信息模块应各自有一个独特规则，而不是只替换标题和数据；
- 将 `Sources / Index / Context / Answer` 等标签和真实流程节点对应，而不是纯装饰。

#### 5.3 交互范围和可发现性

目前只有右侧“了解更多”按钮是明确入口。桌面端整行视觉上像大卡片，用户自然会尝试点击标题或背景。

建议整行成为一个语义完整的链接，但保留按钮作为视觉提示；若不希望整行可点，至少让标题也成为链接，并在 Hover 时显示轻微箭头位移。键盘聚焦时应获得与 Hover 同等级的视觉反馈。

#### 5.4 大面积 blur 和延迟跟随需要克制

项目进入动画在桌面使用 `filter: blur(4px)` 到 `blur(0)`，多个背景装饰存在 54–84 px 的大模糊，同时若干节点长期设置 `will-change`。这类效果在高性能桌面设备上很柔和，但在部分设备和集成显卡环境中仍会增加栅格化成本。

建议：

- 大面积内容进入只使用 `opacity + transform`；
- 柔光尽量预渲染为 WebP/AVIF 或使用少量静态径向渐变；
- `will-change` 只在动画前添加，完成后清除；
<!-- - 移动端完全取消内容 blur，保留 8–16 px 的纵向位移和淡入； -->
- ScrollTrigger 的 scrub 跟随建议控制在约 0.4–0.9，当前团队交接 1.8 的滞后感偏重。

---

## 6. 团队画廊

![桌面端团队画廊](./ux-audit-assets/desktop-03-team.png)

<!-- ![移动端团队画廊](./ux-audit-assets/mobile-03-team.png) -->

### 做得好的部分

- 这是首页记忆度最高的模块，完整占据视口，没有退化成窄列头像墙。
- 中心人物和两侧弧形人物形成明确空间关系，符合“连续全景”设计偏好。
- 手绘肖像和页面纸张质感统一，比常规摄影团队卡更有品牌个性。
- 支持鼠标拖动、触摸拖动与左右方向键，基础交互能力已经存在。

### 需要修改

#### 6.1 先解决内容真实性，再增加动效

当前 8 个成员姓名和角色看起来完整，但只循环两张人物肖像；屏幕阅读器列表还会读出 `Mock team members in gallery`。这是正式官网最严重的信任问题之一。

建议：

- 如果目前只有 2 位真实成员，就只展示 2 位；
- 如果有更多成员但暂时没有统一肖像，可先使用姓名首字母、签名、局部物件或抽象角色符号，不能复用他人面孔；
- 明确区分 Founder / Core team / Collaborators / Advisors；
- 姓名、角色、头像、个人简介必须来自同一真实数据源。

#### 6.2 用户不知道画廊可以拖动

桌面端虽然有 `cursor: grab`，但仅依赖光标变化仍不足以让所有用户立即理解画廊可以拖动。

建议增加很轻的交互提示：

- 首次进入时显示 `Drag to explore / 拖动浏览`，1.5–2 秒后淡出；
- 底部显示 `01 / 08` 和两个可访问的前后按钮；
<!-- - 移动端把侧边姓名裁切控制为“明确露出 12%–18% 的下一张卡”，不要只露出文字碎片； -->
- 如果成员可展开，点击后使用全宽浮层展示成员详情，不建议再套小卡片。

#### 6.3 不应在滚动进入时自动抢焦点

当前团队 ScrollTrigger 激活后派发事件，画廊收到事件后直接执行 `container.focus({ preventScroll: true })`。这会让用户只是滚动页面时，键盘焦点突然跳到画廊。

修改原则：

- 滚动激活只控制动画与渲染状态；
- 点击、触摸或 Tab 才能改变焦点；
- 画廊获得焦点时提供明确 focus ring 和“使用左右方向键浏览”的辅助说明；
- 前后按钮应是原生 `<button>`，并具有 `aria-label`。

#### 6.4 WebGL 必须按可见性暂停

当前 OGL 画廊创建后持续运行 `requestAnimationFrame`，即使用户已在 Manifesto、页脚或 Field Notes，也没有暂停。画廊还把 8 个条目重复为 16 个 WebGL media，每个条目拥有图片纹理和两张文字纹理；实际只有两张肖像却创建了大量重复 GPU 资源。

建议：

- 首页组件从 `client:load` 改为 `client:visible`，并设置适度 `rootMargin`；
- 用 `IntersectionObserver` 在离开视口时停止 RAF，重新进入时恢复；
- 页面 `visibilitychange` 到 hidden 时停止渲染；
- 共享重复图片纹理，不要为同一 URL 重建纹理；
<!-- - 移动端 DPR 上限建议 1.25–1.5，桌面可保留 2； -->
- `prefers-reduced-motion`、低内存或 WebGL 初始化失败时使用静态 CSS carousel 作为 fallback；
- 渲染循环只在滚动惯性、拖动或视觉 shader 确实变化时运行，静止后可停帧。

<!-- 若希望快速获得成熟的移动端 fallback，可以考虑 `embla-carousel-vue`；桌面仍保留 OGL 弧形画廊。 -->
若继续使用现有 OGL，就不需要再引入另一套通用动效库。

---

## 7. Manifesto / Team Philosophy

![桌面端 Manifesto](./ux-audit-assets/desktop-04-philosophy.png)

<!-- ![移动端 Manifesto](./ux-audit-assets/mobile-04-philosophy.png) -->

### 做得好的部分

- 从“人物”过渡到“团队相信什么”，叙事顺序合理。
- 一屏一条原则的策略非常适合建立态度，比密集卡片更有力量。
- Newsreader 大字、低对比背景词和底部细线形成了成熟的编辑式封面。
<!-- - 移动端标题断行可读，没有横向溢出。 -->

### 需要修改

#### 7.1 该段占据了过多总滚动长度

Manifesto 在桌面约 5,000 px，占整个页面约 51%。用户在不知道还有几条原则时，会产生“页面被卡在同一场景”的感觉。

建议保留“一屏一条”，但做三项调整：

1. 封面从 100vh 压缩到 72–82vh；
2. 原则页桌面使用 82–90vh；
3. 增加极简进度 `01 / 04` 与四个刻度，让用户知道剩余距离。

不要启用强制 `scroll-snap`，它会和触摸惯性、浏览器地址栏、辅助设备冲突。使用正常滚动加轻量 ScrollTrigger 即可。

#### 7.2 文案需要更像 ZTEAM，而不是通用设计宣言

现有原则语气成熟，但仍可被多数 AI / 设计团队复用。每条原则建议加入一个具体的“我们如何做”的证据句，例如：

- 不只写 `Build around people, not prompts.`，再补“我们先定义角色、责任与失败路径，再选择模型和提示词”。
- 不只写 `Ship clarity before scale.`，再补“首个版本只验证一个关键任务、一个可信答案和一个可复盘回路”。

这样 Manifesto 才能从品牌口号变成方法论资产，并自然导向 Field Notes。

#### 7.3 团队到 Manifesto 的接缝有文字碎片

截图顶部还能看到上一段弧形人物姓名的一小截。连续过渡是对的，但文字被截断会像 z-index 或裁切错误。

建议在 pin 释放时先淡出人物文字，再让肖像和背景继续 8–12vh 的交接；或对文字层单独使用 mask，不要裁到字符中间。

#### 7.4 大背景词对比与换词动效

`Manifesto` 背景词在部分浅色显示器上几乎不可见。可以略提高到 0.16–0.22 的有效对比，但不要变成主标题。换词动画总反馈建议控制在 500–700 ms；目前多层 halo 的 0.96 秒滞后可缩短，避免用户滚过以后背景还在追赶。

---

## 8. 页脚与转化

![桌面端页脚](./ux-audit-assets/desktop-05-footer.png)

<!-- ![移动端页脚](./ux-audit-assets/mobile-05-footer.png) -->

### 当前问题

- `Contact` 导航落到的是普通页脚，没有明确联系动作、项目表单或合作说明。
- Connect 列表有 11 项，只有 Email 与 GitHub 是真实入口，噪声远大于有效信息。
- 桌面端三列信息和右侧签名比例尚可，但链接数量仍让页脚更像站点地图而不是结束动作。
- 首页和项目详情页的页脚链接不一致，项目详情还出现错误的 FAQ / Notes 锚点。

### 建议结构

在页脚链接之前增加一个全宽、无卡片边框的联系场景：

**标题**：`Have an AI product that needs to become real?`  
**支持句**：说明适合的合作阶段、典型周期和首次沟通会得到什么。  
**主 CTA**：`Start a project / 发起项目`，直接 mailto 或进入简短项目表。  
**次 CTA**：`hello@zteam.ai`，可复制。  

底部链接只保留：

- Work / Projects；
- Field Notes；
- Team；
- Email；
- GitHub；
- 1–2 个真实运营的平台。

其余未开通社交平台全部删除。签名可以保留，它是比链接矩阵更有效的品牌结束符。

---

## 9. Field Notes 列表与文章详情

![Field Notes 列表页](./ux-audit-assets/desktop-06-field-notes.png)

<!-- ![Field Notes 移动端](./ux-audit-assets/mobile-06-field-notes.png) -->

![Field Note 文章详情](./ux-audit-assets/desktop-07-field-note-detail.png)

<!-- ![Field Note 文章详情移动端](./ux-audit-assets/mobile-07-field-note-detail.png) -->

### 做得好的部分

- 文章页的阅读排版是目前全站最稳的部分：标题、导语、元数据、takeaways 与正文层次清楚。
- 列表页把内容格式、主题、难度与阅读时长显式化，有成为知识资产入口的潜力。
- 桌面端保持了统一的编辑式气质，没有变成普通博客模板。
- 文章之间有 related notes 与返回 archive，阅读路径基础完整。

### 需要修改

#### 9.1 列表页对 7 篇内容来说过长、重复过多

Field Notes 列表页桌面约 5,814 px。相同文章会在 featured、recent、format lanes、topic lanes 中重复出现。对目前的内容量来说，页面显得比内容本身更复杂。

建议现阶段改为：

1. 1 篇 featured；
2. 统一的 All notes 列表；
3. 顶部格式与主题作为真实过滤条件；
4. 最多保留一个 `Learning paths` 推荐区，不再同时重复 format lanes 和 topic lanes。

内容超过约 20–30 篇后，再引入独立主题落地页。

#### 9.2 分类入口像筛选器，行为却是锚点跳转

顶部 Essays / References / Playbooks 与 Topic 标签呈现为控制项，但点击只跳到下方重复版块。用户会期待列表立即筛选。

二选一：

- 实现筛选：更新 URL query，例如 `?format=essay&topic=motion`，支持组合和返回；
- 保持锚点：将标题改为 `Browse by format` / `Browse by topic`，外观改成文本目录而不是 filter pill。

#### 9.3 “会员访问”尚无实际闭环

列表页和文章详情多次说明完整内容保留给 signed-in readers / members，但站内没有登录、加入会员、申请访问、价格或权限说明。用户看到 Preview 后无法完成下一步。

建议：

- 若近期没有会员系统，先把 Preview 改为公开摘要，不使用 Member / Signed-in 语言；
- 若确实要做会员，至少增加 `Request access / Join the learning circle` 页面，说明受众、权益、审核方式和隐私；
- 不建议为早期内容站立即引入复杂账号系统，可先用邮件申请、Tally/Typeform 或轻量表单验证需求；
- 真正需要鉴权时再考虑 Astro SSR + Auth.js / Clerk / Supabase Auth，不能只做视觉锁定。

#### 9.4 早期内容量不宜强调过多计数

Hero 中同时展示 `4 open notes / 3 previews / 3 learning formats / 5 topics / 1 author`。这些数字很透明，但也会突出内容尚少。

建议保留更新时间和总文章数即可，例如 `7 notes · Updated weekly`；作者数和细分类计数在内容规模扩大后再出现。

#### 9.5 中英文策略仍需统一

Field Notes 主框架是英文，但列表中同时出现中文速查文章；首页项目又以中文为主。建议明确：

- 默认中文，英文作为方法论术语；或
- 默认英文，中文内容通过语言标签与筛选区分；或
- `/zh/` 与 `/en/` 双语路由。

当前最不理想的是每个模块自行决定语言，导致品牌口吻不稳定。

---

## 10. 无 JavaScript、可访问性与稳健性

![禁用 JavaScript 后的首页](./ux-audit-assets/desktop-09-no-js.png)

### 10.1 无 JavaScript 首页被遮罩覆盖

禁用 JavaScript 后，`data-home-intro` 仍为 `display: grid`，主页面被半透明层压到几乎不可读。Astro 本来具备优秀的静态 HTML 能力，不应该因为视觉引导失去渐进增强优势。

推荐实现方式：

1. HTML 默认不显示 Intro；
2. head 中一段极短的内联脚本同步为 `<html>` 增加 `.js`；
3. 仅 `.js .home-intro` 显示；
4. `<noscript>` 继续保证内容完全可见；
5. JS 初始化失败时设置 2 秒安全超时，自动移除遮罩。

### 10.2 键盘与辅助技术

- 禁止滚动触发自动聚焦团队画廊。
- 画廊焦点状态应说明左右键用途。
- 项目整行可点击时避免嵌套链接，可采用 stretched-link 结构或单一主链接。
- 所有仅图标按钮提供 `aria-label`。
- 导航活动状态不要把 Hero 误报为 Product。
- 中文为主页面使用 `lang="zh-CN"`；英文标题片段可用 `lang="en"`。
- 对项目封面若只装饰可保留空 alt；真实案例截图必须有描述性 alt 或 figure caption。
- 页内跳转应使用 `scroll-margin-top`，确保目标标题不会被未来的 sticky nav 覆盖。

### 10.3 Reduced motion 不只要关闭 CSS transition

当前 CSS 已有 `prefers-reduced-motion`，这是好基础。但 reduced-motion 模式还应：

- 不创建 pin spacer；
- Manifesto 不逐屏 scrub；
- 团队使用静态列表或普通横向 carousel；
- WebGL shader 保持静态帧或不初始化；
- 不进行磁性按钮和鼠标视差；
- 内容顺序与完整性不能依赖动画完成回调。

### 10.4 控制台与容错

浏览首页时稳定出现 3 条 `GSAP target null not found` 警告。虽然当前没有页面崩溃，但这通常意味着可选节点被传入 timeline，例如已经被注释掉的 project tail 仍参与动画初始化。

建议所有可选元素在传给 GSAP 前过滤；CI 或 Playwright 测试中把浏览器 console warning/error 视为失败，避免发布后累积隐性问题。

---

## 11. 动效系统建议

现有项目已经使用 GSAP + ScrollTrigger 和 OGL，不建议再叠加 Motion、Lenis 或另一套全局动画方案。当前需要的是约束，不是更多依赖。

### 推荐节奏表

| 场景 | 建议时长 / 参数 | 原则 |
| --- | ---: | --- |
| Hover、press、focus 反馈 | 120–180 ms | 立即响应，不超过 200 ms |
| 按钮磁性复位 | 160–220 ms | 位移不超过 4–6 px |
| 文本进入 | 420–700 ms | `opacity + translateY`，标题错峰 50–90 ms |
| 场景交接 | 500–900 ms | 只在边界出现 blur，不模糊静止主标题 |
| ScrollTrigger scrub | 0.4–0.9 | 跟手优先，避免 1.5–1.8 的拖尾 |
| 背景 halo | 600–900 ms | 只动 transform/opacity，静态时停 |
| Intro 总时长 | 1.2–1.8 s | 首次会话一次，可跳过 |

### 动效层级

1. **品牌级**：签名 Intro、Hero → Project 交接，只保留 1–2 个高记忆点。
2. **叙事级**：项目出现、团队进入、Manifesto 换章，统一使用同一节奏。
3. **反馈级**：按钮、链接、卡片 Hover，快速且克制。
4. **环境级**：雾、halo、WebGL 背景，只在可见且必要时运行。

不要让四个层级同时达到最大强度。当前 Intro、Hero 视差、Project scrub、Team WebGL、Manifesto halo 连续叠加，用户没有“静止休息段”。建议在项目详情和文章页保持接近静态，用内容承担节奏。

---

## 12. 排版与设计系统建议

### 12.1 建立明确的中英文字体角色

当前英文正文使用 Instrument Sans / Segoe UI，英文大标题在不同模块切换 Georgia 与 Newsreader；中文衬线依赖本地 `Noto Serif SC / Songti SC` 回退，不同操作系统结果会变化。

建议定义四类 token：

```css
--font-ui-latin: 'Instrument Sans Variable', sans-serif;
--font-display-latin: 'Newsreader Variable', serif;
--font-ui-cjk: 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
--font-display-cjk: 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', serif;
```

正文中文不要被 Georgia 抢在字体栈前面；英文数字和标签可以继续使用 Instrument Sans。

### 12.2 自托管字体

实测 Google Fonts CSS 请求在本地环境约 1.19 秒，并引入第三方可用性与隐私依赖。建议：

- 使用 `@fontsource-variable/instrument-sans`、`@fontsource-variable/newsreader`，或直接托管精选 WOFF2；
- 中文字体只保留实际需要的 400 / 500 权重；
- 用 `fonttools pyftsubset` 或 `glyphhanger` 对已知中文字符做子集化；
- 使用 `font-display: swap`，并为标题字体设置接近的 fallback metrics，降低 CLS。

### 12.3 控制字号角色数量

当前页面有大量独立的 `clamp()` 与字号值。建议收敛为：

- Display XL：Hero / 项目详情主标题；
- Display L：章节标题；
- Display M：项目名 / Manifesto 原则；
- Body L：导语；
- Body：正文；
- Meta：eyebrow、标签、日期。

同一角色在首页、项目详情、Field Notes 之间共享 token，再通过中英文 line-height 微调，而不是每个页面单独发明一套。

---

## 13. 建议新增、删除与保留

### 建议新增

1. 首屏具体价值说明。
2. 全宽联系转化场景和真实 CTA。
3. 项目案例的背景、职责、实物证据和结果。
4. 团队真实资料、滑动提示、数量进度、前后按钮。
5. Manifesto 章节进度。
6. 二级页面统一导航与返回路径。
7. Field Notes 真实筛选或明确的浏览目录。
8. 无 JS、WebGL 失败、reduced-motion 的静态 fallback。
9. 自动化可访问性、视觉回归与 console 监控。

### 建议删除或暂时隐藏

1. 空的 Hero lede。
2. 虚构团队姓名、重复头像和 `Mock` 文案。
3. 未开通的社交平台链接。
4. 错误的 FAQ / Notes 锚点。
5. Hero 首屏默认激活 Product 的状态。
6. Field Notes 重复的 format lanes + topic lanes 中至少一组。
7. 会员功能未完成前的 signed-in / member 承诺。
8. 大面积内容 blur 与长期 `will-change`。
9. 离屏持续运行的 WebGL RAF。

### 强烈建议保留

1. 暖纸张与低饱和冷暖光的主视觉。
2. 全宽、连续、不装箱的首页场景。
3. 英文编辑式大标题与中文项目名的混排方向。
4. 项目索引的全宽行式构图。
5. 团队环形画廊作为品牌记忆点。
6. 一屏一条原则的 Manifesto 叙事方式。
7. Field Note 文章详情页的阅读层级。
8. Astro 静态优先与现有 GSAP / OGL 技术基础。

---

## 14. 依赖库与工具建议

### 优先使用现有能力，无需新增依赖

| 目标 | 现有工具 | 建议 |
| --- | --- | --- |
| 首页与滚动动效 | GSAP + ScrollTrigger | 继续使用；用 `gsap.matchMedia()` 统一桌面与 reduced-motion 分支 |
| 团队空间画廊 | OGL | 继续使用；补暂停、纹理复用、静态 fallback |
| 图片优化 | Astro `Image` + Sharp | 把可优化资产移入 `src/assets`，生成 AVIF/WebP 与响应式 srcset |
| 路由多语言 | Astro i18n | 优先使用 Astro 内置能力，不急于引入第三方 i18n 框架 |
| 可见性与停帧 | IntersectionObserver / Page Visibility API | 原生 API 足够，不需要新库 |
| 性能指标 | PerformanceObserver / Web Vitals | 先用原生观测；需要上报时再引入 `web-vitals` |

### 可选新增

| 包 / 工具 | 使用场景 | 是否建议现在引入 |
| --- | --- | --- |
| `@axe-core/playwright` | CI 中自动检查基础无障碍问题 | 建议，成本低、收益高 |
| Playwright screenshot tests | 1440 桌面端视觉回归、无 JS、reduced-motion | 建议，现阶段就建立 |
| `@fontsource-variable/*` | 自托管 Instrument Sans / Newsreader | 建议评估，也可直接托管 WOFF2 |
| `fonttools` / `glyphhanger` | 中文字体子集化 | 构建工具使用，不必进入浏览器依赖 |
| Tally / Typeform / Formspree | 先验证联系表单和会员申请需求 | 可临时使用，验证后再自建 |
| Auth.js / Clerk / Supabase Auth | 真正的会员内容鉴权 | 只有会员模式确定后再引入 |

<!-- 暂缓的移动端依赖评估：`embla-carousel-vue` | 团队画廊的移动端可访问 fallback | 可选；若现有 OGL 能补齐交互则不必加 -->

### 不建议现在引入

- **Lenis / 另一套 smooth-scroll**：当前已有大量 ScrollTrigger 与 pin，叠加平滑滚动会增加锚点、键盘导航和辅助技术复杂度。
- **另一套通用动效库**：GSAP 已覆盖现有需求，混用只会让时序和清理更难统一。
- **重型 CMS**：目前内容量可继续使用 Astro Content Collections；当编辑协作和权限成为真实瓶颈时再迁移。
- **复杂账号系统**：先验证“会员内容”是否有真实需求和运营能力。

---

## 15. 推荐实施顺序

### Sprint 0：上线阻断项，0.5–1.5 天

- 修复无 JS 遮罩；
- Intro 压缩并增加 session skip；
- 删除假链接、错误 FAQ、空 lede；
- 移除团队自动 focus；
- 修正页面 lang；
- 清理 3 条 GSAP warning。

### Sprint 1：内容与转化，2–4 天

- 确定中文 / 英文主语言；
- 重写 Hero 支持文案；
- 用真实团队资料替换 Mock；
- 新增 Contact 转化段；
- 项目区决定“真实案例”或“能力系统”的命名；
- Field Notes 会员策略做出上线决定。

### Sprint 2：动效、交互与性能，3–5 天

- WebGL 离屏暂停、纹理复用、`client:visible`；
<!-- - 团队移动端提示、按钮与裁切； -->
- Manifesto 进度和段高压缩；
- 统一导航和活动状态；
- 移除内容 blur 与长期 `will-change`；
- 图片响应式输出和字体自托管。

### Sprint 3：质量保障，1–2 天

- Playwright 三视口截图回归；
- reduced-motion、无 JS、键盘检查；
- axe 自动化；
- Lighthouse / Web Vitals 基线；
- 全站链接、metadata、404 与分享图检查。

---

## 16. 建议验收指标

### 体验指标

- 主标题在常规网络环境下 2.0 秒内可读。
- Intro 总时长不超过 1.8 秒，回访不强制播放。
- 从首页任意位置到 Contact 不超过 2 次操作。
<!-- - 所有移动端触控目标至少 44 × 44 px。 -->
- 1024–1920 px 桌面宽度无页面级横向滚动。
- 无滚动触发焦点变化。
- reduced-motion 模式无 pin 锁屏、无持续 WebGL 动画。

### 质量指标

- 浏览器 console 0 error、0 warning。
- 无 JavaScript 时首页、项目链接、团队文本、Field Notes 均可访问。
- Lighthouse Accessibility ≥ 95。
- 桌面端 Lighthouse Performance 建议 ≥ 90；正式数据以生产部署为准。
- LCP ≤ 2.5 s、CLS ≤ 0.1、INP ≤ 200 ms。
- 团队画廊离开视口后 RAF 停止。
- 全站无空链接、伪社交链接和错误锚点。

### 内容指标

- 每个对外项目至少有 1 个真实 artifact 和 1 个可验证 outcome。
- 团队姓名、角色、肖像全部真实一致。
- Contact 有明确的响应方式与预计回复时间。
- Field Notes 的 Preview / Member 标签必须有真实可完成的下一步。

---

## 17. 最终建议

这个版本最值得肯定的是，它已经摆脱了“AI 公司官网 = 深色渐变 + 发光球 + SaaS 卡片”的常见模板。下一轮不要重新设计视觉母体，也不要继续堆新的实验页面；应该把精力集中到以下三件事：

1. **让第一屏更快、更具体**：1.8 秒内进入，清楚说出 ZTEAM 做什么。
2. **让项目和团队更真实**：用实际证据替代抽象能力和 Mock 内容。
3. **让长叙事有出口**：导航、进度、联系 CTA、会员路径都要形成闭环。

完成 P0 与 P1 后，这个官网会从“很有审美的概念站”明显迈进“有品牌、有证据、能转化的正式官网”。

---

## 附录：本次评审的关键代码证据

- Intro 主笔画时长：`src/data/home-intro-signature.ts:17`
- Intro 锁定滚动：`src/scripts/home-intro.js:196`
- Hero 默认激活 Product：`src/scripts/home-nav-motion.js:6`
- Hero 空 lede：`src/pages/index.astro:195`
- 团队 Mock 文案：`src/pages/index.astro:434`
- 团队组件立即加载：`src/pages/index.astro:446`
- 团队滚动触发自动聚焦：`src/libs/team-circular-gallery/gallery-app.ts:157`
- 团队持续 RAF：`src/libs/team-circular-gallery/gallery-app.ts:215`
- 首页伪社交链接：`src/pages/index.astro:533`
- 项目详情错误 FAQ 锚点：`src/pages/projects/[slug].astro:134`
- Field Notes 会员访问承诺：`src/pages/field-notes/index.astro:61`
- Field Notes 分类入口是锚点：`src/pages/field-notes/index.astro:86`
