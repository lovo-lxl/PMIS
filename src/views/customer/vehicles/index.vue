<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const vehicleList = ref<VehicleItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterType = ref<string>('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增车辆')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  plateNo: '',
  ownerName: '',
  roomNo: '',
  brand: '',
  color: '',
  vehicleType: 0,
  parkNo: '',
  rentStatus: 0,
  expireDate: '',
})

interface VehicleItem {
  id: number
  plateNo: string
  ownerName: string
  roomNo: string
  brand: string
  color: string
  vehicleType: number
  parkNo: string
  rentStatus: number
  expireDate: string
  createTime: string
}

const vehicleTypeOptions = [
  { label: '轿车', value: 0 },
  { label: 'SUV', value: 1 },
  { label: '货车', value: 2 },
  { label: '新能源', value: 3 },
  { label: '其他', value: 4 },
]

const rentStatusOptions = [
  { label: '已缴费', value: 0 },
  { label: '未缴费', value: 1 },
  { label: '无需月租', value: 2 },
]

const columns = [
  { prop: 'plateNo', label: '车牌号', width: '120' },
  { prop: 'ownerName', label: '车主姓名', width: '90' },
  { prop: 'roomNo', label: '房号', width: '90' },
  { prop: 'brand', label: '车辆品牌', width: '100' },
  { prop: 'color', label: '颜色', width: '70' },
  { label: '车辆类型', width: '80', slot: 'vehicleType' },
  { prop: 'parkNo', label: '车位号', width: '100' },
  { label: '月租状态', width: '100', slot: 'rentStatus' },
  { prop: 'expireDate', label: '到期日期', width: '110' },
  { label: '操作', width: '200', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: VehicleItem[]; total: number }>('/customer/vehicles', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      type: filterType.value,
    })
    vehicleList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增车辆'
  Object.assign(form, {
    plateNo: '',
    ownerName: '',
    roomNo: '',
    brand: '',
    color: '',
    vehicleType: 0,
    parkNo: '',
    rentStatus: 0,
    expireDate: '',
  })
  dialogVisible.value = true
}

function handleEdit(row: VehicleItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑车辆'
  Object.assign(form, {
    plateNo: row.plateNo,
    ownerName: row.ownerName,
    roomNo: row.roomNo,
    brand: row.brand,
    color: row.color,
    vehicleType: row.vehicleType,
    parkNo: row.parkNo,
    rentStatus: row.rentStatus,
    expireDate: row.expireDate,
  })
  dialogVisible.value = true
}

async function handleDelete(row: VehicleItem) {
  await ElMessageBox.confirm(`确定删除车辆「${row.plateNo}」吗？`, '提示', { type: 'warning' })
  await del(`/customer/vehicles/${row.id}`)
  ElMessage.success('删除成功')
  fetchData()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/customer/vehicles/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/customer/vehicles', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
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
      <h2 style="margin: 0">车辆信息</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增车辆
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索车牌号/车主"
        clearable
        style="width: 220px"
        @clear="fetchData"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterType"
        placeholder="车辆类型"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option
          v-for="item in vehicleTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-button type="primary" @click="fetchData">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="vehicleList"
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
      <template #vehicleType="{ row }">
        {{ ['轿车', 'SUV', '货车', '新能源', '其他'][row.vehicleType] }}
      </template>
      <template #rentStatus="{ row }">
        <el-tag
          :type="row.rentStatus === 0 ? 'success' : row.rentStatus === 1 ? 'danger' : 'info'"
          size="small"
        >
          {{ ['已缴费', '未缴费', '无需月租'][row.rentStatus] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="580px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ plateNo: [{ required: true, message: '请输入车牌号' }] }"
        label-width="90px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="车牌号" prop="plateNo">
              <el-input v-model="form.plateNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车主姓名">
              <el-input v-model="form.ownerName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="房号">
              <el-input v-model="form.roomNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆品牌">
              <el-input v-model="form.brand" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="颜色">
              <el-input v-model="form.color" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆类型">
              <el-select v-model="form.vehicleType" style="width: 100%">
                <el-option
                  v-for="item in vehicleTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="车位号">
              <el-input v-model="form.parkNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="月租状态">
              <el-select v-model="form.rentStatus" style="width: 100%">
                <el-option
                  v-for="item in rentStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="到期日期">
          <el-date-picker
            v-model="form.expireDate"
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
