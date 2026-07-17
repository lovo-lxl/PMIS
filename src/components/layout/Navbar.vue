<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Fold, Expand, Bell, ArrowDown, Key, SwitchButton } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { post } from '@/utils/request'

const emit = defineEmits<{
  logout: []
}>()

const appStore = useAppStore()
const authStore = useAuthStore()

const changePasswordVisible = ref(false)
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const passwordLoading = ref(false)

function toggleSidebar() {
  appStore.toggleSidebar()
}

function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      emit('logout')
    })
    .catch(() => {
      // 取消
    })
}

async function handleChangePassword() {
  if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
    ElMessage.warning('请填写完整信息')
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  passwordLoading.value = true
  try {
    await post('/auth/change-password', {
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword,
    })
    ElMessage.success('密码修改成功')
    changePasswordVisible.value = false
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  } catch (error) {
    ElMessage.error((error as Error).message || '修改失败')
  } finally {
    passwordLoading.value = false
  }
}
</script>

<template>
  <div class="app-navbar">
    <!-- 左侧：折叠按钮 -->
    <div style="display: flex; align-items: center; gap: 16px">
      <el-icon style="font-size: 22px; cursor: pointer" @click="toggleSidebar">
        <Fold v-if="!appStore.sidebarCollapsed" />
        <Expand v-else />
      </el-icon>
    </div>

    <!-- 右侧：用户操作 -->
    <div style="display: flex; align-items: center; gap: 20px">
      <!-- 消息通知 -->
      <el-badge
        :value="appStore.notificationCount"
        :max="99"
        :hidden="appStore.notificationCount === 0"
      >
        <el-icon style="font-size: 20px; cursor: pointer">
          <Bell />
        </el-icon>
      </el-badge>

      <!-- 用户信息下拉 -->
      <el-dropdown trigger="click">
        <span style="display: flex; align-items: center; gap: 8px; cursor: pointer">
          <el-avatar :size="32" style="background: #409eff">
            {{ authStore.userInfo?.realName?.charAt(0) || 'U' }}
          </el-avatar>
          <span style="color: #303133">{{ authStore.userInfo?.realName || '未登录' }}</span>
          <el-icon><ArrowDown /></el-icon>
        </span>

        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="changePasswordVisible = true">
              <el-icon><Key /></el-icon> 修改密码
            </el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">
              <el-icon><SwitchButton /></el-icon> 退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog
      v-model="changePasswordVisible"
      title="修改密码"
      width="420px"
      :close-on-click-modal="false"
    >
      <el-form :model="passwordForm" label-width="100px">
        <el-form-item label="原密码">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="changePasswordVisible = false">取消</el-button>
        <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
