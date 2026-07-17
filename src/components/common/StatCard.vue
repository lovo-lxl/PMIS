<script setup lang="ts">
interface Props {
  title: string
  value: string | number
  unit?: string
  icon?: string
  color?: string
  trend?: number
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  unit: '',
  icon: '',
  color: '#409eff',
  trend: 0,
  loading: false,
})
</script>

<template>
  <el-card v-loading="loading" shadow="hover" :body-style="{ padding: '20px' }">
    <div style="display: flex; align-items: flex-start; justify-content: space-between">
      <div>
        <div style="font-size: 14px; color: #909399; margin-bottom: 8px">{{ title }}</div>
        <div style="display: flex; align-items: baseline; gap: 4px">
          <span :style="{ fontSize: '28px', fontWeight: 600, color }">{{ value }}</span>
          <span v-if="unit" style="font-size: 14px; color: #909399">{{ unit }}</span>
        </div>
        <div v-if="trend !== 0" style="margin-top: 8px; font-size: 12px">
          <span :style="{ color: trend > 0 ? '#67c23a' : '#f56c6c' }">
            {{ trend > 0 ? '↑' : '↓' }} {{ Math.abs(trend) }}%
          </span>
          <span style="color: #909399; margin-left: 4px">较上周</span>
        </div>
      </div>
      <div
        v-if="icon"
        :style="{
          width: '56px',
          height: '56px',
          borderRadius: '12px',
          background: color + '18',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
        }"
      >
        {{ icon }}
      </div>
    </div>
  </el-card>
</template>
