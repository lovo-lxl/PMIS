import Mock from 'mockjs'
import type { ApiResponse } from '@/types'

/** 设置 Mock.js 配置 */
Mock.setup({
  timeout: '200-500',
})

/**
 * 生成 Mock 分页响应数据
 * @param list 完整数据列表
 * @param page 当前页码
 * @param pageSize 每页条数
 */
export function mockPageResult<T>(
  list: T[],
  page: number,
  pageSize: number,
): ApiResponse<{
  list: T[]
  total: number
  page: number
  pageSize: number
}> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: 'success',
    data: {
      list: list.slice(start, end),
      total: list.length,
      page,
      pageSize,
    },
  }
}

/** 生成 Mock 成功响应 */
export function mockSuccess<T>(data: T, message = 'success'): ApiResponse<T> {
  return { code: 200, message, data }
}

export default Mock
