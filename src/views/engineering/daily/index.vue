<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Daily[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterDept = ref('')
const dateRange = ref<[string, string] | null>(null)

const dialogVisible = ref(false)
const dialogTitle = ref('新增日报')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  title: '',
  date: '',
  content: '',
  plan: '',
  remark: '',
})

const detailVisible = ref(false)
const detailData = ref<Daily | null>(null)

interface Daily {
  id: number
  title: string
  author: string
  department: string
  date: string
  content: string
  plan: string
  remark: string
  status: number
  createTime: string
}

const departments = ['工程部', '秩序部', '客服部', '环境部']
const statusMap = ['草稿', '已提交']
const statusTypeMap = ['info', 'success']

const columns = [
  { prop: 'title', label: '日报标题', minWidth: '160' },
  { prop: 'author', label: '编写人', width: '90' },
  { prop: 'department', label: '部门', width: '100' },
  { prop: 'date', label: '日期', width: '110' },
  {
    prop: 'content',
    label: '工作摘要',
    minWidth: '200',
    formatter: (r: Daily) => r.content?.slice(0, 30) + (r.content?.length > 30 ? '...' : ''),
  },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '200', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Daily[]; total: number }>('/engineering/dailies', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      department: filterDept.value,
      startDate: dateRange.value?.[0] || '',
      endDate: dateRange.value?.[1] || '',
    })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增日报'
  Object.assign(form, {
    title: '',
    date: '',
    content: '',
    plan: '',
    remark: '',
  })
  dialogVisible.value = true
}

function handleEdit(row: Daily) {
  editingId.value = row.id
  dialogTitle.value = '编辑日报'
  Object.assign(form, {
    title: row.title,
    date: row.date,
    content: row.content,
    plan: row.plan,
    remark: row.remark,
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (editingId.value) {
    await put(`/engineering/dailies/${editingId.value}`, { ...form })
    ElMessage.success('更新成功')
  } else {
    await post('/engineering/dailies', { ...form })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

async function handleSubmitForm(row: Daily) {
  await ElMessageBox.confirm('提交后不可修改，确定提交？', '提示', { type: 'warning' })
  await put(`/engineering/dailies/${row.id}/submit`)
  ElMessage.success('已提交')
  fetchData()
}

function handleDetail(row: Daily) {
  detailData.value = row
  detailVisible.value = true
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">工程日报</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增日报
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="标题搜索"
        clearable
        style="width: 200px"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterDept"
        placeholder="部门筛选"
        clearable
        style="width: 140px"
        @change="fetchData"
      >
        <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 240px"
        @change="fetchData"
      />
      <el-button type="primary" @click="fetchData">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="list"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchData()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchData()
        }
      "
    >
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button v-if="row.status === 0" size="small" @click="handleEdit(row)">编辑</el-button>
        <el-button
          v-if="row.status === 0"
          size="small"
          type="primary"
          @click="handleSubmitForm(row)"
          >提交</el-button
        >
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          title: [{ required: true, message: '请输入日报标题' }],
          date: [{ required: true, message: '请选择日期' }],
        }"
        label-width="90px"
      >
        <el-form-item label="日报标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入日报标题" />
        </el-form-item>
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="工作内容">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="4"
            placeholder="请输入今日工作内容"
          />
        </el-form-item>
        <el-form-item label="明日计划">
          <el-input
            v-model="form.plan"
            type="textarea"
            :rows="3"
            placeholder="请输入明日工作计划"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="日报详情" width="600px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="标题" :span="2">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="编写人">{{ detailData.author }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailData.department }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ detailData.date }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="工作内容" :span="2">{{
          detailData.content || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="明日计划" :span="2">{{
          detailData.plan || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          detailData.remark || '无'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
