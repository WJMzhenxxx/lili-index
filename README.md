# 里莎织 · Menes（蔷薇小狐狸）虚拟主播主页

基于 React + TypeScript + Vite 构建的双版静态主页：

- **`dist/public`（观众公开版）**：纯只读展示 + 歌单实时检索 + 盲盒点歌 + 一键复制点歌弹幕。构建期通过 `@admin` 别名裁剪，**完全不含任何编辑界面、海报导出器或 GitHub 推送代码**，由 GitHub Actions 自动部署到 GitHub Pages。
- **`dist/private`（主播工作台版）**：打包为可双击离线打开的单文件 HTML，包含完整周表/歌单编辑器、高清周表图与歌单图导出器，并支持通过主播本人的 GitHub Fine-grained PAT **一键拉取最新配置 / 单次原子 Commit 推送更新 `data/*.json`**，自动触发 GitHub Actions 发布新版公开主页。

## 目录结构

```text
├── .github/workflows/deploy.yml  # 推送后自动构建 dist/public 并发布 GitHub Pages
├── data/
│   ├── schedule.json             # 直播周表数据
│   ├── songs.json                # 歌单数据（247 首）
│   └── gifts.json                # 航海回馈配置（展示礼物与清单档位）
├── src/
│   ├── assets/                   # 内置 WebP 人设与 Q 版素材
│   ├── components/               # 公共展示组件 & Canvas 导出器
│   └── admin/                    # 仅 private 构建包含的编辑器与 GitHub 发布器
└── old/                          # 旧版单文件 HTML（已加入 .gitignore）
```

## 本地命令

```bash
# 安装依赖
pnpm install

# 本地预览主播工作台版（可编辑）
pnpm dev

# 本地预览观众公开版（纯只读）
pnpm dev:public

# 同时构建 dist/public 和 dist/private 两版产物
pnpm build

# 单独构建公开版 / 主播版
pnpm build:public
pnpm build:private
```

## GitHub Pages 发布与主播在线编辑配置

1. 将本仓库推送到 GitHub 后，在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
2. 每次推送到 `main` / `master` 分支时，Workflow 会自动构建 `dist/public` 并发布上线。
3. 主播使用 `dist/private/index.html`（直接双击打开，或部署到个人私密地址）进行日常更新：
   - 在 GitHub 个人设置 **Developer settings → Personal access tokens → Fine-grained tokens** 创建一个新 Token。
   - **Repository access** 仅选择本主页仓库。
   - **Permissions → Repository permissions → Contents** 选择 **Read and write**。
   - 在 `private` 页面点击右上角 **「发布到 GitHub」**，填入 `owner`、`repo`、`branch` 和 Token（仅保存在主播本机浏览器的 `localStorage`，不会写入代码）。
   - 编辑前可点 **「从 GitHub 拉取最新」** 同步最新线上数据；编辑完成后点 **「一键推送并触发发布」**，约 30~45 秒后公开主页自动更新。
