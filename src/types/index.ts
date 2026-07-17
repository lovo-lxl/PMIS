/** 分页查询参数 */
export interface PageQuery {
  page: number
  pageSize: number
}

/** 分页查询结果 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** API 统一响应格式 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

/** 用户信息 */
export interface UserInfo {
  id: number
  username: string
  realName: string
  avatar?: string
  role: RoleType
  roleName: string
  department?: string
  phone?: string
}

/** 角色类型 */
export type RoleType = 'super_admin' | 'project_manager' | 'dept_manager' | 'employee'

/** 角色信息 */
export interface Role {
  id: number
  code: RoleType
  name: string
  description: string
  permissions: string[]
}

/** 菜单项 */
export interface MenuItem {
  path: string
  title: string
  icon?: string
  permission?: string
  hidden?: boolean
  children?: MenuItem[]
}

/** 登录请求 */
export interface LoginRequest {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginResult {
  token: string
  userInfo: UserInfo
  menus: MenuItem[]
  permissions: string[]
}
