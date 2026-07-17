<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'
import * as XLSX from 'xlsx'

const loading = ref(false)
const staffList = ref<StaffItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterDept = ref('')
const filterStatus = ref<string>('')

// 弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增人员')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  name: '',
  phone: '',
  email: '',
  department: '',
  position: '',
  role: 'employee',
  gender: 1,
  status: 1,
})

interface StaffItem {
  id: number
  name: string
  gender: number
  department: string
  position: string
  phone: string
  email: string
  role: string
  status: number
  entryDate: string
  idCard: string
  address: string
}

const columns = [
  { prop: 'name', label: '姓名', minWidth: '80' },
  { label: '性别', width: '60', formatter: (r: StaffItem) => (r.gender === 1 ? '男' : '女') },
  { prop: 'department', label: '部门', width: '100' },
  { prop: 'position', label: '职位', width: '90' },
  { prop: 'phone', label: '手机号', width: '130' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'entryDate', label: '入职日期', width: '110' },
  { label: '操作', width: '220', slot: 'actions', fixed: 'right' as const },
]

const departments = ['总经办', '工程部', '秩序部', '客服部', '环境部', '财务部']

async function fetchStaff() {
  loading.value = true
  try {
    const res = await get<{ list: StaffItem[]; total: number }>('/staff', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      department: filterDept.value,
      status: filterStatus.value,
    })
    staffList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增人员'
  Object.assign(form, {
    name: '',
    phone: '',
    email: '',
    department: '',
    position: '',
    role: 'employee',
    gender: 1,
    status: 1,
  })
  dialogVisible.value = true
}

function handleEdit(row: StaffItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑人员'
  Object.assign(form, {
    name: row.name,
    phone: row.phone,
    email: row.email,
    department: row.department,
    position: row.position,
    role: row.role,
    gender: row.gender,
    status: row.status,
  })
  dialogVisible.value = true
}

async function handleDelete(row: StaffItem) {
  await ElMessageBox.confirm(`确定删除人员「${row.name}」吗？`, '提示', { type: 'warning' })
  await del(`/staff/${row.id}`)
  ElMessage.success('删除成功')
  fetchStaff()
}

async function handleToggleStatus(row: StaffItem) {
  const action = row.status === 1 ? '离职' : '复职'
  await ElMessageBox.confirm(`确定对「${row.name}」进行${action}操作吗？`, '提示', {
    type: 'warning',
  })
  await put(`/staff/${row.id}/status`)
  ElMessage.success(action + '成功')
  fetchStaff()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/staff/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/staff', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchStaff()
}

function handleImport() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls'
  input.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const wb = XLSX.read(ev.target?.result, { type: 'binary' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const data = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[]
      ElMessage.success(`成功导入 ${data.length} 条数据`)
      fetchStaff()
    }
    reader.readAsBinaryString(file)
  }
  input.click()
}

function handleExport() {
  const ws = XLSX.utils.json_to_sheet(staffList.value)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '人员花名册')
  XLSX.writeFile(wb, '人员花名册.xlsx')
  ElMessage.success('导出成功')
}

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<StaffItem | null>(null)
function handleDetail(row: StaffItem) {
  detailData.value = row
  detailVisible.value = true
}

onMounted(fetchStaff)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">人员管理</h2>
      <div style="display: flex; gap: 8px">
        <el-button @click="handleImport">批量导入</el-button>
        <el-button @click="handleExport">导出 Excel</el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增人员
        </el-button>
      </div>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索姓名/手机号"
        clearable
        style="width: 220px"
        @clear="fetchStaff"
        @keyup.enter="fetchStaff"
      />
      <el-select
        v-model="filterDept"
        placeholder="部门筛选"
        clearable
        style="width: 140px"
        @change="fetchStaff"
      >
        <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchStaff"
      >
        <el-option label="在职" value="1" />
        <el-option label="离职" value="0" />
      </el-select>
      <el-button type="primary" @click="fetchStaff">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="staffList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchStaff()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchStaff()
        }
      "
    >
      <template #status="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
          {{ row.status === 1 ? '在职' : '离职' }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button
          size="small"
          :type="row.status === 1 ? 'warning' : 'success'"
          @click="handleToggleStatus(row)"
        >
          {{ row.status === 1 ? '离职' : '复职' }}
        </el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ name: [{ required: true, message: '请输入姓名' }] }"
        label-width="80px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-radio-group v-model="form.gender">
                <el-radio :value="1">男</el-radio>
                <el-radio :value="0">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部门">
              <el-select v-model="form.department" style="width: 100%">
                <el-option v-for="d in departments" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位">
              <el-input v-model="form.position" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="角色">
          <el-select v-model="form.role" style="width: 100%">
            <el-option label="超级管理员" value="super_admin" />
            <el-option label="项目负责人" value="project_manager" />
            <el-option label="部门主管" value="dept_manager" />
            <el-option label="一线员工" value="employee" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 人员详情弹窗 -->
    <el-dialog v-model="detailVisible" title="人员详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="姓名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{
          detailData.gender === 1 ? '男' : '女'
        }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailData.department }}</el-descriptions-item>
        <el-descriptions-item label="职位">{{ detailData.position }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detailData.email }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ detailData.role }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailData.status === 1 ? 'success' : 'info'" size="small">
            {{ detailData.status === 1 ? '在职' : '离职' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="入职日期">{{ detailData.entryDate }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ detailData.idCard }}</el-descriptions-item>
        <el-descriptions-item label="住址" :span="2">{{ detailData.address }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
