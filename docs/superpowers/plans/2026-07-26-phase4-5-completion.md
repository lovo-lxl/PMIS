# 阶段四 & 五 完整交付实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成 PMIS 项目所有剩余工作（秩序管理、学习培训、会议管理、体验打磨、联调交付），交付最终产品

**Architecture:** 遵循现有模块模式：子页面使用扁平路由 `/security/patrol` 等，菜单在 `auth.ts` 中配置为带 children 的父菜单，Mock 按模块拆分在 `mock/modules/` 中

**Tech Stack:** Vue 3 + TypeScript + Element Plus + ECharts + Mock.js + Pinia

## 全局约束

- 所有新页面使用 `<script setup lang="ts">` + Composition API
- 页面文件放 `src/views/<模块>/<子模块>/index.vue`
- Mock 文件放 `src/mock/modules/<模块>.ts`
- Utils API 使用 `@/utils/request` 中的 `get/post/put/del`
- UI 风格与现有 `engineering/inspection` 等页面保持一致
- 不需要新增第三方依赖
- 单文件组件不超过 300 行

---

### Task 1: 更新路由配置 & 菜单 & Security 目录

**Files:**
- Modify: `src/router/index.ts` — 将 `/security` 单路由替换为三个子路由
- Modify: `src/mock/modules/auth.ts` — 为所有 4 角色更新秩序管理菜单为带 children 的父菜单

**接口说明:**
- 删除旧的 `{ path: '/security', ... }` 路由
- 新增三个路由分别对应巡逻记录、消控设备档案、秩序日报
- 新增 /security 路由作为空布局（可选，或者直接用菜单层级表示）
- auth.ts 中 super_admin/project_manager/dept_manager/employee 四个角色的秩序管理菜单从单一路径改为带 children 的结构

- [ ] **Step 1.1: 修改 router/index.ts**

将：
```ts
  {
    path: '/security',
    name: 'Security',
    component: () => import('@/views/security/index.vue'),
    meta: { title: '秩序管理' },
  },
```
替换为：
```ts
  {
    path: '/security/patrol',
    name: 'SecurityPatrol',
    component: () => import('@/views/security/patrol/index.vue'),
    meta: { title: '巡逻记录' },
  },
  {
    path: '/security/equipment',
    name: 'SecurityEquipment',
    component: () => import('@/views/security/equipment/index.vue'),
    meta: { title: '消控设备档案' },
  },
  {
    path: '/security/daily',
    name: 'SecurityDaily',
    component: () => import('@/views/security/daily/index.vue'),
    meta: { title: '秩序日报' },
  },
```

- [ ] **Step 1.2: 修改 auth.ts 菜单**

将所有 4 个角色中的秩序管理菜单从：
```ts
{ path: '/security', title: '秩序管理', icon: 'Monitor' },
```
替换为：
```ts
{
  path: '/security',
  title: '秩序管理',
  icon: 'Monitor',
  children: [
    { path: '/security/patrol', title: '巡逻记录' },
    { path: '/security/equipment', title: '消控设备档案' },
    { path: '/security/daily', title: '秩序日报' },
  ],
},
```

- [ ] **Step 1.3: 创建视图目录结构**

```bash
New-Item -ItemType Directory -Path src/views/security/patrol -Force
New-Item -ItemType Directory -Path src/views/security/equipment -Force
New-Item -ItemType Directory -Path src/views/security/daily -Force
```

---

### Task 2: 巡逻记录页面 + Mock

**Files:**
- Create: `src/views/security/patrol/index.vue`
- Modify: `src/mock/modules/auth.ts` (already done in Task 1)
- Create: `src/mock/modules/security.ts`

**功能要求:**
- 列表展示巡逻打点记录（巡逻编号、区域、巡逻人、时间、状态、备注）
- 状态：待巡逻/已巡逻/异常
- 筛选：按区域、状态、日期范围
- 新增巡逻记录（表单：区域、巡逻人、时间、内容、备注）
- 问题上报：可对异常记录填报问题描述
- 详情弹窗查看完整记录

- [ ] **Step 2.1: 创建 security.ts Mock 模块**

```ts
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const patrolList = Mock.mock({
  'list|40': [{
    'id|+1': 1,
    patrolNo: () => `XR${Mock.Random.date('yyyyMMdd')}${String(Mock.Random.integer(1, 99)).padStart(3, '0')}`,
    area: () => Mock.Random.pick(['A栋', 'B栋', 'C栋', '设备层', '地下室', '园区']),
    patrolPerson: () => Mock.Random.pick(['张三', '李四', '王五', '赵六', '钱七']),
    patrolDate: () => Mock.Random.date('2026-06-01', '2026-07-26'),
    'status|0-2': 0,
    content: () => Mock.Random.csentence(10, 30),
    remark: () => Mock.Random.csentence(5, 15),
    createTime: () => Mock.Random.datetime(),
  }],
}).list

Mock.mock('/api/security/patrols', 'get', (options: { body: string }) => {
  const { page = 1, pageSize = 10, area = '', status = '', startDate = '', endDate = '' } = JSON.parse(options.body)
  let filtered = [...patrolList]
  if (area) filtered = filtered.filter((i: Record<string, unknown>) => i.area === area)
  if (status !== '') filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  if (startDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.patrolDate) >= startDate)
  if (endDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.patrolDate) <= endDate)
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/security/patrols', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = {
    id: patrolList.length + 1,
    patrolNo: `XR${Mock.Random.date('yyyyMMdd')}${String(Mock.Random.integer(1, 99)).padStart(3, '0')}`,
    ...body,
    status: 0,
    createTime: Mock.Random.datetime(),
  }
  patrolList.unshift(item)
  return mockSuccess(item, '新增成功')
})

Mock.mock('/api/security/patrol-report', 'post', (options: { body: string }) => {
  return mockSuccess(null, '问题上报成功')
})
```

- [ ] **Step 2.2: 创建 patrol/index.vue**

参考 `engineering/inspection/index.vue` 风格实现巡逻记录列表页，包含：
- 搜索筛选栏（区域下拉、状态下拉、日期范围）
- PageTable 展示列表
- 新增巡逻记录弹窗
- 详情弹窗
- 异常记录的问题上报按钮

---

### Task 3: 消控设备档案页面

**Files:**
- Create: `src/views/security/equipment/index.vue`
- Modify: `src/mock/modules/security.ts` (追加)

**功能要求:**
- 设备台账列表（设备名称、类别、位置、状态、维保日期、到期日）
- 筛选：按类别、状态
- 新增/编辑设备弹窗
- 维保提醒：到期日标红
- 批量导入导出（简化为 Excel 下载模板 + 导入功能模拟）

- [ ] **Step 3.1: 追加 equipment Mock 到 security.ts**

```ts
const equipmentList = Mock.mock({
  'list|25': [{
    'id|+1': 1,
    name: () => Mock.Random.pick(['消火栓A-1', '灭火器B-2', '烟感C-3', '喷淋D-4', '消防泵E-5', '排烟机F-6']),
    category: () => Mock.Random.pick(['消火栓', '灭火器', '烟感', '喷淋', '消防泵', '排烟']),
    location: () => Mock.Random.pick(['A栋1F', 'A栋2F', 'B栋1F', 'B栋2F', 'C栋1F', '地下室']),
    'status|0-1': 0,
    maintenanceDate: () => Mock.Random.date('2026-01-01', '2026-12-31'),
    expireDate: () => Mock.Random.date('2026-07-01', '2026-12-31'),
    remark: () => Mock.Random.csentence(5, 15),
  }]),
}).list

Mock.mock('/api/security/equipment', 'get', (options: { body: string }) => {
  const { page = 1, pageSize = 10, category = '', status = '' } = JSON.parse(options.body)
  let filtered = [...equipmentList]
  if (category) filtered = filtered.filter((i: Record<string, unknown>) => i.category === category)
  if (status !== '') filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  return mockPageResult(filtered, page, pageSize)
})
```

- [ ] **Step 3.2: 创建 equipment/index.vue**

参考 PageTable 模式实现设备台账列表，含新增/编辑弹窗、到期标红。

---

### Task 4: 秩序日报页面

**Files:**
- Create: `src/views/security/daily/index.vue`
- Modify: `src/mock/modules/security.ts` (追加)

**功能要求:**
- 日报列表（日期、班组、巡逻次数、整改数、值班人员、备注）
- 新增日报表单（日期、班组、巡逻次数、整改数、交接班记录、备注）
- 按日期范围筛选
- 日报详情

- [ ] **Step 4.1: 追加 daily Mock 到 security.ts**

```ts
const dailyList = Mock.mock({
  'list|30': [{
    'id|+1': 1,
    reportDate: () => Mock.Random.date('2026-06-01', '2026-07-26'),
    team: () => Mock.Random.pick(['早班', '中班', '晚班']),
    patrolCount: () => Mock.Random.integer(3, 10),
    rectificationCount: () => Mock.Random.integer(0, 5),
    handover: () => Mock.Random.csentence(10, 30),
    dutyPerson: () => Mock.Random.pick(['张三', '李四', '王五']),
    remark: () => Mock.Random.csentence(5, 15),
  }]),
}).list

Mock.mock('/api/security/dailies', 'get', (options: { body: string }) => {
  const { page = 1, pageSize = 10, startDate = '', endDate = '' } = JSON.parse(options.body)
  let filtered = [...dailyList]
  if (startDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.reportDate) >= startDate)
  if (endDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.reportDate) <= endDate)
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/security/dailies', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: dailyList.length + 1, ...body }
  dailyList.unshift(item)
  return mockSuccess(item, '新增成功')
})
```

- [ ] **Step 4.2: 创建 daily/index.vue**

---

### Task 5: 学习培训页面（基础实现）

**Files:**
- Rewrite: `src/views/training/index.vue`
- Create: `src/mock/modules/training.ts`

**功能要求:**
- Tab 切换：文件公告 / 培训通知 / 培训记录
- 文件公告：列表展示文件名、分类、发布时间、下载链接（模拟）
- 培训通知：列表展示标题、时间、状态
- 培训记录：登记表单（培训主题、讲师、参加人员、日期、备注）

- [ ] **Step 5.1: 创建 training.ts Mock**

```ts
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const files = Mock.mock({
  'list|10': [{
    'id|+1': 1,
    fileName: () => Mock.Random.pick(['消防安全制度.pdf', '物业管理制度汇编.docx', '岗位职责说明.pdf', '应急预案手册.pdf', '设备操作规范.docx']),
    category: () => Mock.Random.pick(['安全', '制度', '技术', '管理']),
    publishTime: () => Mock.Random.date('2026-01-01', '2026-07-26'),
    downloadUrl: '#',
  }],
}).list

const notices = Mock.mock({
  'list|8': [{
    'id|+1': 1,
    title: () => Mock.Random.ctitle(10, 20),
    trainDate: () => Mock.Random.date('2026-06-01', '2026-07-26'),
    status: () => Mock.Random.pick(['未开始', '进行中', '已完成']),
    lecturer: () => Mock.Random.cname(),
  }],
}).list

const records = Mock.mock({
  'list|15': [{
    'id|+1': 1,
    topic: () => Mock.Random.ctitle(10, 20),
    lecturer: () => Mock.Random.cname(),
    participants: () => Mock.Random.integer(5, 30),
    trainDate: () => Mock.Random.date('2026-01-01', '2026-07-26'),
    remark: () => Mock.Random.csentence(5, 15),
  }],
}).list

Mock.mock('/api/training/files', 'get', () => mockSuccess(files))
Mock.mock('/api/training/notices', 'get', () => mockSuccess(notices))
Mock.mock('/api/training/records', 'get', (options: { body: string }) => {
  const { page = 1, pageSize = 10 } = JSON.parse(options.body)
  return mockPageResult(records, page, pageSize)
})
Mock.mock('/api/training/records', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: records.length + 1, ...body }
  records.unshift(item)
  return mockSuccess(item, '新增成功')
})
```

- [ ] **Step 5.2: 重写 training/index.vue**

使用 el-tabs 分为三个面板：文件公告、培训通知、培训记录。

---

### Task 6: 会议管理页面

**Files:**
- Rewrite: `src/views/meeting/index.vue`
- Create: `src/mock/modules/meeting.ts`

**功能要求:**
- 会议列表（主题、时间、地点、主持人、状态）
- 筛选：按日期范围、状态
- 新增会议登记弹窗（主题、时间、地点、主持人、参会人员、议程）
- 会议纪要上传/编辑（简易富文本，可用 el-input textarea 替代）
- 会议照片上传（模拟）
- 详情弹窗
- 打印（调用 window.print）

- [ ] **Step 6.1: 创建 meeting.ts Mock**

```ts
import Mock from 'mockjs'
import { mockSuccess, mockPageResult } from '../helpers'

const meetingList = Mock.mock({
  'list|20': [{
    'id|+1': 1,
    title: () => Mock.Random.ctitle(10, 25),
    meetingDate: () => Mock.Random.date('2026-06-01', '2026-07-26'),
    location: () => Mock.Random.pick(['会议室A', '会议室B', '多功能厅', '接待室']),
    host: () => Mock.Random.cname(),
    attendees: () => `${Mock.Random.cname()}、${Mock.Random.cname()}、${Mock.Random.cname()}等${Mock.Random.integer(5, 15)}人`,
    agenda: () => Mock.Random.csentence(20, 50),
    summary: () => Mock.Random.csentence(30, 80),
    'status|0-1': 0,
    createTime: () => Mock.Random.datetime(),
  }]),
}).list

Mock.mock('/api/meetings', 'get', (options: { body: string }) => {
  const { page = 1, pageSize = 10, startDate = '', endDate = '', status = '' } = JSON.parse(options.body)
  let filtered = [...meetingList]
  if (startDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.meetingDate) >= startDate)
  if (endDate) filtered = filtered.filter((i: Record<string, unknown>) => String(i.meetingDate) <= endDate)
  if (status !== '') filtered = filtered.filter((i: Record<string, unknown>) => i.status === Number(status))
  return mockPageResult(filtered, page, pageSize)
})

Mock.mock('/api/meetings', 'post', (options: { body: string }) => {
  const body = JSON.parse(options.body)
  const item = { id: meetingList.length + 1, ...body, createTime: Mock.Random.datetime() }
  meetingList.unshift(item)
  return mockSuccess(item, '新增成功')
})

Mock.mock('/api/meeting/summary', 'put', () => {
  return mockSuccess(null, '保存成功')
})
```

- [ ] **Step 6.2: 重写 meeting/index.vue**

---

### Task 7: 公共体验打磨

**Files:**
- Modify: `src/views/error/404.vue` — 检查完善
- Modify: `src/views/error/403.vue` — 检查完善
- Optionally: 全局样式调整

- [ ] **Step 7.1: 检查 404/403 页面样式**

Read existing 403.vue and 404.vue, ensure they have proper styling and navigation buttons.

- [ ] **Step 7.2: 确保所有表单有 loading 状态**

检查新创建的页面中按钮和表单的 loading 处理（参考 engineering/inspection 的 pattern）。

- [ ] **Step 7.3: 确保删除操作有二次确认**

```ts
ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' }).then(() => { ... })
```

---

### Task 8: 验证 & 文档

- [ ] **Step 8.1: TypeScript 类型检查**

运行: `npx vue-tsc --noEmit`
预期: 零错误

- [ ] **Step 8.2: ESLint 检查**

运行: `npm run lint`
预期: 零错误

- [ ] **Step 8.3: 生产构建**

运行: `npm run build`
预期: 构建成功

- [ ] **Step 8.4: 编写 README.md**

在现有 AGENTS.md 基础上提炼项目说明、启动方式、目录结构、Mock 开关说明、测试账号等。

- [ ] **Step 8.5: 编写接口文档**

列出所有 Mock 接口清单（模块、路径、方法、参数、响应结构）。

- [ ] **Step 8.6: 全量提交**

```bash
git add .
git commit -m "阶段四 & 五：完成秩序管理/学习培训/会议管理/体验打磨/联调交付"
```
