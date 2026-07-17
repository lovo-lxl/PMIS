<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const loginForm = reactive({
  username: 'admin',
  password: '123456',
  remember: false,
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
}

async function handleLogin() {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await authStore.login({
        username: loginForm.username,
        password: loginForm.password,
      })
      ElMessage.success('登录成功')

      // 如果记住密码，存储用户名
      if (loginForm.remember) {
        localStorage.setItem('rememberedUsername', loginForm.username)
      } else {
        localStorage.removeItem('rememberedUsername')
      }

      // 跳转到目标页面或仪表盘
      const redirect = (route.query.redirect as string) || '/dashboard'
      router.push(redirect)
    } catch (error) {
      const err = error as Error
      ElMessage.error(err.message || '登录失败')
    } finally {
      loading.value = false
    }
  })
}

// 恢复记住的用户名
const remembered = localStorage.getItem('rememberedUsername')
if (remembered) {
  loginForm.username = remembered
  loginForm.remember = true
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">物业管理平台</h2>
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        size="large"
        @keyup.enter="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            clearable
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" style="width: 100%" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>

      <div
        style="
          padding: 12px;
          background: #f5f7fa;
          border-radius: 4px;
          font-size: 13px;
          color: #909399;
          line-height: 1.8;
        "
      >
        <div style="margin-bottom: 4px; font-weight: 500; color: #606266">
          测试账号（密码统一：123456）
        </div>
        <div>admin — 超级管理员（全部菜单）</div>
        <div>manager — 项目负责人</div>
        <div>dept — 部门主管</div>
        <div>employee — 一线员工</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 登录容器样式已在 global.scss 中定义 */
</style>
