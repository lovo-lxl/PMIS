<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const ownerList = ref<OwnerItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterRoom = ref('')
const filterOwnerType = ref<string>('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增业主')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  name: '',
  gender: 1,
  phone: '',
  roomNo: '',
  area: 0,
  moveInDate: '',
  ownerType: 0,
})

interface OwnerItem {
  id: number
  name: string
  gender: number
  phone: string
  roomNo: string
  area: number
  moveInDate: string
  ownerType: number
  status: number
  idCard: string
  workUnit: string
  createTime: string
}

const ownerTypeOptions = [
  { label: '自住', value: 0 },
  { label: '出租', value: 1 },
  { label: '空置', value: 2 },
]

const columns = [
  { prop: 'name', label: '姓名', minWidth: '80' },
  { label: '性别', width: '60', formatter: (r: OwnerItem) => (r.gender === 1 ? '男' : '女') },
  { prop: 'phone', label: '手机号', width: '130' },
  { prop: 'roomNo', label: '房号', width: '100' },
  { prop: 'area', label: '建筑面积', width: '90', formatter: (r: OwnerItem) => r.area + '㎡' },
  { prop: 'moveInDate', label: '入住日期', width: '110' },
  { label: '业主类型', width: '90', slot: 'ownerType' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '200', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: OwnerItem[]; total: number }>('/customer/owners', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      room: filterRoom.value,
      ownerType: filterOwnerType.value,
    })
    ownerList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增业主'
  Object.assign(form, {
    name: '',
    gender: 1,
    phone: '',
    roomNo: '',
    area: 0,
    moveInDate: '',
    ownerType: 0,
  })
  dialogVisible.value = true
}

function handleEdit(row: OwnerItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑业主'
  Object.assign(form, {
    name: row.name,
    gender: row.gender,
    phone: row.phone,
    roomNo: row.roomNo,
    area: row.area,
    moveInDate: row.moveInDate,
    ownerType: row.ownerType,
  })
  dialogVisible.value = true
}

async function handleDelete(row: OwnerItem) {
  await ElMessageBox.confirm(`确定删除业主「${row.name}」吗？`, '提示', { type: 'warning' })
  await del(`/customer/owners/${row.id}`)
  ElMessage.success('删除成功')
  fetchData()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/customer/owners/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/customer/owners', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

const detailVisible = ref(false)
const detailData = ref<OwnerItem | null>(null)

async function handleDetail(row: OwnerItem) {
  const res = await get<OwnerItem>(`/customer/owners/${row.id}`)
  detailData.value = res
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
      <h2 style="margin: 0">业主信息</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增业主
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索姓名/手机号"
        clearable
        style="width: 220px"
        @clear="fetchData"
        @keyup.enter="fetchData"
      />
      <el-input
        v-model="filterRoom"
        placeholder="房号搜索"
        clearable
        style="width: 140px"
        @clear="fetchData"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterOwnerType"
        placeholder="业主类型"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option
          v-for="item in ownerTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-button type="primary" @click="fetchData">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="ownerList"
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
      <template #ownerType="{ row }">
        <el-tag
          :type="row.ownerType === 0 ? 'success' : row.ownerType === 1 ? 'warning' : 'info'"
          size="small"
        >
          {{ ['自住', '出租', '空置'][row.ownerType] }}
        </el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">
          {{ row.status === 0 ? '正常' : '欠费' }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ name: [{ required: true, message: '请输入业主姓名' }] }"
        label-width="90px"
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
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="手机号">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="房号">
              <el-input v-model="form.roomNo" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="建筑面积">
              <el-input-number v-model="form.area" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入住日期">
              <el-date-picker
                v-model="form.moveInDate"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="业主类型">
          <el-select v-model="form.ownerType" style="width: 100%">
            <el-option
              v-for="item in ownerTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="业主详情" width="640px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="姓名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{
          detailData.gender === 1 ? '男' : '女'
        }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="房号">{{ detailData.roomNo }}</el-descriptions-item>
        <el-descriptions-item label="建筑面积">{{ detailData.area }}㎡</el-descriptions-item>
        <el-descriptions-item label="入住日期">{{ detailData.moveInDate }}</el-descriptions-item>
        <el-descriptions-item label="业主类型">
          <el-tag
            :type="
              detailData.ownerType === 0
                ? 'success'
                : detailData.ownerType === 1
                  ? 'warning'
                  : 'info'
            "
            size="small"
          >
            {{ ['自住', '出租', '空置'][detailData.ownerType] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailData.status === 0 ? 'success' : 'danger'" size="small">
            {{ detailData.status === 0 ? '正常' : '欠费' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ detailData.idCard }}</el-descriptions-item>
        <el-descriptions-item label="工作单位">{{ detailData.workUnit }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
