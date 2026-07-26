<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Equipment[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterCategory = ref('')
const filterStatus = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增设备')
const formRef = ref()
const form = reactive({
  id: 0,
  name: '',
  category: '',
  location: '',
  maintenanceDate: '',
  expireDate: '',
  remark: '',
})

const detailVisible = ref(false)
const detailData = ref<Equipment | null>(null)

interface Equipment {
  id: number
  name: string
  category: string
  location: string
  status: number
  maintenanceDate: string
  expireDate: string
  remark: string
}

const categories = ['消火栓', '灭火器', '烟感', '喷淋', '消防泵', '排烟']
const statusMap: Record<number, string> = { 0: '正常', 1: '待维保' }
const statusTypeMap: Record<number, string> = { 0: 'success', 1: 'warning' }

const columns = [
  { prop: 'name', label: '设备名称', width: '130' },
  { prop: 'category', label: '类别', width: '90' },
  { prop: 'location', label: '位置', width: '120' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'maintenanceDate', label: '维保日期', width: '110' },
  { prop: 'expireDate', label: '到期日', width: '110', slot: 'expireDate' },
  { label: '操作', width: '100', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Equipment[]; total: number }>('/security/equipment', {
      page: page.value,
      pageSize: pageSize.value,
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
    name: '',
    category: '',
    location: '',
    maintenanceDate: '',
    expireDate: '',
    remark: '',
  })
  dialogTitle.value = '新增设备'
  dialogVisible.value = true
}

function handleEdit(row: Equipment) {
  form.id = row.id
  form.name = row.name
  form.category = row.category
  form.location = row.location
  form.maintenanceDate = row.maintenanceDate
  form.expireDate = row.expireDate
  form.remark = row.remark
  dialogTitle.value = '编辑设备'
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (form.id) {
    await put('/security/equipment', { ...form })
    ElMessage.success('更新成功')
  } else {
    await post('/security/equipment', { ...form })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

function handleDetail(row: Equipment) {
  detailData.value = row
  detailVisible.value = true
}

function isExpired(date: string) {
  return new Date(date) < new Date()
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div style="display: flex; justify-content: space-between; align-items: center">
      <h2 style="margin: 0">消控设备档案</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增设备
      </el-button>
    </div>

    <div style="margin: 16px 0; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterCategory"
        placeholder="类别"
        clearable
        style="width: 140px"
        @change="fetchData"
      >
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option label="正常" :value="0" />
        <el-option label="待维保" :value="1" />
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
      <template #expireDate="{ row }">
        <span :style="{ color: isExpired(row.expireDate) ? '#f56c6c' : '' }">
          {{ row.expireDate }}
        </span>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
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
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="位置" prop="location">
              <el-input v-model="form.location" placeholder="请输入位置" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="维保日期">
              <el-date-picker
                v-model="form.maintenanceDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到期日">
              <el-date-picker
                v-model="form.expireDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="设备详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="设备名称">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="类别">{{ detailData.category }}</el-descriptions-item>
        <el-descriptions-item label="位置">{{ detailData.location }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="维保日期">
          <span :style="{ color: isExpired(detailData.expireDate) ? '#f56c6c' : '' }">
            {{ detailData.maintenanceDate || '无' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="到期日">
          <span :style="{ color: isExpired(detailData.expireDate) ? '#f56c6c' : '' }">
            {{ detailData.expireDate || '无' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          detailData.remark || '无'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
