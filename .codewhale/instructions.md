# PMIS 物业管理前端项目规则

本文件是 CodeWhale 在 PMIS（物业管理平台管理端）项目内工作的项目级规则。所有自动化修改、排查、提交都必须遵守。

---

## 项目概况

- Vue 3 SPA 管理端，面向物业内部人员。
- Node.js ≥ 18，Vite 5，TypeScript 严格模式，UTF-8。
- Element Plus + ECharts + Mock.js 开发环境模拟全部后端接口。
- 13 个业务模块、约 29 个页面。开发计划见 `开发计划.md`，需求见 `需求书.md`。

### 目录结构

```
src/
├── api/          # Axios 接口封装，按模块拆分
├── components/   # 公共组件（layout/ common/ charts/）
├── composables/  # 组合式函数（useXxx）
├── directives/   # 自定义指令（v-permission）
├── mock/         # Mock.js 模拟数据，按模块拆分
│   ├── index.ts  # 入口，VITE_USE_MOCK 开关
│   └── modules/
├── router/       # Vue Router，按模块拆分路由表
├── stores/       # Pinia（auth / app / permission）
├── types/        # TypeScript 公共类型
├── utils/        # 纯函数工具
└── views/        # 页面视图，按业务模块分目录
```

---

## 强制规则

### 语言
- 所有沟通使用中文。技术术语（API 路径、错误消息、npm 包名、TypeScript 类型名）保留英文原文。
- 代码注释使用中文。Commit 信息使用中文。
- 遇到错误时保留关键英文错误信息，不要只翻译。

### 代码风格
- UTF-8，LF 换行，2 空格缩进，文件末尾一个空行。
- Vue 组件使用 `<script setup lang="ts">` 语法。
- Props 必须声明 TypeScript 类型（`defineProps<{...}>()`）。
- 组件名 PascalCase（`PageTable.vue`），路由路径 kebab-case（`/engineering/inspection`）。
- 样式使用 `<style scoped>`，覆盖 Element Plus 用 `:deep()`。

### TypeScript
- 公共类型放 `src/types/`。分页用 `PageResult<T>`，API 响应用 `ApiResponse<T>`。
- 禁止 `any`，不确定时用 `unknown` 并做类型收窄。

### 组件开发
- 列表页封装为 `PageTable`（搜索+表格+分页），表单页封装为 `PageForm`（布局+校验+提交）。
- 图表基于 ECharts 封装，通过 props 传入 option。
- 单个 `.vue` 文件不超过 300 行——超出则拆分子组件或抽离 composables。

### Store（Pinia）
- 使用 Composition API 风格，命名 `useXxxStore`。
- 跨组件共享状态放 Store，页面私有状态放组件内 `ref`/`reactive`。
- Store 不在 Pinia 中操作 DOM。

### 路由
- 守卫负责：登录校验 → 权限校验 → 动态路由注册。
- 路由 meta 必填字段：`title`。可选：`icon`、`permission`、`hidden`、`keepAlive`。

### API 与 Mock
- Axios 实例 `baseURL: '/api'`。拦截器注入 token、统一错误处理。
- Mock 响应格式：`{ code: 200, message: 'success', data: {...} }`。
- 列表接口必须支持 `page`、`pageSize` 参数，返回 `total`。
- Mock 数据量 10~20 条/页，使用 Mock.js 模板语法生成随机数据。

### Git 提交
- 格式：`<type>(<scope>): <简短描述>`，然后换行列出改动点。
- type：feat / fix / refactor / style / docs / chore / perf。
- scope：模块名或页面路径（如 `engineering/inspection`、`dashboard`）。

---

## 修改与验证流程（每次修改必须执行）

1. **先读后改**——修改前读取相关 Vue 文件、类型定义和 API 封装。
2. **确认范围**——明确影响哪些页面、组件、Store、路由和 Mock。
3. **最小改动**——保持现有代码风格和分层。
4. **新增文件**——确认目录位置和命名规范。
5. **验证**（逐项检查）：
   - `npx vue-tsc --noEmit` 类型检查通过。
   - `npm run lint` ESLint 通过。
   - `npm run dev` 启动，浏览器确认页面正常。
   - Mock 接口返回数据格式正确，分页/筛选/状态流转工作正常。
   - 切换角色验证菜单和按钮权限正确。
6. **回复**——用中文说明：改了什么、验证结果、是否还有风险。

---

## 安全红线（禁止）

- 硬编码密码、API Key、Token 或真实业务密钥。
- 提交含真实凭据的 `.env.local`、`.env.production`。
- Mock 数据中使用真实姓名、手机号、身份证号、车牌号。
- 真实业务数据写入测试代码或示例。
- token 在 localStorage 明文长期存储。

---

## 不应做的事（禁止）

- 引入新 UI 框架或构建工具（Ant Design、Webpack 等）除非用户明确要求。
- 改动顶层目录结构或组件分层约定。
- 未验证编译通过就说"已完成"。
- 覆盖用户已有改动或格式化无关文件。
- 中文注释/文档/提交信息改写成英文。
- 修改 Element Plus 源码或 `node_modules`。
- 做后端接口开发、数据库设计、移动端 APP 等本项目范围外的任务——提醒用户在正确的项目中处理。

---

## 常用命令速查

```bash
npm install          # 安装依赖
npm run dev          # 启动 Mock 模式开发服务器
npm run build        # 生产构建
npx vue-tsc --noEmit # TypeScript 类型检查
npm run lint         # ESLint 检查
npm run format       # Prettier 格式化
```
