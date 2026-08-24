# 首页首屏中文排版检查点 V0

创建日期：2026-07-31

## 变更范围

- `src/pages/index.astro`：仅首屏的 `h1` 标题行与无障碍名称。
- `src/styles/home.css`：仅首屏标题、眉题、导语的字体与断行规则，以及临时字体 CDN 声明。
- `src/scripts/home-motion.js`：仅首屏标题揭示动画的目标元素筛选。

## V0 标题结构

```astro
<h1 data-reveal>
  <span>将 AI 能力</span>
  <span>转化为人们真正</span>
  <span>用得上的产品。</span>
</h1>
```

## V0 基础样式

```css
h1 {
  margin: 0;
  max-width: 1040px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: clamp(5.7rem, 8vw, 7.25rem);
  font-weight: 700;
  line-height: 0.96;
  letter-spacing: 0;
  text-wrap: balance;
}

.eyebrow {
  margin: 34px 0 24px;
  font-size: 0.84rem;
  line-height: 1.3;
  color: rgba(78, 74, 66, 0.88);
}

.lede {
  max-width: 660px;
  margin: 38px 0 0;
  font-size: clamp(1.08rem, 1.45vw, 1.3rem);
  line-height: 1.48;
  color: rgba(20, 20, 21, 0.9);
  text-wrap: pretty;
}
```

## V0 动画目标

```js
gsap.from('.hero-copy h1 span', {
```

## 回退方式

若确认 V1 效果不合适，恢复以上三个源文件中本次变更的范围即可；不应使用全仓库 `git checkout` 或 `git reset`，因为当前工作区包含其他待保留的修改。
