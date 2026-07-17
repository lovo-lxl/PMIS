<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const orderList = ref<ServiceOrder[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterStatus = ref('')
const filterType = ref('')

// 派单弹窗
const dispatchVisible = ref(false)
const dispatchOrderId = ref<number | null>(null)
const dispatchForm = reactive({
  department: '',
  assignee: '',
  expectedTime: '',
})

// 评价弹窗
const rateVisible = ref(false)
const rateData = ref<{ rating: number; comment: string } | null>(null)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<ServiceOrder | null>(null)

interface ServiceOrder {
  id: number
  orderNo: string
  ownerName: string
  phone: string
  content: string
  type: number
  urgency: number
  status: number
  department: string
  assignee: string
  createTime: string
  completeTime: string
  rating: number
  comment: string
}

const typeMap = ['报修', '投诉', '咨询', '建议']
const urgencyMap = ['普通', '紧急', '非常紧急']
const statusMap = ['待派单', '处理中', '待评价', '已完成', '已关闭']

const typeTagMap: Record<number, string> = { 0: 'warning', 1: 'danger', 2: 'primary', 3: 'info' }
const urgencyTagMap: Record<number, string> = { 0: '', 1: 'warning', 2: 'danger' }
const statusTagMap: Record<number, string> = {
  0: 'info',
  1: 'warning',
  2: 'primary',
  3: 'success',
  4: 'info',
}

const departments = ['工程部', '秩序部', '客服部', '环境部']

const columns = [
  { prop: 'orderNo', label: '工单编号', minWidth: '150' },
  { prop: 'ownerName', label: '业主姓名', width: '90' },
  { prop: 'phone', label: '联系电话', width: '120' },
  { prop: 'content', label: '报修内容', minWidth: '160' },
  { label: '类型', width: '70', slot: 'type' },
  { label: '紧急程度', width: '80', slot: 'urgency' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'createTime', label: '提交时间', width: '160' },
  { label: '操作', width: '240', slot: 'actions', fixed: 'right' as const },
]

async function fetchOrders() {
  loading.value = true
  try {
    const res = await get<{ list: ServiceOrder[]; total: number }>('/service-orders', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      status: filterStatus.value,
      type: filterType.value,
    })
    orderList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  fetchOrders()
}

function handleDispatch(row: ServiceOrder) {
  dispatchOrderId.value = row.id
  Object.assign(dispatchForm, { department: '', assignee: '', expectedTime: '' })
  dispatchVisible.value = true
}

async function handleDispatchSubmit() {
  await put(`/service-orders/${dispatchOrderId.value}/dispatch`, { ...dispatchForm })
  ElMessage.success('派单成功')
  dispatchVisible.value = false
  fetchOrders()
}

async function handleComplete(row: ServiceOrder) {
  await ElMessageBox.confirm('确认完成该工单吗？', '提示', { type: 'warning' })
  await put(`/service-orders/${row.id}/complete`)
  ElMessage.success('已完成')
  fetchOrders()
}

function handleRate(row: ServiceOrder) {
  rateData.value = { rating: row.rating, comment: row.comment }
  rateVisible.value = true
}

async function handleDetail(row: ServiceOrder) {
  const data = await get<ServiceOrder>(`/service-orders/${row.id}`)
  detailData.value = data
  detailVisible.value = true
}

onMounted(fetchOrders)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">对客服务</h2>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="工单编号 / 业主姓名"
        clearable
        style="width: 240px"
        @keyup.enter="handleSearch"
      />
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="handleSearch"
      >
        <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
      </el-select>
      <el-select
        v-model="filterType"
        placeholder="类型筛选"
        clearable
        style="width: 120px"
        @change="handleSearch"
      >
        <el-option v-for="(t, i) in typeMap" :key="i" :label="t" :value="i" />
      </el-select>
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="orderList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchOrders()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchOrders()
        }
      "
    >
      <template #type="{ row }">
        <el-tag :type="typeTagMap[row.type]" size="small">{{ typeMap[row.type] }}</el-tag>
      </template>
      <template #urgency="{ row }">
        <el-tag :type="urgencyTagMap[row.urgency]" size="small">{{
          urgencyMap[row.urgency]
        }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTagMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button v-if="row.status === 0" size="small" type="primary" @click="handleDispatch(row)"
          >派单</el-button
        >
        <el-button v-if="row.status === 1" size="small" type="success" @click="handleComplete(row)"
          >完成</el-button
        >
        <el-button v-if="row.status === 2" size="small" type="warning" @click="handleRate(row)"
          >评价</el-button
        >
        <span v-if="row.status >= 3" style="color: #909399; font-size: 12px">
          {{ row.status === 3 ? '已结束' : '已关闭' }}
        </span>
      </template>
    </PageTable>

    <!-- 派单弹窗 -->
    <el-dialog v-model="dispatchVisible" title="派单" width="480px">
      <el-form :model="dispatchForm" label-width="110px">
        <el-form-item label="责任部门" required>
          <el-select v-model="dispatchForm.department" style="width: 100%">
            <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" required>
          <el-input v-model="dispatchForm.assignee" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="期望完成时间">
          <el-date-picker
            v-model="dispatchForm.expectedTime"
            type="datetime"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm"
            placeholder="选择期望完成时间"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDispatchSubmit">确定派单</el-button>
      </template>
    </el-dialog>

    <!-- 评价弹窗 -->
    <el-dialog v-model="rateVisible" title="工单评价" width="480px">
      <el-form label-width="80px">
        <el-form-item label="评分">
          <el-rate v-if="rateData" v-model="rateData.rating" disabled />
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input v-if="rateData" v-model="rateData.comment" type="textarea" :rows="3" readonly />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rateVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="工单详情" width="640px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="工单编号" :span="2">{{
          detailData.orderNo
        }}</el-descriptions-item>
        <el-descriptions-item label="业主姓名">{{ detailData.ownerName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="typeTagMap[detailData.type]" size="small">{{
            typeMap[detailData.type]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="紧急程度">
          <el-tag :type="urgencyTagMap[detailData.urgency]" size="small">{{
            urgencyMap[detailData.urgency]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTagMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="责任部门">{{
          detailData.department || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ detailData.assignee || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{
          detailData.completeTime || '-'
        }}</el-descriptions-item>
        <el-descriptions-item label="报修内容" :span="2">{{
          detailData.content
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.rating" label="评分">
          <el-rate v-model="detailData.rating" disabled />
        </el-descriptions-item>
        <el-descriptions-item v-if="detailData.comment" label="评价" :span="2">{{
          detailData.comment
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
