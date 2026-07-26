<<<<<<< HEAD
# PMIS
物业管理系统-for AI
=======
# PMIS 物业管理平台（管理端）

基于 Vue 3 + TypeScript + Element Plus 构建的物业管理后台单页应用（SPA），面向物业内部管理层、部门主管和一线员工，覆盖物业管理全业务流程。

## 项目概况

| 项目 | 说明 |
|------|------|
| 开发模式 | 前端独立开发，Mock.js 模拟全部后端接口 |
| 运行环境 | Node.js ≥ 18.x，npm ≥ 9.x |
| 构建工具 | Vite 5，端口 3000 |
| 编码 | TypeScript 严格模式，UTF-8 |
| 开发周期 | 5 阶段，约 12 周（单人全职） |

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| 语言 | TypeScript 严格模式 |
| 构建 | Vite 5 |
| 路由 | Vue Router 4 (createWebHistory) |
| 状态管理 | Pinia（手动 localStorage 持久化） |
| UI | Element Plus 2.x + 中文语言包 + 全局注册图标 |
| HTTP | Axios（baseURL: `/api`，响应自动解包 data） |
| Mock | Mock.js（`VITE_USE_MOCK` 开关控制） |
| 图表 | ECharts 5 |
| 日期 | dayjs |
| 代码规范 | ESLint + Prettier |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（Mock 模式，端口 3000）
npm run dev

# TypeScript 类型检查
npx vue-tsc --noEmit

# ESLint 检查 + 自动修复
npm run lint

# Prettier 格式化
npm run format

# 生产构建（含类型检查）
npm run build

# 预览生产构建
npm run preview
```

## 环境变量

| 变量 | 开发 | 生产 | 说明 |
|------|------|------|------|
| `VITE_USE_MOCK` | `true` | `false` | Mock.js 启用开关 |
| `VITE_APP_TITLE` | 物业管理平台 | 物业管理平台 | 应用标题 |

对接真实后端时，设置 `VITE_USE_MOCK=false` 并确保后端服务运行在 `http://localhost:8080`（Vite 代理已配置 `/api` → `http://localhost:8080`）。

## 目录结构

```
pmis-admin/
├── src/
│   ├── api/                  # API 接口封装（按模块拆分）
│   ├── assets/               # 静态资源
│   ├── components/           # 公共组件
│   │   ├── layout/           # AppLayout/Sidebar/Navbar/Breadcrumb
│   │   └── common/           # PageTable/StatCard 等通用组件
│   ├── composables/          # 组合式函数
│   ├── directives/           # v-permission 按钮权限指令
│   ├── mock/                 # Mock 数据（开发环境）
│   │   ├── index.ts          # 入口，自动加载 modules/*
│   │   ├── helpers.ts        # mockSuccess/mockPageResult 工具
│   │   └── modules/          # 按模块拆分的 Mock 接口
│   ├── router/               # 路由配置 + 全局守卫
│   ├── stores/               # Pinia Store（auth/app/permission）
│   ├── styles/               # 全局 SCSS 变量 + 布局样式
│   ├── types/                # TypeScript 类型定义
│   ├── utils/                # Axios 实例 + 工具函数
│   └── views/                # 页面视图（按模块分目录）
├── .env.development          # VITE_USE_MOCK=true
├── .env.production           # VITE_USE_MOCK=false
├── vite.config.ts            # 别名 @，代理 /api，端口 3000
└── tsconfig.json             # 严格模式
```

## 业务模块（共 13 模块）

| 模块 | 路由 | 页面数 | 状态 |
|------|------|:------:|:----:|
| 登录 | `/login` | 1 | ✅ |
| 仪表盘 | `/dashboard` | 1 | ✅ |
| 系统管理 | `/system/permissions`, `/system/staff`, `/system/project` | 3 | ✅ |
| 工作任务 | `/task/plan`, `/task/assign`, `/task/check` | 3 | ✅ |
| 对客服务 | `/service` | 1 | ✅ |
| 协同办公 | `/collaboration` | 1 | ✅ |
| 库存管理 | `/inventory` | 1 | ✅ |
| 收费管理 | `/billing` | 1 | ✅ |
| 工程管理 | `/engineering/inspection`, `/engineering/repairs`, `/engineering/equipment`, `/engineering/meter`, `/engineering/reminder`, `/engineering/daily` | 6 | ✅ |
| 客服管理 | `/customer/owners`, `/customer/household`, `/customer/vehicles`, `/customer/commercial` | 4 | ✅ |
| 秩序管理 | `/security/patrol`, `/security/equipment`, `/security/daily` | 3 | ✅ |
| 学习培训 | `/training` | 1 | ✅ |
| 会议管理 | `/meeting` | 1 | ✅ |

## 权限体系

四级角色，菜单和路由按角色动态过滤：

| 角色 | 账号 | 菜单数 | 说明 |
|------|------|:------:|------|
| 超级管理员 | `admin` | 13 模块 | 全部权限 |
| 项目负责人 | `manager` | 12 模块 | 无权限管理 |
| 部门主管 | `dept` | 11 模块 | 部分业务模块受限 |
| 一线员工 | `employee` | 8 模块 | 个人任务 + 工作记录 |

> 密码统一：`123456`

- **菜单权限**：按角色返回不同菜单树
- **路由权限**：路由守卫按 `meta.permission` 过滤
- **按钮权限**：`v-permission` 指令控制操作按钮显隐

<<<<<<< HEAD
详见 [API_DOCS.md](./API_DOCS.md)。
>>>>>>> 4bc904b (阶段四 & 五：完成秩序管理/学习培训/会议管理/体验打磨/联调交付)
=======
## 架构要点

### 登录认证流程

登录 → `POST /api/auth/login` → 返回 `{ token, userInfo, menus, permissions }` → Pinia state + localStorage 持久化 → 动态路由过滤 → 跳转仪表盘

### Axios 响应解包

响应拦截器内置解包：`code === 200` 时直接返回 `data` 字段。调用方拿到的是类型化的响应数据，而非完整 `ApiResponse` 包裹。

### Mock 约定

- 所有 Mock 文件在 `src/mock/modules/`，入口自动加载
- 统一响应格式：`{ code: 200, message: 'success', data: ... }`
- 分页接口使用 `mockPageResult(list, page, pageSize)` 工具函数
- 每个模块覆盖列表查询（GET）、详情（GET）、新增（POST）、编辑（PUT）、删除（DELETE）

## 开发阶段

| 阶段 | 内容 | 工期 |
|:----:|------|:----:|
| 一 | 基础框架搭建（项目脚手架、登录页、布局框架、权限体系） | 第 1~2 周 |
| 二 | 核心模块（仪表盘、系统管理、工作任务） | 第 3~6 周 |
| 三 | 业务模块（对客服务、协同办公、库存、收费、工程、客服） | 第 7~9 周 |
| 四 | 辅助模块（秩序管理、学习培训、会议管理、体验打磨） | 第 10~11 周 |
| 五 | 联调优化与交付 | 第 12 周 |

## 相关文档

- [API 接口文档](./API_DOCS.md) — 全部 Mock 接口清单
>>>>>>> 09b3bb8 (完善 README.md：补充架构说明、开发阶段、权限体系等详细内容)
