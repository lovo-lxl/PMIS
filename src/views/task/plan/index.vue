<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const planList = ref<PlanItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterDept = ref('')
const filterType = ref('')
const filterStatus = ref('')

// 弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('制定工作计划')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  title: '',
  department: '',
  type: 0,
  startDate: '',
  endDate: '',
  content: '',
})

// 版本记录弹窗
const versionVisible = ref(false)
const versions = ref<
  { id: number; version: number; changeDesc: string; operator: string; createTime: string }[]
>([])

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<PlanItem | null>(null)

interface PlanItem {
  id: number
  title: string
  department: string
  type: number
  status: number
  startDate: string
  endDate: string
  creator: string
  createTime: string
  content: string
  version: number
}

const departments = ['工程部', '秩序部', '客服部', '环境部']
const typeMap = ['周计划', '月计划', '年计划']
const statusMap = ['待下发', '进行中', '已结束']

const columns = [
  { prop: 'title', label: '计划标题', minWidth: '160' },
  { label: '类型', width: '80', formatter: (r: PlanItem) => typeMap[r.type] },
  { prop: 'department', label: '责任部门', width: '100' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'startDate', label: '开始日期', width: '110' },
  { prop: 'endDate', label: '结束日期', width: '110' },
  { prop: 'version', label: '版本', width: '60' },
  { label: '操作', width: '240', slot: 'actions', fixed: 'right' as const },
]

async function fetchPlans() {
  loading.value = true
  try {
    const res = await get<{ list: PlanItem[]; total: number }>('/plans', {
      page: page.value,
      pageSize: pageSize.value,
      department: filterDept.value,
      type: filterType.value,
      status: filterStatus.value,
    })
    planList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '制定工作计划'
  Object.assign(form, {
    title: '',
    department: '',
    type: 0,
    startDate: '',
    endDate: '',
    content: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (editingId.value) {
    await put(`/plans/${editingId.value}`, { ...form })
    ElMessage.success('更新成功')
  } else {
    await post('/plans', { ...form })
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchPlans()
}

async function handleDispatch(row: PlanItem) {
  await ElMessageBox.confirm(`确定下发计划「${row.title}」吗？`, '提示', { type: 'warning' })
  await put(`/plans/${row.id}/dispatch`)
  ElMessage.success('已下发')
  fetchPlans()
}

function handleDetail(row: PlanItem) {
  detailData.value = row
  detailVisible.value = true
}

async function handleVersions(row: PlanItem) {
  const data = await get<
    { id: number; version: number; changeDesc: string; operator: string; createTime: string }[]
  >(`/plans/${row.id}/versions`)
  versions.value = data as {
    id: number
    version: number
    changeDesc: string
    operator: string
    createTime: string
  }[]
  versionVisible.value = true
}

onMounted(fetchPlans)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">工作计划</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 制定计划
      </el-button>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterDept"
        placeholder="部门筛选"
        clearable
        style="width: 140px"
        @change="fetchPlans"
      >
        <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
      </el-select>
      <el-select
        v-model="filterType"
        placeholder="计划类型"
        clearable
        style="width: 120px"
        @change="fetchPlans"
      >
        <el-option v-for="(t, i) in typeMap" :key="i" :label="t" :value="i" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchPlans"
      >
        <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
      </el-select>
      <el-button type="primary" @click="fetchPlans">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="planList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchPlans()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchPlans()
        }
      "
    >
      <template #status="{ row }">
        <el-tag
          :type="row.status === 0 ? 'info' : row.status === 1 ? 'warning' : 'success'"
          size="small"
        >
          {{ statusMap[row.status] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button v-if="row.status === 0" size="small" type="success" @click="handleDispatch(row)"
          >下发</el-button
        >
        <el-button size="small" @click="handleVersions(row)">版本</el-button>
      </template>
    </PageTable>

    <!-- 制定/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ title: [{ required: true, message: '请输入计划标题' }] }"
        label-width="90px"
      >
        <el-form-item label="计划标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入计划标题" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="计划类型">
              <el-select v-model="form.type" style="width: 100%">
                <el-option v-for="(t, i) in typeMap" :key="i" :label="t" :value="i" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门">
              <el-select v-model="form.department" style="width: 100%">
                <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始日期">
              <el-date-picker
                v-model="form.startDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="form.endDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="计划内容">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="请输入计划内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="计划详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="标题" :span="2">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ typeMap[detailData.type] }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailData.department }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="
              detailData.status === 0 ? 'info' : detailData.status === 1 ? 'warning' : 'success'
            "
            size="small"
          >
            {{ statusMap[detailData.status] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="版本">v{{ detailData.version }}</el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ detailData.startDate }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ detailData.endDate }}</el-descriptions-item>
        <el-descriptions-item label="制定人">{{ detailData.creator }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2">{{ detailData.content }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 版本记录弹窗 -->
    <el-dialog v-model="versionVisible" title="版本记录" width="560px">
      <el-table :data="versions" size="small">
        <el-table-column prop="version" label="版本号" width="80">
          <template #default="{ row }">v{{ row.version }}</template>
        </el-table-column>
        <el-table-column prop="changeDesc" label="变更说明" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="时间" width="160" />
      </el-table>
    </el-dialog>
  </div>
</template>
