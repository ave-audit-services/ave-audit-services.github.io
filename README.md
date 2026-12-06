# Ave.ai 审计服务网站

纯静态网站，没有构建步骤。推送到 `main` 分支后由 GitHub Pages 发布到 <https://audit-services.ave.ai>。

## 目录

```
index.html             页面
404.html               地址不存在时显示
data/audits.js         审计对象数据（平时只需要改这个文件）
assets/js/i18n.js      界面文案，中英文各一份
assets/js/app.js       渲染列表、切换语言、核验文件
assets/js/boot.js      页面显示前确定语言
assets/css/site.css    样式
assets/fonts/          Geist 字体（OFL 许可，自托管）
assets/img/            Ave.ai logo、分享卡片
fistgen/               FIST GEN 的报告 PDF、项目图标、短地址页
tools/check.mjs        发布前的自检脚本
```

## 本地预览

```
python3 -m http.server 8000
```

然后打开 <http://localhost:8000>。直接双击 `index.html` 也能看，只是控制台会多一条字体预加载的提示，不影响显示。

## 语言

- 默认跟随浏览器语言：浏览器语言列表里先出现中文就显示中文，先出现英文就显示英文，其他语言显示英文。
- 访客手动切换后，选择记在浏览器本地，下次访问沿用。
- 地址后加 `?lang=zh` 或 `?lang=en` 可以指定语言，适合发给别人。

## 新增审计对象

1. 新建文件夹 `<id>/`（小写字母、数字、连字符），放入中英文报告 PDF，项目图标可选。
2. 在 `data/audits.js` 的 `audits` 数组最前面加一条记录，照 `fistgen` 那条改。
3. 运行 `node tools/check.mjs`，把它给出的 `sha256` 和 `bytes` 填进去，直到全部通过。
4. 在 `index.html` 的 `register-static` 列表里加一行。访客关闭 JavaScript 时看到的是这个简易列表。
5. 把 `fistgen/index.html` 复制到新文件夹，改掉里面的 `fistgen` 和项目名。这样 `/<id>/` 就能直接打开该项目。
6. 更新 `data/audits.js` 里的 `updated` 日期，提交并推送。

每个项目的固定地址是 `https://audit-services.ave.ai/#<id>`，也可以用 `https://audit-services.ave.ai/<id>/`。

## 更新已有报告

替换 PDF 后文件哈希会变，必须同步更新 `data/audits.js` 里的 `sha256`、`bytes` 和 `pages`。否则“核验报告”会把官方文件判为不一致。`node tools/check.mjs` 会给出正确的值。

发现项状态有变化（例如修复已复核）时，改对应 finding 的 `status`，可选值写在 `data/audits.js` 的注释里。

## 联系方式

`data/audits.js` 里的 `contact` 留空时，“申请审计”栏目不显示。填入邮箱或 Telegram 链接后会自动出现。

## 安全相关

- 页面带内容安全策略（CSP）：只加载本站文件，禁止内联脚本和内联样式。所以不要在 HTML 里写 `<script>…</script>` 代码块或 `style="…"`；要接入统计等第三方脚本，需要先改 `index.html` 顶部的 CSP。
- 页面不加载任何第三方资源，字体、脚本都在本仓库里。
- “核验报告”在访客浏览器里用 Web Crypto 计算 SHA-256，文件不会上传。
- 域名写在三处：`CNAME`、`data/audits.js` 的 `domain`、`index.html` 头部的 canonical 和 og 链接。换域名时三处一起改。
