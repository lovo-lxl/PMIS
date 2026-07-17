<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, nextTick, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { get } from '@/utils/request'
import StatCard from '@/components/common/StatCard.vue'

const router = useRouter()

// 统计卡片数据
interface DashboardStats {
  pendingApproval: number
  pendingInspection: number
  pendingRectification: number
  pendingOrders: number
  todayBilling: number
  monthBilling: number
  billingTrend: number
  inspectionCompleteRate: number
  repairTotal: number
  repairProcessing: number
  repairCompleted: number
}
const stats = reactive<DashboardStats>({
  pendingApproval: 0,
  pendingInspection: 0,
  pendingRectification: 0,
  pendingOrders: 0,
  todayBilling: 0,
  monthBilling: 0,
  billingTrend: 0,
  inspectionCompleteRate: 0,
  repairTotal: 0,
  repairProcessing: 0,
  repairCompleted: 0,
})

interface ReportItem {
  id: number
  title: string
  department: string
  month: number
  year: number
  status: string
  createTime: string
  summary: string
}
interface ExpiringItem {
  id: number
  name: string
  category: string
  location: string
  remainDays: number
  expireDate: string
  status: string
}

const reports = ref<ReportItem[]>([])
const expiringEquipment = ref<ExpiringItem[]>([])
const loading = ref(true)

// 图表 ref
const billingChartRef = shallowRef<HTMLDivElement | null>(null)
const inspectionChartRef = shallowRef<HTMLDivElement | null>(null)
const repairChartRef = shallowRef<HTMLDivElement | null>(null)
let billingChart: echarts.ECharts | null = null
let inspectionChart: echarts.ECharts | null = null
let repairChart: echarts.ECharts | null = null

async function fetchData() {
  loading.value = true
  try {
    const [s, r, e, b, i, rp] = await Promise.all([
      get<DashboardStats>('/dashboard/stats'),
      get<unknown[]>('/dashboard/monthly-reports'),
      get<unknown[]>('/dashboard/expiring-equipment'),
      get<{ months: string[]; current: number[]; lastYear: number[] }>('/dashboard/billing-trend'),
      get<{
        completed: number
        pending: number
        overdue: number
        byCategory: { name: string; rate: number }[]
      }>('/dashboard/inspection-rate'),
      get<{
        total: number
        processing: number
        completed: number
        pending: number
        byCategory: { name: string; value: number }[]
      }>('/dashboard/repair-stats'),
    ])
    Object.assign(stats, s)
    reports.value = r as unknown as ReportItem[]
    expiringEquipment.value = e as unknown as ExpiringItem[]

    await nextTick()
    initBillingChart(b)
    initInspectionChart(i)
    initRepairChart(rp)
  } catch (err) {
    ElMessage.error('获取仪表盘数据失败')
  } finally {
    loading.value = false
  }
}

function initBillingChart(data: { months: string[]; current: number[]; lastYear: number[] }) {
  if (!billingChartRef.value) return
  if (billingChart) billingChart.dispose()
  billingChart = echarts.init(billingChartRef.value)
  billingChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['本年', '去年'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.months },
    yAxis: { type: 'value' },
    series: [
      {
        name: '本年',
        type: 'line',
        data: data.current,
        smooth: true,
        itemStyle: { color: '#409eff' },
      },
      {
        name: '去年',
        type: 'line',
        data: data.lastYear,
        smooth: true,
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dashed' },
      },
    ],
  })
}

function initInspectionChart(data: { completed: number; pending: number; overdue: number }) {
  if (!inspectionChartRef.value) return
  if (inspectionChart) inspectionChart.dispose()
  inspectionChart = echarts.init(inspectionChartRef.value)
  inspectionChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: data.completed, name: '已完成', itemStyle: { color: '#67c23a' } },
          { value: data.pending, name: '待完成', itemStyle: { color: '#e6a23c' } },
          { value: data.overdue, name: '已逾期', itemStyle: { color: '#f56c6c' } },
        ],
        label: { formatter: '{b}\n{d}%' },
      },
    ],
  })
}

function initRepairChart(data: { byCategory: { name: string; value: number }[] }) {
  if (!repairChartRef.value) return
  if (repairChart) repairChart.dispose()
  repairChart = echarts.init(repairChartRef.value)
  repairChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: data.byCategory.map((item: { name: string; value: number }) => ({
          value: item.value,
          name: item.name,
        })),
        label: { formatter: '{b}\n{d}%' },
      },
    ],
  })
}

function handleQuickAccess(path: string) {
  router.push(path)
}

const quickAccessItems = [
  { label: '发布任务', path: '/task/assign', icon: '📝' },
  { label: '审核报修', path: '/engineering/repairs', icon: '🔧' },
  { label: '巡检记录', path: '/engineering/inspection', icon: '🔍' },
  { label: '人员管理', path: '/system/staff', icon: '👥' },
]

onMounted(fetchData)
onUnmounted(() => {
  billingChart?.dispose()
  inspectionChart?.dispose()
  repairChart?.dispose()
})
</script>

<template>
  <div v-loading="loading" class="page-container">
    <div class="page-header">
      <h2 style="margin: 0">仪表盘</h2>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="6">
        <StatCard
          title="待审批"
          :value="stats.pendingApproval"
          icon="📋"
          color="#409eff"
          :trend="8"
        />
      </el-col>
      <el-col :span="6">
        <StatCard
          title="待巡检"
          :value="stats.pendingInspection"
          icon="🔍"
          color="#67c23a"
          :trend="-3"
        />
      </el-col>
      <el-col :span="6">
        <StatCard
          title="待整改"
          :value="stats.pendingRectification"
          icon="⚠️"
          color="#e6a23c"
          :trend="5"
        />
      </el-col>
      <el-col :span="6">
        <StatCard
          title="待接单"
          :value="stats.pendingOrders"
          icon="📝"
          color="#f56c6c"
          :trend="0"
        />
      </el-col>
    </el-row>

    <!-- 收费统计 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="6">
        <StatCard title="今日收费" :value="stats.todayBilling" unit="元" color="#409eff" />
      </el-col>
      <el-col :span="6">
        <StatCard
          title="本月收费"
          :value="stats.monthBilling"
          unit="元"
          color="#67c23a"
          :trend="stats.billingTrend"
        />
      </el-col>
      <el-col :span="6">
        <StatCard
          title="巡检完成率"
          :value="stats.inspectionCompleteRate"
          unit="%"
          color="#e6a23c"
        />
      </el-col>
      <el-col :span="6">
        <StatCard title="报修处理中" :value="stats.repairProcessing" unit="单" color="#f56c6c" />
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header><span style="font-weight: 600">收费趋势</span></template>
          <div ref="billingChartRef" style="height: 300px" />
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" style="margin-bottom: 16px">
          <template #header><span style="font-weight: 600">巡检完成率</span></template>
          <div ref="inspectionChartRef" style="height: 200px" />
        </el-card>
        <el-card shadow="hover">
          <template #header><span style="font-weight: 600">报修分类</span></template>
          <div ref="repairChartRef" style="height: 200px" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 年检提醒 + 快捷入口 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-weight: 600">年检临期设备提醒</span>
              <el-tag type="warning" size="small">共 {{ expiringEquipment.length }} 台</el-tag>
            </div>
          </template>
          <el-table :data="expiringEquipment" size="small" max-height="280">
            <el-table-column prop="name" label="设备名称" />
            <el-table-column prop="category" label="类别" width="100" />
            <el-table-column prop="location" label="位置" />
            <el-table-column label="剩余天数" width="80">
              <template #default="{ row }">
                <el-tag :type="row.remainDays <= 7 ? 'danger' : 'warning'" size="small">
                  {{ row.remainDays }} 天
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header><span style="font-weight: 600">快捷入口</span></template>
          <el-row :gutter="8">
            <el-col
              v-for="item in quickAccessItems"
              :key="item.path"
              :span="12"
              style="margin-bottom: 8px"
            >
              <el-button style="width: 100%" @click="handleQuickAccess(item.path)">
                {{ item.icon }} {{ item.label }}
              </el-button>
            </el-col>
          </el-row>
        </el-card>

        <!-- 月度报告 -->
        <el-card shadow="hover" style="margin-top: 16px">
          <template #header><span style="font-weight: 600">月度工作报告</span></template>
          <div
            v-for="r in reports"
            :key="r.id"
            style="padding: 8px 0; border-bottom: 1px solid #ebeef5"
          >
            <div style="font-size: 13px; font-weight: 500">
              {{ r.title }}
            </div>
            <div style="font-size: 12px; color: #909399; margin-top: 4px">
              {{ r.department }} ·
              {{ r.status }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.page-container {
  padding: 0;
}
.page-header {
  margin-bottom: 20px;
}
</style>
