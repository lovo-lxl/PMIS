<<<<<<< HEAD
# PMIS
物业管理系统-for AI
=======
# PMIS 物业管理平台（管理端）

基于 Vue 3 + TypeScript + Element Plus 构建的物业管理后台 SPA。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| 语言 | TypeScript 严格模式 |
| 构建 | Vite 5 |
| 路由 | Vue Router 4 (createWebHistory) |
| 状态管理 | Pinia |
| UI | Element Plus 2.x + 中文语言包 + 全局注册图标 |
| HTTP | Axios（baseURL: `/api`，响应自动解包） |
| Mock | Mock.js（开发环境，`VITE_USE_MOCK` 开关） |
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

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_USE_MOCK` | `true` | 是否启用 Mock.js 拦截 Axios |
| `VITE_APP_TITLE` | 物业管理平台 | 应用标题 |

对接真实后端时，设置 `VITE_USE_MOCK=false` 并确保后端服务运行在 `http://localhost:8080`。

## 目录结构

```
pmis-admin/
├── src/
│   ├── api/                  # API 接口封装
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
├── .env.development
├── .env.production
├── vite.config.ts
└── tsconfig.json
```

## 业务模块

| 模块 | 路由前缀 | 状态 |
|------|----------|:----:|
| 登录 | `/login` | ✅ |
| 仪表盘 | `/dashboard` | ✅ |
| 系统管理 | `/system/permissions`, `/system/staff`, `/system/project` | ✅ |
| 工作任务 | `/task/plan`, `/task/assign`, `/task/check` | ✅ |
| 对客服务 | `/service` | ✅ |
| 协同办公 | `/collaboration` | ✅ |
| 库存管理 | `/inventory` | ✅ |
| 收费管理 | `/billing` | ✅ |
| 工程管理 | `/engineering/inspection`, `/engineering/repairs`, `/engineering/equipment`, `/engineering/meter`, `/engineering/reminder`, `/engineering/daily` | ✅ |
| 客服管理 | `/customer/owners`, `/customer/household`, `/customer/vehicles`, `/customer/commercial` | ✅ |
| 秩序管理 | `/security/patrol`, `/security/equipment`, `/security/daily` | ✅ |
| 学习培训 | `/training` | ✅ |
| 会议管理 | `/meeting` | ✅ |

## 权限体系

| 角色 | 说明 |
|------|------|
| `admin`（超级管理员） | 全部 13 模块 |
| `manager`（项目负责人） | 12 模块（无权限管理） |
| `dept`（部门主管） | 11 模块 |
| `employee`（一线员工） | 8 模块 |

**测试账号**（密码统一 `123456`）

| 账号 | 角色 |
|------|------|
| `admin` | 超级管理员 |
| `manager` | 项目负责人 |
| `dept` | 部门主管 |
| `employee` | 一线员工 |

## Mock 接口清单

详见 [API_DOCS.md](./API_DOCS.md)。
>>>>>>> 4bc904b (阶段四 & 五：完成秩序管理/学习培训/会议管理/体验打磨/联调交付)
