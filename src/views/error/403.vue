<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  router.push('/dashboard')
}
</script>

<template>
  <div
    style="
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      flex-direction: column;
    "
  >
    <h1 style="font-size: 72px; color: #f56c6c; margin: 0">403</h1>
    <p style="font-size: 18px; color: #909399; margin: 16px 0">抱歉，您没有权限访问此页面</p>
    <el-button type="primary" @click="goBack">返回首页</el-button>
  </div>
</template>
