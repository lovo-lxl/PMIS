<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'
import * as XLSX from 'xlsx'

const loading = ref(false)
const recordList = ref<BillingRecord[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterType = ref<string>('')
const filterStatus = ref<string>('')

// 统计
const stats = reactive({
  monthReceivable: 0,
  monthReceived: 0,
  debtTotal: 0,
  rate: 0,
})

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增收费记录')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  ownerName: '',
  roomNo: '',
  feeType: 0,
  period: '',
  receivable: 0,
  received: 0,
  payDate: '',
})

interface BillingRecord {
  id: number
  ownerName: string
  roomNo: string
  feeType: number
  period: string
  receivable: number
  received: number
  status: number
  payDate: string
  createTime: string
}

const feeTypeOptions = [
  { label: '物业费', value: 0 },
  { label: '水费', value: 1 },
  { label: '电费', value: 2 },
  { label: '停车费', value: 3 },
  { label: '其他', value: 4 },
]
const statusMap: Record<number, string> = { 0: '已缴清', 1: '部分缴纳', 2: '未缴纳' }
const statusTypeMap: Record<number, string> = { 0: 'success', 1: 'warning', 2: 'danger' }

const columns = [
  { prop: 'ownerName', label: '业主姓名', minWidth: '90' },
  { prop: 'roomNo', label: '房号', width: '90' },
  { label: '费用类型', width: '90', slot: 'feeType' },
  { prop: 'period', label: '所属周期', width: '100' },
  {
    label: '应收金额',
    width: '100',
    formatter: (r: BillingRecord) => `¥${r.receivable.toFixed(2)}`,
  },
  { label: '实收金额', width: '100', formatter: (r: BillingRecord) => `¥${r.received.toFixed(2)}` },
  { label: '状态', width: '90', slot: 'status' },
  { label: '缴费日期', width: '110', slot: 'payDate' },
  { label: '操作', width: '280', slot: 'actions', fixed: 'right' as const },
]

async function fetchStats() {
  const res = await get<{
    monthReceivable: number
    monthReceived: number
    debtTotal: number
    rate: number
  }>('/billing/stats')
  Object.assign(stats, res)
}

async function fetchList() {
  loading.value = true
  try {
    const res = await get<{ list: BillingRecord[]; total: number }>('/billing/records', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      type: filterType.value,
      status: filterStatus.value,
    })
    recordList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增收费记录'
  Object.assign(form, {
    ownerName: '',
    roomNo: '',
    feeType: 0,
    period: '',
    receivable: 0,
    received: 0,
    payDate: '',
  })
  dialogVisible.value = true
}

function handleEdit(row: BillingRecord) {
  editingId.value = row.id
  dialogTitle.value = '编辑收费记录'
  Object.assign(form, {
    ownerName: row.ownerName,
    roomNo: row.roomNo,
    feeType: row.feeType,
    period: row.period,
    receivable: row.receivable,
    received: row.received,
    payDate: row.payDate,
  })
  dialogVisible.value = true
}

async function handleDelete(row: BillingRecord) {
  await ElMessageBox.confirm(`确定删除「${row.ownerName}」的收费记录吗？`, '提示', {
    type: 'warning',
  })
  await del(`/billing/records/${row.id}`)
  ElMessage.success('删除成功')
  fetchList()
  fetchStats()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/billing/records/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/billing/records', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchList()
  fetchStats()
}

// 催缴
async function handleRemind(row: BillingRecord) {
  await ElMessageBox.confirm(`确定向「${row.ownerName}」发送催缴通知吗？`, '提示', {
    type: 'warning',
  })
  await post(`/billing/records/${row.id}/remind`)
  ElMessage.success('催缴通知已发送')
}

// 导出
function handleExport() {
  const exportData = recordList.value.map((r) => ({
    业主姓名: r.ownerName,
    房号: r.roomNo,
    费用类型: feeTypeOptions.find((f) => f.value === r.feeType)?.label || '',
    所属周期: r.period,
    应收金额: r.receivable,
    实收金额: r.received,
    状态: statusMap[r.status] || '',
    缴费日期: r.payDate || '',
  }))
  const ws = XLSX.utils.json_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '收费记录')
  XLSX.writeFile(wb, '收费记录.xlsx')
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchStats()
  fetchList()
})
</script>

<template>
  <div class="page-container">
    <div class="page-header flex-between">
      <h2 style="margin: 0">收费管理</h2>
      <div style="display: flex; gap: 8px">
        <el-button @click="handleExport">导出 Excel</el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增收费记录
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="6">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">本月应收</div>
            <div class="stat-value">¥{{ stats.monthReceivable.toFixed(2) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">本月已收</div>
            <div class="stat-value" style="color: var(--el-color-success)">
              ¥{{ stats.monthReceived.toFixed(2) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">欠费总额</div>
            <div class="stat-value" style="color: var(--el-color-danger)">
              ¥{{ stats.debtTotal.toFixed(2) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">收费率</div>
            <div class="stat-value" style="color: var(--el-color-primary)">{{ stats.rate }}%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索业主姓名/房号"
        clearable
        style="width: 220px"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select
        v-model="filterType"
        placeholder="费用类型"
        clearable
        style="width: 120px"
        @change="fetchList"
      >
        <el-option
          v-for="f in feeTypeOptions"
          :key="f.value"
          :label="f.label"
          :value="String(f.value)"
        />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchList"
      >
        <el-option label="已缴清" value="0" />
        <el-option label="部分缴纳" value="1" />
        <el-option label="未缴纳" value="2" />
      </el-select>
      <el-button type="primary" @click="fetchList">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="recordList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchList()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchList()
        }
      "
    >
      <template #feeType="{ row }">
        <el-tag size="small">{{
          feeTypeOptions.find((f) => f.value === row.feeType)?.label
        }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status] as any" size="small">
          {{ statusMap[row.status] }}
        </el-tag>
      </template>
      <template #payDate="{ row }">
        <span>{{ row.payDate || '-' }}</span>
      </template>
      <template #actions="{ row }">
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button
          size="small"
          type="warning"
          :disabled="row.status === 0"
          @click="handleRemind(row)"
          >催缴</el-button
        >
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          ownerName: [{ required: true, message: '请输入业主姓名' }],
          roomNo: [{ required: true, message: '请输入房号' }],
          period: [{ required: true, message: '请选择所属周期' }],
          receivable: [{ required: true, message: '请输入应收金额' }],
        }"
        label-width="90px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="业主姓名" prop="ownerName">
              <el-input v-model="form.ownerName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="房号" prop="roomNo">
              <el-input v-model="form.roomNo" placeholder="如 A-101" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="费用类型" prop="feeType">
              <el-select v-model="form.feeType" style="width: 100%">
                <el-option
                  v-for="f in feeTypeOptions"
                  :key="f.value"
                  :label="f.label"
                  :value="f.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属周期" prop="period">
              <el-input v-model="form.period" placeholder="如 2026-07" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="应收金额" prop="receivable">
              <el-input-number
                v-model="form.receivable"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实收金额">
              <el-input-number
                v-model="form.received"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="缴费日期">
          <el-date-picker
            v-model="form.payDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.stat-item {
  text-align: center;
  padding: 8px 0;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
}
</style>
