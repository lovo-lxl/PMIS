<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, shallowRef } from 'vue'
import { get } from '@/utils/request'
import * as echarts from 'echarts'

interface ProjectInfo {
  name: string
  address: string
  surroundings: string
  basicInfo: Record<string, string | number>
  staffOverview: { department: string; planned: number; current: number }[]
  commercialInfo: {
    totalShops: number
    rentedShops: number
    vacancyRate: string
    categoryDistribution: { name: string; value: number }[]
  }
}

interface EquipmentCategory {
  category: string
  items: string[]
  count: number
}

const info = ref<ProjectInfo | null>(null)
const equipment = ref<EquipmentCategory[]>([])
const loading = ref(true)

const commercialChartRef = shallowRef<HTMLDivElement | null>(null)
let commercialChart: echarts.ECharts | null = null

async function fetchData() {
  loading.value = true
  try {
    const [i, e] = await Promise.all([
      get<ProjectInfo>('/project/info'),
      get<EquipmentCategory[]>('/project/equipment'),
    ])
    info.value = i
    equipment.value = e
    await nextTick()
    initCommercialChart(i.commercialInfo.categoryDistribution)
  } finally {
    loading.value = false
  }
}

function initCommercialChart(data: { name: string; value: number }[]) {
  if (!commercialChartRef.value) return
  if (commercialChart) commercialChart.dispose()
  commercialChart = echarts.init(commercialChartRef.value)
  commercialChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: data.map((d: { name: string; value: number }) => ({ value: d.value, name: d.name })),
        label: { formatter: '{b}\n{d}%' },
      },
    ],
  })
}

onMounted(fetchData)
onUnmounted(() => commercialChart?.dispose())
</script>

<template>
  <div v-loading="loading" class="page-container">
    <div class="page-header">
      <h2 style="margin: 0">项目基本情况</h2>
    </div>

    <template v-if="info">
      <!-- 基础信息 -->
      <el-row :gutter="16" style="margin-bottom: 16px">
        <el-col :span="16">
          <el-card shadow="hover">
            <template #header
              ><span style="font-weight: 600">{{ info.name }}</span></template
            >
            <p style="color: #606266; margin-bottom: 12px">📍 {{ info.address }}</p>
            <p style="color: #909399; font-size: 13px">{{ info.surroundings }}</p>
            <el-divider />
            <el-row :gutter="12">
              <el-col
                v-for="(val, key) in info.basicInfo"
                :key="key"
                :span="8"
                style="margin-bottom: 12px"
              >
                <div style="font-size: 12px; color: #909399">{{ key }}</div>
                <div style="font-size: 15px; font-weight: 500; color: #303133">{{ val }}</div>
              </el-col>
            </el-row>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="hover" style="margin-bottom: 16px">
            <template #header><span style="font-weight: 600">人员编制概况</span></template>
            <div
              v-for="s in info.staffOverview"
              :key="s.department"
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 0;
                border-bottom: 1px solid #f0f0f0;
              "
            >
              <span style="font-size: 13px">{{ s.department }}</span>
              <span>
                <span style="color: #409eff; font-weight: 600">{{ s.current }}</span>
                <span style="color: #909399; font-size: 12px"> / {{ s.planned }}人</span>
              </span>
            </div>
          </el-card>

          <el-card shadow="hover">
            <template #header><span style="font-weight: 600">商业业态分布</span></template>
            <div style="display: flex; justify-content: space-around; margin-bottom: 8px">
              <div style="text-align: center">
                <div style="font-size: 20px; font-weight: 600; color: #409eff">
                  {{ info.commercialInfo.totalShops }}
                </div>
                <div style="font-size: 12px; color: #909399">商铺总数</div>
              </div>
              <div style="text-align: center">
                <div style="font-size: 20px; font-weight: 600; color: #67c23a">
                  {{ info.commercialInfo.rentedShops }}
                </div>
                <div style="font-size: 12px; color: #909399">已出租</div>
              </div>
              <div style="text-align: center">
                <div style="font-size: 20px; font-weight: 600; color: #e6a23c">
                  {{ info.commercialInfo.vacancyRate }}
                </div>
                <div style="font-size: 12px; color: #909399">空置率</div>
              </div>
            </div>
            <div ref="commercialChartRef" style="height: 180px" />
          </el-card>
        </el-col>
      </el-row>

      <!-- 设施设备总览 -->
      <el-card shadow="hover">
        <template #header><span style="font-weight: 600">设施设备总览</span></template>
        <el-table :data="equipment" border stripe>
          <el-table-column prop="category" label="类别" width="140" />
          <el-table-column prop="count" label="设备项数" width="100" />
          <el-table-column label="设备明细">
            <template #default="{ row }">
              <el-tag v-for="item in row.items" :key="item" size="small" style="margin: 2px 4px">{{
                item
              }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>
