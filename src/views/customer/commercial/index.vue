<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'
import * as XLSX from 'xlsx'

const loading = ref(false)
const commercialList = ref<CommercialItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterCategory = ref('')
const filterStatus = ref<string>('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增商户')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  shopNo: '',
  shopName: '',
  merchantName: '',
  contact: '',
  phone: '',
  category: '',
  area: 0,
  rent: 0,
  status: 0,
  contractEnd: '',
})

interface CommercialItem {
  id: number
  shopNo: string
  shopName: string
  merchantName: string
  contact: string
  phone: string
  category: string
  area: number
  rent: number
  status: number
  contractEnd: string
  createTime: string
}

const categoryOptions = ['餐饮', '零售', '服务', '教育', '其他']

const columns = [
  { prop: 'shopNo', label: '商铺编号', width: '100' },
  { prop: 'shopName', label: '商铺名称', width: '120' },
  { prop: 'merchantName', label: '商户名称', width: '100' },
  { prop: 'contact', label: '联系人', width: '80' },
  { prop: 'phone', label: '联系电话', width: '130' },
  { prop: 'category', label: '业态', width: '70' },
  { prop: 'area', label: '面积', width: '70', formatter: (r: CommercialItem) => r.area + '㎡' },
  { label: '租金', width: '110', formatter: (r: CommercialItem) => '¥' + r.rent + '/月' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'contractEnd', label: '合同到期日', width: '110' },
  { label: '操作', width: '200', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: CommercialItem[]; total: number }>('/customer/commercials', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      category: filterCategory.value,
      status: filterStatus.value,
    })
    commercialList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增商户'
  Object.assign(form, {
    shopNo: '',
    shopName: '',
    merchantName: '',
    contact: '',
    phone: '',
    category: '',
    area: 0,
    rent: 0,
    status: 0,
    contractEnd: '',
  })
  dialogVisible.value = true
}

function handleEdit(row: CommercialItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑商户'
  Object.assign(form, {
    shopNo: row.shopNo,
    shopName: row.shopName,
    merchantName: row.merchantName,
    contact: row.contact,
    phone: row.phone,
    category: row.category,
    area: row.area,
    rent: row.rent,
    status: row.status,
    contractEnd: row.contractEnd,
  })
  dialogVisible.value = true
}

async function handleDelete(row: CommercialItem) {
  await ElMessageBox.confirm(`确定删除商户「${row.shopName}」吗？`, '提示', { type: 'warning' })
  await del(`/customer/commercials/${row.id}`)
  ElMessage.success('删除成功')
  fetchData()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/customer/commercials/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/customer/commercials', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

function handleExport() {
  const exportData = commercialList.value.map((r) => ({
    商铺编号: r.shopNo,
    商铺名称: r.shopName,
    商户名称: r.merchantName,
    联系人: r.contact,
    联系电话: r.phone,
    业态: r.category,
    面积: r.area + '㎡',
    租金: r.rent + '元/月',
    状态: ['营业中', '停业', '空置'][r.status],
    合同到期日: r.contractEnd,
  }))
  const ws = XLSX.utils.json_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '商户信息')
  XLSX.writeFile(wb, '商户信息.xlsx')
  ElMessage.success('导出成功')
}

const detailVisible = ref(false)
const detailData = ref<CommercialItem | null>(null)

async function handleDetail(row: CommercialItem) {
  const res = await get<CommercialItem>(`/customer/commercials/${row.id}`)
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
      <h2 style="margin: 0">商户管理</h2>
      <div style="display: flex; gap: 8px">
        <el-button @click="handleExport">导出 Excel</el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增商户
        </el-button>
      </div>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索商铺名称/商户名称"
        clearable
        style="width: 260px"
        @clear="fetchData"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterCategory"
        placeholder="业态筛选"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option label="营业中" value="0" />
        <el-option label="停业" value="1" />
        <el-option label="空置" value="2" />
      </el-select>
      <el-button type="primary" @click="fetchData">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="commercialList"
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
        <el-tag
          :type="row.status === 0 ? 'success' : row.status === 1 ? 'danger' : 'info'"
          size="small"
        >
          {{ ['营业中', '停业', '空置'][row.status] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="580px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ shopName: [{ required: true, message: '请输入商铺名称' }] }"
        label-width="100px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="商铺编号">
              <el-input v-model="form.shopNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商铺名称" prop="shopName">
              <el-input v-model="form.shopName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="商户名称">
              <el-input v-model="form.merchantName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="form.contact" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业态">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="面积">
              <el-input-number v-model="form.area" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="租金（元/月）">
              <el-input-number v-model="form.rent" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="营业中" :value="0" />
                <el-option label="停业" :value="1" />
                <el-option label="空置" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同到期日">
              <el-date-picker
                v-model="form.contractEnd"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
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

    <el-dialog v-model="detailVisible" title="商户详情" width="640px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="商铺编号">{{ detailData.shopNo }}</el-descriptions-item>
        <el-descriptions-item label="商铺名称">{{ detailData.shopName }}</el-descriptions-item>
        <el-descriptions-item label="商户名称">{{ detailData.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailData.contact }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="业态">{{ detailData.category }}</el-descriptions-item>
        <el-descriptions-item label="面积">{{ detailData.area }}㎡</el-descriptions-item>
        <el-descriptions-item label="租金">¥{{ detailData.rent }}/月</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="
              detailData.status === 0 ? 'success' : detailData.status === 1 ? 'danger' : 'info'
            "
            size="small"
          >
            {{ ['营业中', '停业', '空置'][detailData.status] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="合同到期日">{{ detailData.contractEnd }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{
          detailData.createTime
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
