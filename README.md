# RECA 瑞卡情报站 — 域名迁移静态跳转页

用于挂在 GitHub Pages 上，将原公开域名（如 `reca.seimu.cn`）及其历史书签统一引导至最新版 TapTap 工具页：

- 目标地址：`https://www.taptap.cn/tools/36615`
- 文件说明：
  - `index.html`：首页入口（5 秒倒计时自动跳转，支持暂停、一键复制新地址；本地 `file://` 打开自动暂停方便预览）
  - `404.html`：与 `index.html` 相同，确保旧站深层路径（如 `/ace-racer/vehicles/12050`）同样展示迁移引导页而不显示 GitHub 默认 404

## 绑定到 GitHub Pages 步骤

1. 在 GitHub 新建公开仓库（例如 `reca-redirect`），上传本目录下的 `index.html` 与 `404.html`（以及按需添加 `CNAME` 文件，内容写你要绑定的域名如 `reca.seimu.cn`）。
2. 在域名 DNS 解析后台添加一条 `CNAME` 记录：
   - 主机记录：`reca`（若是根域名 `@` 则按服务商要求配 ANAME / ALIAS 或 4 条 GitHub Pages `A` 记录）
   - 记录值：`<你的GitHub用户名>.github.io`
3. 进入仓库 **Settings → Pages**：
   - Source 选择 **Deploy from a branch**（`main` / `root`）
   - Custom domain 填入你的域名并勾选 **Enforce HTTPS**。
