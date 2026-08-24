# 首页首屏光学对齐检查点 V1

创建日期：2026-07-31

## 变更范围

- `src/styles/home.css` 中的 `.hero` 容器布局。
- 不改变 V1 已确认的标题文案、字体、字号、断行、颜色或动效。

## V1 对齐状态

```css
.hero {
  position: relative;
  min-height: calc(100svh - 82px);
  padding: 82px 32px 132px;
  isolation: isolate;
}
```

在 `465 × 912` 的默认窄视口实测中：

- `.hero` 中心：`503px`
- `.hero-copy-shell` 中心：`331px`
- 文案组相对首屏中心上偏：`172px`

## 回退方式

若 V2 下移后的视觉重心不合适，只需移除 `.hero` 上的 `display: grid` 与 `place-items: center` 两条声明，即可精确回到此 V1 对齐状态；不影响任何已有字体排版或其他工作区变更。
