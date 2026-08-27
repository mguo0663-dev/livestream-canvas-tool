# 百灵 Banner 工具部署说明

## 部署方式

这是一个 Next.js 静态导出包，不需要安装依赖或运行 Node.js 服务。将当前目录完整上传到静态托管平台，并将 `index.html` 配置为默认首页。

当前资源使用 `/_next/`、`/assets/`、`/logo.svg` 等根路径，必须满足以下任一条件：

- 部署在独立域名或子域名的根路径，例如 `https://banner.example.com/`
- 平台将上述根路径资源映射到本目录

不支持直接部署到 `https://example.com/banner-tool/` 这类子路径。子路径部署需要从原始源码配置 Next.js `basePath` 和 `assetPrefix` 后重新构建。

## OneAPI 配置

默认接口地址为：

```text
https://oneapi-comate.baidu-int.com/
```

浏览器最终请求：

```text
POST https://oneapi-comate.baidu-int.com/v1/chat/completions
POST https://oneapi-comate.baidu-int.com/v1/images/edits
```

OneAPI 必须允许实际部署域名的跨域请求：

```http
Access-Control-Allow-Origin: https://实际部署域名
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Authorization, Content-Type
Vary: Origin
```

API Key 由用户输入，并保存在当前标签页的 `sessionStorage` 中。不要将真实 API Key 写入静态文件。多人正式使用时，建议增加受公司 SSO 保护的后端代理，并将 OneAPI 凭据保存在服务端。

## 静态服务要求

建议 MIME 类型：

```text
.html  text/html; charset=utf-8
.js    application/javascript; charset=utf-8
.css   text/css; charset=utf-8
.svg   image/svg+xml
.png   image/png
.jpg   image/jpeg
.ico   image/x-icon
.ttf   font/ttf
.TTF   font/ttf
```

建议缓存策略：

```text
index.html                  no-cache
404.html                    no-cache
/_next/static/*             public, max-age=31536000, immutable
/assets/*                   public, max-age=86400
字体、SVG、PNG、JPG          public, max-age=86400
```

不要将所有静态资源的 404 响应都重写为 `index.html`。错误的 fallback 会让缺失的 JS/CSS 返回 HTML，导致页面白屏。

## 安全响应头

建议至少配置：

```http
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

当前静态包包含 Next.js 内联初始化脚本，并会动态注册字体。若平台启用 CSP，可先使用以下兼容基线，再根据平台能力改为 nonce/hash：

```http
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://oneapi-comate.baidu-int.com; form-action 'self'; upgrade-insecure-requests
```

如果页面需要嵌入公司平台 iframe，应将 `frame-ancestors` 调整为明确的平台域名。

## 上线验收

1. 使用 HTTPS 打开部署首页，确认没有 JS、CSS、字体或图片 404。
2. 等待模板预加载完成，切换多个模板检查画布显示。
3. 打开设置，填写低权限测试 API Key。
4. 上传人物和商品图片，分别验证素材识别。
5. 验证 AI 生图、取消生成、结果选择和导出图像。
6. 在浏览器网络面板确认 OneAPI 的 `OPTIONS` 和 `POST` 请求成功。
7. 关闭标签页后重新打开，确认 API Key 不会跨会话保留。
8. 检查 `*.map` 文件不能从线上访问。

