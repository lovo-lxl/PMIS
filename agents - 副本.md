# agents.md — PMIS 物业管理前端项目规则

本文件是 CodeWhale 在 **PMIS（物业管理平台管理端）** 项目内工作的项目级规则。除非用户明确覆盖，所有自动化修改、排查、测试、提交说明都应遵守这里的约定。

---

## 项目概况

- **项目类型**：Vue 3 SPA，面向物业内部人员的管理端前端。
- **代号**：PMIS（pmis-admin）
- **运行环境**：Node.js ≥ 18.x，npm ≥ 9.x
- **构建工具**：Vite 5，端口 3000
- **语言**：TypeScript 严格模式，编码 UTF-8
- **UI 组件库**：Element Plus 2.x + 中文语言包 + 全局注册图标
- **开发模式**：前端独立开发，Mock.js 模拟全部后端接口。对接真实后端仅需 `VITE_USE_MOCK=false`

### 当前进度

- **阶段一（基础框架）**：✅ 已完成 — 项目骨架、登录页、布局框架、4 角色权限体系就绪
- **阶段二（核心模块）**：待开发 — 仪表盘、系统管理、工作任务
- **阶段三~五**：待开发 — 其余业务模块 + 体验打磨 + 联调交付

> 当前 28 个业务页面均为占位状态，显示所属开发阶段提示。从阶段二开始逐个实现。

---

## 项目目录结构（实测）

```
pmis-admin/
├── .env.development              # VITE_USE_MOCK=true
├── .env.production               # VITE_USE_MOCK=false
├── .eslintrc.cjs                 # Vue 3 + TS + Prettier
├── .gitignore
├── .prettierrc
├── index.html
├── package.json
├── tsconfig.json                 # 严格模式，@/* 别名
├── tsconfig.node.json            # composite: true
├── vite.config.ts                # 别名 @，代理 /api，端口 3000
├── src/
│   ├── main.ts                   # 入口：Element Plus + 图标全局注册 + Mock + Pinia + Router + 指令
│   ├── App.vue                   # 根组件 <RouterView />
│   ├── env.d.ts                  # Vite client 类型 + .vue 模块声明
│   ├── assets/                   # logo.svg 等静态资源
│   ├── components/
│   │   └── layout/               # AppLayout / Sidebar / Navbar / Breadcrumb
│   ├── composables/              # 组合式函数（空，待填充）
│   ├── directives/
│   │   └── index.ts              # v-permission 按钮权限指令
│   ├── mock/
│   │   ├── index.ts              # Mock 入口，glob 动态加载 modules/*.ts
│   │   ├── helpers.ts            # mockSuccess / mockPageResult 工具函数
│   │   └── modules/
│   │       └── auth.ts           # 登录/Mock 用户/Mock 修改密码 + 4 角色菜单定义
│   ├── router/
│   │   └── index.ts              # publicRoutes + dynamicRoutes + beforeEach 守卫
│   ├── stores/
│   │   ├── index.ts              # setupPinia 入口 + re-export
│   │   ├── auth.ts               # token/userInfo/menus/permissions + login/logout/hasPermission
│   │   ├── app.ts                # sidebarCollapsed/globalLoading/notificationCount
│   │   └── permission.ts         # loadedRoutes 登记
│   ├── styles/
│   │   └── global.scss           # 主题变量 + 布局样式 + 工具类
│   ├── types/
│   │   └── index.ts              # 全量公共类型（ApiResponse/PageResult/UserInfo/MenuItem 等）
│   ├── utils/
│   │   └── request.ts            # Axios 实例 + 拦截器 + get/post/put/del 封装
│   └── views/                    # 按业务模块分目录（当前均为占位页）
│       ├── login/index.vue       # 登录页（功能完整）
│       ├── dashboard/index.vue
│       ├── system/
│       │   ├── permissions/index.vue
│       │   ├── staff/index.vue
│       │   └── project/index.vue
│       ├── task/{plan,assign,check}/index.vue
│       ├── service/index.vue
│       ├── collaboration/index.vue
│       ├── inventory/index.vue
│       ├── billing/index.vue
│       ├── engineering/{inspection,repairs,equipment,meter,reminder,daily}/index.vue
│       ├── customer/{owners,household,vehicles,commercial}/index.vue
│       ├── security/index.vue
│       ├── training/index.vue
│       ├── meeting/index.vue
│       └── error/{403,404}.vue
```

### 业务模块清单

| 模块 | 路径前缀 | 页面数 | 状态 |
|------|----------|--------|------|
| 登录 | `/login` | 1 | ✅ 完成 |
| 仪表盘 | `/dashboard` | 1 | 占位（阶段二） |
| 系统管理 | `/system` | 3 | 占位（阶段二） |
| 工作任务 | `/task` | 3 | 占位（阶段二） |
| 对客服务 | `/service` | 1 | 占位（阶段三） |
| 协同办公 | `/collaboration` | 1 | 占位（阶段三） |
| 库存管理 | `/inventory` | 1 | 占位（阶段三） |
| 收费管理 | `/billing` | 1 | 占位（阶段三） |
| 工程管理 | `/engineering` | 6 | 占位（阶段三） |
| 客服管理 | `/customer` | 4 | 占位（阶段三） |
| 秩序管理 | `/security` | 1 | 占位（阶段四） |
| 学习培训 | `/training` | 1 | 占位（阶段四） |
| 会议管理 | `/meeting` | 1 | 占位（阶段四） |

---

## 沟通语言

- 日常沟通与解释使用中文。技术报错、异常名、API 路径、HTTP 状态码、TypeScript 类型名、npm 包名、配置键保留英文原文。
- 代码注释使用中文。Commit 信息使用中文。文件名、目录名、组件名使用英文。
- 如遇报错，保留关键英文错误信息，方便用户复制到搜索引擎查询。

---

## 技术栈（实测）

| 类别 | 技术 | 版本 | 备注 |
|------|------|------|------|
| 框架 | Vue 3 | ^3.4.29 | `<script setup lang="ts">` + Composition API |
| 语言 | TypeScript | ^5.5.2 | strict: true |
| 构建 | Vite | ^5.3.1 | @vitejs/plugin-vue |
| 路由 | Vue Router | ^4.3.3 | createWebHistory |
| 状态管理 | Pinia | ^2.1.7 | setup 语法，手动 localStorage 持久化（不用 persist 插件） |
| UI | Element Plus | ^2.7.5 | 全量引入 + 中文语言包 |
| 图标 | @element-plus/icons-vue | ^2.3.1 | 全局注册，Sidebar 模板中 `<component :is="icon">` 动态渲染 |
| HTTP | Axios | ^1.7.2 | baseURL: /api，响应拦截器自动解包 data |
| Mock | mockjs | ^1.1.0 | 开发环境按 VITE_USE_MOCK 开关启用 |
| 图表 | ECharts | ^5.5.1 | 仪表盘等场景（已安装，待使用） |
| 日期 | dayjs | ^1.11.11 | 已安装，待使用 |
| 样式 | Sass | ^1.77.6 | 全局 SCSS 变量 + 布局样式 |
| 代码规范 | ESLint + Prettier | 8.x + 3.x | Vue 3 recommended + @typescript-eslint/recommended |

---

## 架构与数据流

### 登录认证流程

```
登录页 → POST /api/auth/login（Mock 拦截）
   → 返回 { token, userInfo, menus, permissions }
   → authStore.login() 写入 Pinia state + localStorage
   → router.push('/dashboard')
   → beforeEach 守卫检测 dynamicRoutesAdded=false
   → 按 permissions 过滤 dynamicRoutes 并 router.addRoute()
   → 重新触发导航到目标页面
```

### 路由守卫逻辑（src/router/index.ts）

1. **目标为 /login**：有 token 则跳 /dashboard，无 token 放行
2. **无 token**：跳 /login?redirect=当前路径
3. **未加载动态路由**：尝试从 localStorage 恢复用户信息 → 过滤并注册 dynamicRoutes → `{ ...to, replace: true }` 重新触发
4. **已加载动态路由 + 路由有 permission meta**：调用 `authStore.hasPermission()` 校验，不通过跳 /403

### 权限三层体系

| 层级 | 实现方式 | 说明 |
|------|---------|------|
| 菜单权限 | Mock 返回差异化 menus | 4 种角色预设不同菜单树，Sidebar 直接从 `authStore.menus` 渲染 |
| 路由权限 | beforeEach + dynamicRoutes permission 过滤 | `filterRoutesByPermission()` 按 `route.meta.permission` 过滤 |
| 按钮权限 | `v-permission` 指令 | 接收字符串或数组，无权限则 `el.style.display = 'none'` |

### Axios 响应解包约定

响应拦截器已内置解包：`code === 200` 时 `return data`（不是完整 response）。调用方直接拿到 `data` 字段的类型。例如：

```ts
// post<LoginResult>('/auth/login', data) 返回的是 LoginResult，不是 ApiResponse<LoginResult>
const result = await post<LoginResult>('/auth/login', loginData)
```

### Mock 约定

- 所有 Mock 文件放在 `src/mock/modules/`，由 `src/mock/index.ts` 通过 `import.meta.glob('./modules/*.ts', { eager: true })` 自动加载
- 响应统一格式：`{ code: 200, message: 'success', data: ... }`
- 分页接口使用 `mockPageResult(list, page, pageSize)` 工具函数
- **现阶段仅 `auth.ts` 有 Mock 实现**，其余模块 Mock 需在对应阶段开发时新增

---

## 常用命令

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

---

## 编码规范

### 通用规则

- UTF-8 编码，LF 换行，2 空格缩进，文件末尾保留一个空行
- `<script setup lang="ts">` 语法，Composition API
- 模板中组件用 PascalCase，原生 HTML 用 kebab-case
- 避免使用 `any`，不确定类型用 `unknown` + 类型收窄

### 文件命名与放置

| 类别 | 规范 | 示例 |
|------|------|------|
| 页面组件 | `src/views/<模块>/index.vue` 或 `src/views/<模块>/<子模块>/index.vue` | `views/engineering/inspection/index.vue` |
| 公共组件 | `src/components/<类别>/<Name>.vue` | `components/common/PageTable.vue` |
| 组合式函数 | `src/composables/useXxx.ts` | `useTable.ts` |
| Store | `src/stores/<name>.ts`，`useXxxStore` | `auth.ts` → `useAuthStore` |
| 类型定义 | `src/types/<name>.ts` | `task.ts`（当前集中于 index.ts） |
| 工具函数 | `src/utils/<name>.ts` | `formatDate.ts` |
| Mock 模块 | `src/mock/modules/<module>.ts` | `auth.ts` |

### 样式规范

- 优先使用 Element Plus 内置样式
- 组件级样式用 `<style scoped>`，覆盖 Element Plus 用 `:deep()` 选择器
- 全局样式变量（主题色、布局尺寸）定义在 `src/styles/global.scss`
- 不修改 `node_modules` 中 Element Plus 源码

### Vue 组件规范

- Props 声明 TypeScript 类型：`defineProps<{...}>()` 或 `withDefaults`
- Emits 声明：`defineEmits<{...}>()`
- 单文件组件不超过 300 行，复杂逻辑抽离为 composables

---

## 配置要点

### Vite（vite.config.ts）

- 路径别名：`@` → `src/`
- 开发代理：`/api` → `http://localhost:8080`（去掉 /api 前缀）
- 端口：3000

### TypeScript（tsconfig.json）

- `strict: true`，`noUnusedLocals: true`，`noUnusedParameters: true`
- `paths: { "@/*": ["src/*"] }` 配合 Vite 别名
- `tsconfig.node.json` 必须设 `composite: true`（因为主 tsconfig 有 `references`）

### 环境变量

| 变量 | 开发 | 生产 | 作用 |
|------|------|------|------|
| `VITE_USE_MOCK` | `true` | `false` | Mock.js 启用开关 |
| `VITE_APP_TITLE` | `物业管理平台` | `物业管理平台` | 应用标题 |

### 测试账号（Mock 开发环境，密码统一 `123456`）

| 账号 | 角色 | 菜单数 |
|------|------|--------|
| `admin` | 超级管理员 | 全部 13 模块 |
| `manager` | 项目负责人 | 12 模块（无权限管理） |
| `dept` | 部门主管 | 11 模块 |
| `employee` | 一线员工 | 8 模块 |

---

## 修改流程

1. **先读后改**：修改前先阅读相关 Vue 文件、类型定义和 Store，不凭印象改
2. **确认范围**：明确改动会影响哪些页面、组件和 Store；新增页面时需同步确认路由配置和 Mock 接口
3. **最小改动**：保持现有代码风格和组件分层
4. **新增文件**：确认目录位置和命名规范；新增页面需同时注册到 `src/router/index.ts` 的 `dynamicRoutes`
5. **新增 Mock**：在 `src/mock/modules/` 创建对应模块文件，使用 `mockSuccess` / `mockPageResult` 工具函数
6. **验证**：
   - `npx vue-tsc --noEmit` — 类型检查通过
   - `npm run lint` — ESLint 通过
   - `npm run dev` — 浏览器确认页面渲染和交互正常
   - Mock 验证 — 分页/筛选/状态流转按预期工作
   - 权限验证 — 切换 4 种角色确认菜单差异化
7. **最终回复**：用中文说明改了什么、验证结果、是否还有风险或遗留问题

---

## 不应做的事

- 不引入新的 UI 框架或构建工具（如 Ant Design、Webpack）
- 不在未验证编译通过时声称"已完成"
- 不把中文注释、文档或提交信息改写成英文
- 不直接修改 Element Plus 组件源码或 node_modules 内容
- 不在代码中硬编码密码、API Key、Token 或业务密钥
- Mock 数据不用真实的姓名、手机号、身份证号等个人信息
- 不创建超过 300 行的单文件组件

---

## 阶段开发衔接提示

- **阶段二**涉及仪表盘、系统管理（权限管理 / 人员管理 / 项目基本情况）、工作任务（工作计划 / 任务分派 / 工作检查）共 8 个页面，同时需新增对应的 Mock 模块文件
- **开始阶段二前**：当前 `src/types/index.ts` 的公共类型已就绪，`mock/helpers.ts` 的分页工具函数已就绪，可直接复用
- **图表开发**：ECharts 已安装，公共图表组件放在 `src/components/charts/`
- **通用表格/表单**：建议开发 `PageTable` 和 `PageForm` 组件放在 `src/components/common/`
- **API 封装**：按模块创建 `src/api/<module>.ts`，使用 `@/utils/request` 中的 `get/post/put/del` 函数
- **路由模块**：当路由增多时可拆分到 `src/router/modules/`，当前全部集中在 `index.ts`
