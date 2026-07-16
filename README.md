# Luka Blog - 个人博客

一个充满科技感的个人博客/简历主页，采用赛博朋克风格的霓虹光效设计。

## 🎨 特性

- **粒子动画背景** - 动态的粒子系统，营造科技感空间
- **霓虹渐变色彩** - 赛博朋克风格的配色方案
- **玻璃拟态设计** - 现代感的毛玻璃效果
- **流畅动画** - 打字机效果、滚动渐显、微交互
- **响应式布局** - 完美适配各种设备
- **全屏滚动** - CSS scroll-snap 原生全屏滚动体验
- **Docker 一键部署** - 支持 macOS / Linux 跨平台部署

## 🚀 快速开始

### 本地开发

```bash
pnpm install
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

### Docker 一键部署(macOS / Linux)

```bash
# 体检环境
./bootstrap-docker.sh --check

# 一键部署(体检 → build → 启动)
./bootstrap-docker.sh

# 部署后查看日志
./bootstrap-docker.sh --logs

# 停止服务
./bootstrap-docker.sh down
```

部署后访问: [http://localhost:8082](http://localhost:8082)

> 首次 build 约 3-5 分钟(拉取 node:20-alpine + nginx:alpine 镜像 + pnpm install + build)。
> 国内用户如遇 Docker Hub 拉取失败，请配置镜像加速器(脚本会提示具体配置方法)。

## 📁 项目结构

```
├── src/
│   ├── app/
│   │   ├── globals.css       # 全局样式
│   │   ├── layout.tsx        # 根布局
│   │   └── page.tsx          # 主页(四屏: Hero/关于/作品/联系)
│   └── components/
│       ├── ParticleCanvas.tsx  # Canvas 粒子背景
│       └── ScrollProgress.tsx  # 滚动进度条
├── public/
│   └── wechat-qrcode.jpg     # 微信公众号二维码
├── Dockerfile                # 多阶段构建(Node → Nginx)
├── docker-compose.yml        # Docker Compose 配置(端口 8082)
├── nginx.conf                # Nginx 服务配置
├── bootstrap-docker.sh       # 一键部署脚本
├── tailwind.config.ts        # Tailwind 主题配置
└── next.config.js            # Next.js 配置(静态导出)
```

## 🎯 页面模块

| 屏 | 内容 |
|---|---|
| 01 | Hero 首屏 - 打字机标题 + CTA按钮 |
| 02 | 关于我 - 4张玻璃卡片(我是谁/技术栈/兴趣/理念) |
| 03 | 作品与工具 - AI 短视频脚本平台 |
| 04 | 联系方式 - GitHub / X / 微信公众号(悬浮二维码) |

## 🛠️ 技术栈

- **框架**: Next.js 14 (App Router, 静态导出)
- **样式**: Tailwind CSS
- **动画**: CSS Animations
- **图标**: Lucide React
- **语言**: TypeScript
- **部署**: Docker + Nginx

## 📝 自定义

### 修改个人信息

编辑 `src/app/page.tsx` 中的以下内容：

- 昵称和介绍文字
- 技术栈列表
- 项目信息
- 社交媒体链接

### 修改配色

编辑 `tailwind.config.ts` 中的 `theme.extend.colors` 部分。

### 修改粒子效果

编辑 `src/components/ParticleCanvas.tsx` 中的粒子配置参数。

## 🙏 致谢

- 参考自 [stormzhang.ai](https://stormzhang.ai/) 的设计灵感
- 使用 [Tailwind CSS](https://tailwindcss.com/) 构建样式
- 图标来自 [Lucide Icons](https://lucide.dev/)

## 📄 许可证

MIT License - 欢迎自由使用和修改！
