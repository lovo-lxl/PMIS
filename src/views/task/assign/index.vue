<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const taskList = ref<TaskItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterStatus = ref('')

// 派发弹窗
const dispatchVisible = ref(false)
const dispatchForm = reactive({
  title: '',
  department: '',
  assignee: '',
  deadline: '',
  description: '',
  priority: 0,
})

// 反馈弹窗
const feedbackVisible = ref(false)
const feedbackId = ref<number | null>(null)
const feedbackForm = reactive({ feedback: '', images: [] as string[] })

interface TaskItem {
  id: number
  title: string
  planId: number
  planTitle: string
  department: string
  assignee: string
  status: number
  priority: number
  deadline: string
  isOverdue: boolean
  address: string
  description: string
  createTime: string
  feedback: string
  feedbackTime: string
}

const departments = ['工程部', '秩序部', '客服部', '环境部']
const statusMap = ['待接单', '进行中', '待检查', '已完成']
const priorityMap = ['普通', '紧急', '非常紧急']

const columns = [
  { prop: 'title', label: '任务标题', minWidth: '150' },
  { label: '状态', width: '90', slot: 'status' },
  { label: '优先级', width: '90', slot: 'priority' },
  { prop: 'department', label: '部门', width: '90' },
  { prop: 'assignee', label: '责任人', width: '80' },
  { prop: 'deadline', label: '截止日期', width: '110' },
  { label: '是否逾期', width: '80', slot: 'overdue' },
  { label: '操作', width: '180', slot: 'actions', fixed: 'right' as const },
]

async function fetchTasks() {
  loading.value = true
  try {
    const res = await get<{ list: TaskItem[]; total: number }>('/tasks', {
      page: page.value,
      pageSize: pageSize.value,
      status: filterStatus.value,
    })
    taskList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleDispatch() {
  Object.assign(dispatchForm, {
    title: '',
    department: '',
    assignee: '',
    deadline: '',
    description: '',
    priority: 0,
  })
  dispatchVisible.value = true
}

async function handleDispatchSubmit() {
  await post('/tasks', { ...dispatchForm })
  ElMessage.success('派发成功')
  dispatchVisible.value = false
  fetchTasks()
}

async function handleAccept(row: TaskItem) {
  await ElMessageBox.confirm('确认接单吗？', '提示')
  await put(`/tasks/${row.id}/accept`)
  ElMessage.success('已接单')
  fetchTasks()
}

function handleFeedback(row: TaskItem) {
  feedbackId.value = row.id
  feedbackForm.feedback = ''
  feedbackForm.images = []
  feedbackVisible.value = true
}

async function handleFeedbackSubmit() {
  await put(`/tasks/${feedbackId.value}/feedback`, { ...feedbackForm })
  ElMessage.success('反馈成功')
  feedbackVisible.value = false
  fetchTasks()
}

onMounted(fetchTasks)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">任务分派</h2>
      <el-button type="primary" @click="handleDispatch">
        <el-icon><Plus /></el-icon> 派发任务
      </el-button>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 130px"
        @change="fetchTasks"
      >
        <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
      </el-select>
      <el-button type="primary" @click="fetchTasks">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="taskList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchTasks()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchTasks()
        }
      "
    >
      <template #status="{ row }">
        <el-tag
          :type="
            row.status === 0
              ? 'info'
              : row.status === 1
                ? 'warning'
                : row.status === 2
                  ? ''
                  : 'success'
          "
          size="small"
          >{{ statusMap[row.status] }}</el-tag
        >
      </template>
      <template #priority="{ row }">
        <el-tag
          :type="row.priority === 0 ? '' : row.priority === 1 ? 'warning' : 'danger'"
          size="small"
        >
          {{ priorityMap[row.priority] }}
        </el-tag>
      </template>
      <template #overdue="{ row }">
        <el-tag v-if="row.isOverdue" type="danger" size="small">已逾期</el-tag>
        <span v-else style="color: #67c23a">正常</span>
      </template>
      <template #actions="{ row }">
        <el-button v-if="row.status === 0" size="small" type="success" @click="handleAccept(row)"
          >接单</el-button
        >
        <el-button v-if="row.status === 1" size="small" type="primary" @click="handleFeedback(row)"
          >反馈</el-button
        >
        <span v-if="row.status >= 2" style="color: #909399; font-size: 12px">
          {{ row.status === 2 ? '已反馈' : '已完成' }}
        </span>
      </template>
    </PageTable>

    <!-- 派发任务弹窗 -->
    <el-dialog v-model="dispatchVisible" title="派发任务" width="560px">
      <el-form :model="dispatchForm" label-width="90px">
        <el-form-item label="任务标题" required>
          <el-input v-model="dispatchForm.title" placeholder="请输入任务标题" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="责任部门">
              <el-select v-model="dispatchForm.department" style="width: 100%">
                <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人">
              <el-input v-model="dispatchForm.assignee" placeholder="请输入责任人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="优先级">
              <el-select v-model="dispatchForm.priority" style="width: 100%">
                <el-option v-for="(p, i) in priorityMap" :key="i" :label="p" :value="i" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="截止日期">
              <el-date-picker
                v-model="dispatchForm.deadline"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="任务说明">
          <el-input v-model="dispatchForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDispatchSubmit">确定派发</el-button>
      </template>
    </el-dialog>

    <!-- 反馈弹窗 -->
    <el-dialog v-model="feedbackVisible" title="任务反馈" width="560px">
      <el-form :model="feedbackForm" label-width="80px">
        <el-form-item label="反馈内容">
          <el-input
            v-model="feedbackForm.feedback"
            type="textarea"
            :rows="4"
            placeholder="请输入工作反馈"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feedbackVisible = false">取消</el-button>
        <el-button type="primary" @click="handleFeedbackSubmit">提交反馈</el-button>
      </template>
    </el-dialog>
  </div>
</template>
