<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Equipment[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增设备')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  name: '',
  category: '',
  location: '',
  brand: '',
  model: '',
  installDate: '',
  lastMaintainDate: '',
  status: 0,
})

interface Equipment {
  id: number
  equipNo: string
  name: string
  category: string
  location: string
  brand: string
  model: string
  installDate: string
  lastMaintainDate: string
  status: number
  createTime: string
}

const categories = ['电梯', '消防', '变配电', '空调', '给排水', '安防']
const statusMap = ['正常', '故障', '维保中']
const statusTypeMap = ['success', 'danger', 'warning']

const columns = [
  { prop: 'equipNo', label: '设备编号', width: '130' },
  { prop: 'name', label: '设备名称', minWidth: '140' },
  { prop: 'category', label: '类别', width: '80' },
  { prop: 'location', label: '位置', width: '120' },
  { prop: 'brand', label: '品牌', width: '100' },
  { prop: 'model', label: '型号', width: '100' },
  { prop: 'installDate', label: '安装日期', width: '110' },
  { prop: 'lastMaintainDate', label: '上次维保', width: '110' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '160', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Equipment[]; total: number }>('/engineering/equipment', {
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
  editingId.value = null
  dialogTitle.value = '新增设备'
  Object.assign(form, {
    name: '',
    category: '',
    location: '',
    brand: '',
    model: '',
    installDate: '',
    lastMaintainDate: '',
    status: 0,
  })
  dialogVisible.value = true
}

function handleEdit(row: Equipment) {
  editingId.value = row.id
  dialogTitle.value = '编辑设备'
  Object.assign(form, {
    name: row.name,
    category: row.category,
    location: row.location,
    brand: row.brand,
    model: row.model,
    installDate: row.installDate,
    lastMaintainDate: row.lastMaintainDate,
    status: row.status,
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (editingId.value) {
    await put(`/engineering/equipment/${editingId.value}`, { ...form })
    ElMessage.success('更新成功')
  } else {
    await post('/engineering/equipment', { ...form })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

async function handleDelete(row: Equipment) {
  await ElMessageBox.confirm(`确定删除设备「${row.name}」吗？`, '提示', { type: 'warning' })
  await del(`/engineering/equipment/${row.id}`)
  ElMessage.success('删除成功')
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
      <h2 style="margin: 0">设备档案</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增设备
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="名称/编号搜索"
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
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          name: [{ required: true, message: '请输入设备名称' }],
          category: [{ required: true, message: '请选择类别' }],
          location: [{ required: true, message: '请输入位置' }],
        }"
        label-width="100px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="位置" prop="location">
              <el-input v-model="form.location" placeholder="请输入位置" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌">
              <el-input v-model="form.brand" placeholder="请输入品牌" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="型号">
              <el-input v-model="form.model" placeholder="请输入型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="安装日期">
              <el-date-picker
                v-model="form.installDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上次维保日期">
              <el-date-picker
                v-model="form.lastMaintainDate"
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
