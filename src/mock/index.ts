/**
 * Mock 入口文件
 * 仅在 VITE_USE_MOCK=true 时启用
 * 通过动态 import 加载各模块 Mock
 */
export function setupMock() {
  const useMock = import.meta.env.VITE_USE_MOCK === 'true'
  if (!useMock) return

  // 动态加载所有模块 Mock
  const modules = import.meta.glob('./modules/*.ts', { eager: true })
  Object.values(modules)
  console.log(`[Mock] 已启用，共加载 ${Object.keys(modules).length} 个模块`)
}
