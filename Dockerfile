# Dockerfile — 多阶段构建: Node 编译静态文件 → Nginx 服务
# ============================================================
# 阶段 1: 构建
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# 先复制依赖文件(利用 Docker 缓存层)
COPY package.json pnpm-lock.yaml ./

# 安装 pnpm
RUN npm install -g pnpm

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源码
COPY . .

# 构建静态输出
RUN pnpm build

# ============================================================
# 阶段 2: Nginx 服务
# ============================================================
FROM nginx:alpine

# 复制构建产物到 Nginx 默认目录
COPY --from=builder /app/out /usr/share/nginx/html

# 复制自定义 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
