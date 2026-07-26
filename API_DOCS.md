# PMIS Mock 接口文档

所有 Mock 接口前缀为 `/api`，响应格式统一为：

```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

分页接口 data 格式：

```json
{
  "list": [],
  "total": 0,
  "page": 1,
  "pageSize": 10
}
```

## 认证模块（auth）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录，返回 token + userInfo + menus + permissions |
| GET | `/api/auth/userinfo` | 获取当前用户信息 |
| POST | `/api/auth/change-password` | 修改密码 |

## 仪表盘（dashboard）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/dashboard/stats` | 统计卡片数据（待审批/待巡检/待整改/待接单/收费等） |
| GET | `/api/dashboard/monthly-reports` | 月度工作报告列表 |
| GET | `/api/dashboard/expiring-equipment` | 年检临期设备提醒 |
| GET | `/api/dashboard/billing-trend` | 收费趋势（ECharts 折线图数据） |
| GET | `/api/dashboard/inspection-rate` | 巡检完成率（饼图数据） |
| GET | `/api/dashboard/repair-stats` | 报修统计（环形图数据） |

## 系统管理（system）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/system/roles` | 角色列表（分页） |
| POST | `/api/system/roles` | 新增角色 |
| PUT | `/api/system/roles` | 编辑角色 |
| DELETE | `/api/system/roles` | 删除角色 |
| GET | `/api/system/staff` | 人员花名册列表（分页） |
| POST | `/api/system/staff` | 新增人员 |
| PUT | `/api/system/staff` | 编辑人员 |
| GET | `/api/system/project` | 项目基本情况 |
| GET | `/api/system/project/staff-summary` | 人员概况 |
| GET | `/api/system/project/commercial` | 商业业态分布 |

## 工作任务（task）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/task/plans` | 工作计划列表（分页） |
| POST | `/api/task/plans` | 制定计划 |
| PUT | `/api/task/plans` | 更新计划 |
| GET | `/api/task/tasks` | 任务列表（分页，按状态筛选） |
| POST | `/api/task/tasks` | 派发任务 |
| PUT | `/api/task/tasks` | 更新任务状态（接单/反馈） |
| GET | `/api/task/checks` | 工作检查列表（分页） |
| PUT | `/api/task/checks` | 检查确认（合格/不合格） |

## 对客服务（service）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/services` | 服务记录列表（分页） |
| POST | `/api/services` | 新增服务记录 |

## 协同办公（collaboration）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/collaboration/issues` | 品质问题清单（分页） |
| POST | `/api/collaboration/issues` | 上报问题 |
| PUT | `/api/collaboration/issues` | 整改反馈/销项审核 |

## 库存管理（inventory）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/inventory/list` | 库存台账列表（分页） |
| POST | `/api/inventory/inbound` | 入库登记 |
| POST | `/api/inventory/outbound` | 领用出库 |
| POST | `/api/inventory/check` | 库存盘点 |
| GET | `/api/inventory/flow` | 库存流水 |

## 收费管理（billing）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/billing/summary` | 收费汇总（日/周/月/年） |
| GET | `/api/billing/details` | 缴费明细列表（分页） |
| GET | `/api/billing/arrears` | 欠费名单 |

## 工程管理（engineering）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/engineering/inspections` | 巡检记录列表（分页） |
| POST | `/api/engineering/inspections` | 新增巡检记录 |
| GET | `/api/engineering/repairs` | 报修列表（分页） |
| POST | `/api/engineering/repairs` | 新增报修 |
| PUT | `/api/engineering/repairs` | 更新报修状态 |
| GET | `/api/engineering/equipment` | 设备档案列表（分页） |
| POST | `/api/engineering/equipment` | 新增设备 |
| GET | `/api/engineering/meters` | 抄表记录列表（分页） |
| POST | `/api/engineering/meters` | 录入抄表读数 |
| GET | `/api/engineering/reminders` | 年检提醒列表 |
| GET | `/api/engineering/dailies` | 工程日报列表（分页） |
| POST | `/api/engineering/dailies` | 新增日报 |

## 客服管理（customer）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/customer/owners` | 业主列表（分页） |
| GET | `/api/customer/household` | 一户一档详情 |
| GET | `/api/customer/vehicles` | 车辆信息列表（分页） |
| GET | `/api/customer/commercial` | 商户列表（分页） |

## 秩序管理（security）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/security/patrols` | 巡逻记录列表（分页） |
| POST | `/api/security/patrols` | 新增巡逻记录 |
| POST | `/api/security/patrol-report` | 问题上报 |
| GET | `/api/security/equipment` | 消控设备档案列表（分页） |
| POST | `/api/security/equipment` | 新增设备 |
| PUT | `/api/security/equipment` | 编辑设备 |
| GET | `/api/security/dailies` | 秩序日报列表（分页） |
| POST | `/api/security/dailies` | 新增日报 |

## 学习培训（training）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/training/files` | 文件公告列表 |
| GET | `/api/training/notices` | 培训通知列表 |
| GET | `/api/training/records` | 培训记录列表（分页） |
| POST | `/api/training/records` | 新增培训记录 |

## 会议管理（meeting）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/meetings` | 会议列表（分页） |
| POST | `/api/meetings` | 新增会议 |
| PUT | `/api/meeting/summary` | 保存会议纪要 |
