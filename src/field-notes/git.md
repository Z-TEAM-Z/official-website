---
title: 'Git 常见提交与分支合并速查'
pubDate: 2026-07-12
description: '一篇从语雀导入的 Git 速查笔记，整理本地 push 失败、dev 合并到 master、master 回合到 dev，以及远程仓库域名变更后的处理方式。'
author: 'ZTEAM'
access: 'public'
format: 'reference'
topic: 'deployment'
level: 'starter'
project: 'general'
layout: 'process-note'
heroStyle: 'title-only'
toc: true
summary: '这篇笔记适合在 Git 提交或分支合并卡住时快速回看：先确认远程地址，再同步目标分支，最后处理 merge 状态并推送。'
takeaways:
  - 'push 失败时，先检查远程地址协议、仓库域名和凭据。'
  - 'dev 合并到 master 前，先把 master 的最新代码回合到 dev。'
  - '遇到 MERGING 状态时，先解决冲突、提交，再继续后续合并流程。'
learningPath:
  - '先排查 push 失败和远程地址配置。'
  - '再按顺序完成 master 与 dev 的双向同步。'
  - '最后处理仓库域名变更后的 remote url。'
prerequisites:
  - '了解 Git 分支、远程仓库和基本提交命令。'
  - '能在项目目录中执行 git status、git pull、git merge、git push。'
outcomes:
  - '能把 SSH 形式的远程地址改成 HTTP/HTTPS 形式。'
  - '能按安全顺序把 dev 分支合并到 master。'
  - '能在仓库域名变化后更新 origin 地址。'
resultPreview:
  title: '一份 Git 提交排查清单'
  description: '读完后，可以把这篇作为操作清单：push 失败先看 remote，合并前先同步目标分支，出现冲突就先解决再继续。'
  items:
    - '远程地址检查'
    - 'dev 与 master 合并流程'
    - 'MERGING 状态处理'
    - '仓库域名变更处理'
source:
  provider: 'yuque'
  docPath: 'Git.md'
  importedAt: 2026-07-12
tags: ['Git', '部署', '工作流', '语雀导入']
---

## 本地代码 push 失败

当本地代码 `push` 失败，或者终端提示需要输入密码、但密码正确仍然无法提交时，可以先检查项目 `.git/config` 中的远程仓库配置。

如果原地址使用的是 SSH 形式，可以尝试改成 HTTP/HTTPS 形式。同时注意把 SSH 地址中的冒号也改成路径斜杠，因为 SSH 地址通常会写成类似 `git@host:group/repo.git` 的结构。

![Git 远程地址配置示意](../assets/field-notes/git/remote-image-1.png)

## 将本地 dev 分支合并到远程 master 分支

先进入 `master`，拉取远程最新代码：

```bash
git checkout master
git pull origin master
```

再切回 `dev`，把最新的 `master` 合并进来：

```bash
git checkout dev
git merge master
```

如果 `dev` 有还没有提交到远程的代码，先推送到远程仓库：

```bash
git push -u origin dev
```

如果这一步进入了 `dev|MERGING` 状态，说明存在冲突，需要先手动处理冲突文件，然后按顺序执行：

```bash
git add .
git commit
git push
```

确认 `dev` 已经同步后，再切回 `master`，把 `dev` 合并到 `master` 并推送：

```bash
git checkout master
git merge dev
git status
git push origin master
```

参考文章：[dev 分支合并到 master 分支](https://blog.csdn.net/weixin_45586038/article/details/124199125)。

## Git 将 master 合并到 dev 分支并提交

下面这组截图来自原语雀笔记，用于辅助理解分支合并和提交过程。导入时已将可访问的语雀 CDN 图片下载到站内资源，避免依赖远程图片地址。

![master 合并到 dev 的操作截图一](../assets/field-notes/git/remote-image-2.png)

原文中这里还有一张本地附件 `image34.png`，但当前导入目录没有提供该图片文件，所以没有在公开页面中保留破图占位。

![master 合并到 dev 的操作截图二](../assets/field-notes/git/remote-image-4.png)

![master 合并到 dev 的操作截图三](../assets/field-notes/git/remote-image-5.png)

原文中这里还有一张本地附件 `image35.png`，同样因为附件缺失而被转为文字说明。

## 当远程仓库的域名发生变化时

如果远程仓库域名发生变化，`git push` 时可能会出现类似下面的错误：

```text
fatal: http://gitlab.51zhiheng.com/simpleinfo/jianxunplan-ui.git/info/refs not valid: is this a git repository?
```

这时可以用 `git remote set-url` 更新远程仓库地址：

```bash
git remote set-url origin http://gitlab.jianxunstudio.com/simpleinfo/jianxunplan-ui
```

其中 `origin` 是远程仓库名称。如果不确定当前远程仓库叫什么，可以在项目目录中执行：

```bash
git remote -v
```

更新地址后，GitLab 页面可能会要求重新输入账号和密码。完成登录后，回到控制台再次执行 `git push` 即可。

原文最后还有一张本地附件 `image1.png`，当前导入目录缺少该文件，因此没有输出为图片。
