<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'
import * as XLSX from 'xlsx'

const loading = ref(false)
const checkList = ref<CheckItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterDept = ref('')
const filterStatus = ref('')

// 抽查弹窗
const inspectVisible = ref(false)
const inspectId = ref<number | null>(null)
const inspectComment = ref('')

// 退回头弹窗
const returnVisible = ref(false)
const returndId = ref<number | null>(null)
const returnComment = ref('')

interface CheckItem {
  id: number
  taskId: number
  title: string
  department: string
  assignee: string
  feedback: string
  feedbackTime: string
  inspectStatus: number
  inspectComment: string
  inspectTime: string
  returnComment: string
  returnTime: string
}

const departments = ['工程部', '秩序部', '客服部', '环境部']
const inspectStatusMap = ['待检查', '合格', '不合格', '已退回']

const columns = [
  { prop: 'title', label: '任务标题', minWidth: '150' },
  { prop: 'department', label: '部门', width: '90' },
  { prop: 'assignee', label: '责任人', width: '80' },
  { prop: 'feedback', label: '反馈内容', minWidth: '160' },
  { prop: 'feedbackTime', label: '反馈时间', width: '110' },
  { label: '检查状态', width: '90', slot: 'inspectStatus' },
  { label: '操作', width: '180', slot: 'actions', fixed: 'right' as const },
]

async function fetchChecks() {
  loading.value = true
  try {
    const res = await get<{ list: CheckItem[]; total: number }>('/checks', {
      page: page.value,
      pageSize: pageSize.value,
      department: filterDept.value,
      inspectStatus: filterStatus.value,
    })
    checkList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handlePass(row: CheckItem) {
  inspectId.value = row.id
  inspectComment.value = ''
  inspectVisible.value = true
}

async function handlePassSubmit() {
  await put(`/checks/${inspectId.value}/inspect`, { passed: true, comment: inspectComment.value })
  ElMessage.success('已标记为合格')
  inspectVisible.value = false
  fetchChecks()
}

function handleFail(row: CheckItem) {
  inspectId.value = row.id
  inspectComment.value = ''
  inspectVisible.value = true
}

async function handleFailSubmit() {
  await put(`/checks/${inspectId.value}/inspect`, { passed: false, comment: inspectComment.value })
  ElMessage.success('已标记为不合格')
  inspectVisible.value = false
  fetchChecks()
}

function handleReturn(row: CheckItem) {
  returndId.value = row.id
  returnComment.value = ''
  returnVisible.value = true
}

async function handleReturnSubmit() {
  await put(`/checks/${returndId.value}/return`, { comment: returnComment.value })
  ElMessage.success('已退回整改')
  returnVisible.value = false
  fetchChecks()
}

function handleExport() {
  const ws = XLSX.utils.json_to_sheet(checkList.value)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '检查记录')
  XLSX.writeFile(wb, '工作检查记录.xlsx')
  ElMessage.success('导出成功')
}

onMounted(fetchChecks)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">工作检查</h2>
      <el-button @click="handleExport">导出 Excel</el-button>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterDept"
        placeholder="部门筛选"
        clearable
        style="width: 140px"
        @change="fetchChecks"
      >
        <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="检查状态"
        clearable
        style="width: 130px"
        @change="fetchChecks"
      >
        <el-option v-for="(s, i) in inspectStatusMap" :key="i" :label="s" :value="i" />
      </el-select>
      <el-button type="primary" @click="fetchChecks">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="checkList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchChecks()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchChecks()
        }
      "
    >
      <template #inspectStatus="{ row }">
        <el-tag
          :type="
            row.inspectStatus === 0
              ? 'info'
              : row.inspectStatus === 1
                ? 'success'
                : row.inspectStatus === 2
                  ? 'danger'
                  : 'warning'
          "
          size="small"
          >{{ inspectStatusMap[row.inspectStatus] }}</el-tag
        >
      </template>
      <template #actions="{ row }">
        <template v-if="row.inspectStatus === 0">
          <el-button size="small" type="success" @click="handlePass(row)">合格</el-button>
          <el-button size="small" type="danger" @click="handleFail(row)">不合格</el-button>
        </template>
        <el-button
          v-if="row.inspectStatus === 2"
          size="small"
          type="warning"
          @click="handleReturn(row)"
          >退回整改</el-button
        >
        <span v-if="row.inspectStatus === 3" style="color: #909399; font-size: 12px">整改中</span>
      </template>
    </PageTable>

    <!-- 抽查意见弹窗 -->
    <el-dialog v-model="inspectVisible" title="抽查意见" width="480px">
      <el-input
        v-model="inspectComment"
        type="textarea"
        :rows="4"
        placeholder="请输入抽查意见（可选）"
      />
      <template #footer>
        <el-button @click="inspectVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePassSubmit">确认合格</el-button>
        <el-button type="danger" @click="handleFailSubmit">确认不合格</el-button>
      </template>
    </el-dialog>

    <!-- 退回头弹窗 -->
    <el-dialog v-model="returnVisible" title="退回整改" width="480px">
      <el-input v-model="returnComment" type="textarea" :rows="4" placeholder="请输入整改意见" />
      <template #footer>
        <el-button @click="returnVisible = false">取消</el-button>
        <el-button type="primary" @click="handleReturnSubmit">确认退回</el-button>
      </template>
    </el-dialog>
  </div>
</template>
