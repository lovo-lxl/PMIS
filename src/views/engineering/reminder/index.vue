<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Reminder[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  equipName: '',
  equipNo: '',
  category: '',
  lastDate: '',
  nextDate: '',
  department: '',
})

interface Reminder {
  id: number
  equipName: string
  equipNo: string
  category: string
  lastDate: string
  nextDate: string
  remainDays: number
  department: string
  status: number
  createTime: string
}

const categories = ['电梯', '消防', '变配电', '空调', '给排水', '安防']
const statusMap = ['正常', '临期', '逾期']
const statusTypeMap = ['success', 'warning', 'danger']

function remainDaysColor(days: number) {
  if (days <= 7) return '#f56c6c'
  if (days <= 30) return '#e6a23c'
  return '#67c23a'
}

const columns = [
  { prop: 'equipName', label: '设备名称', minWidth: '140' },
  { prop: 'equipNo', label: '设备编号', width: '130' },
  { prop: 'category', label: '类别', width: '80' },
  { prop: 'lastDate', label: '上次年检', width: '110' },
  { prop: 'nextDate', label: '下次年检', width: '110' },
  { label: '剩余天数', width: '90', slot: 'remainDays' },
  { prop: 'department', label: '责任部门', width: '100' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '120', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Reminder[]; total: number }>('/engineering/reminders', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      category: filterCategory.value,
      status: filterStatus.value,
    })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  Object.assign(form, {
    equipName: '',
    equipNo: '',
    category: '',
    lastDate: '',
    nextDate: '',
    department: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/engineering/reminders', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

async function handleComplete(row: Reminder) {
  await ElMessageBox.confirm(`确认设备「${row.equipName}」已完成年检？`, '提示', {
    type: 'warning',
  })
  await put(`/engineering/reminders/${row.id}/complete`)
  ElMessage.success('已标记年检')
  fetchData()
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">年检提醒</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增计划
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="设备名称搜索"
        clearable
        style="width: 200px"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterCategory"
        placeholder="类别筛选"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
      </el-select>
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
      <template #remainDays="{ row }">
        <span :style="{ color: remainDaysColor(row.remainDays), fontWeight: 'bold' }">
          {{ row.remainDays }} 天
        </span>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button
          size="small"
          type="primary"
          :disabled="row.status === 2"
          @click="handleComplete(row)"
          >标记年检</el-button
        >
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" title="新增年检计划" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          equipName: [{ required: true, message: '请输入设备名称' }],
          category: [{ required: true, message: '请选择类别' }],
          nextDate: [{ required: true, message: '请选择下次年检日期' }],
        }"
        label-width="110px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备名称" prop="equipName">
              <el-input v-model="form.equipName" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备编号">
              <el-input v-model="form.equipNo" placeholder="请输入设备编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门">
              <el-input v-model="form.department" placeholder="请输入责任部门" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="上次年检日期">
              <el-date-picker
                v-model="form.lastDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次年检日期" prop="nextDate">
              <el-date-picker
                v-model="form.nextDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
