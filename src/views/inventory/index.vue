<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const itemList = ref<InventoryItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterCategory = ref('')
const filterStatus = ref<string>('')

// 统计
const stats = reactive({
  totalItems: 0,
  totalValue: 0,
  lowStockCount: 0,
})

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增物资')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  name: '',
  category: '',
  spec: '',
  unit: '',
  price: 0,
  warningThreshold: 10,
})

// 入库/出库弹窗
const stockDialogVisible = ref(false)
const stockDialogType = ref<'in' | 'out'>('in')
const stockItemId = ref(0)
const stockForm = reactive({ quantity: 1, remark: '' })
const stockFormRef = ref()

interface InventoryItem {
  id: number
  name: string
  itemNo: string
  category: string
  spec: string
  unit: string
  quantity: number
  price: number
  totalPrice: number
  warningThreshold: number
  status: number
  createTime: string
}

const categoryOptions = ['保洁', '维修', '办公', '安防', '消防']
const unitOptions = ['个', '箱', '瓶', '套', '把', '桶', '根', '卷', '包', '盒']
const statusMap: Record<number, string> = { 0: '充足', 1: '不足', 2: '短缺' }
const statusTypeMap: Record<number, string> = { 0: 'success', 1: 'warning', 2: 'danger' }

const columns = [
  { prop: 'name', label: '物资名称', minWidth: '120' },
  { prop: 'itemNo', label: '编号', width: '100' },
  { label: '类别', width: '80', slot: 'category' },
  { prop: 'spec', label: '规格', width: '80' },
  { prop: 'unit', label: '单位', width: '60' },
  { label: '库存数量', width: '90', slot: 'quantity' },
  { label: '单价', width: '90', formatter: (r: InventoryItem) => `¥${r.price.toFixed(2)}` },
  {
    label: '库存金额',
    width: '100',
    formatter: (r: InventoryItem) => `¥${r.totalPrice.toFixed(2)}`,
  },
  { prop: 'warningThreshold', label: '预警阈值', width: '90' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '300', slot: 'actions', fixed: 'right' as const },
]

async function fetchStats() {
  const res = await get<{ totalItems: number; totalValue: number; lowStockCount: number }>(
    '/inventory/stats',
  )
  Object.assign(stats, res)
}

async function fetchList() {
  loading.value = true
  try {
    const res = await get<{ list: InventoryItem[]; total: number }>('/inventory/items', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      category: filterCategory.value,
      status: filterStatus.value,
    })
    itemList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增物资'
  Object.assign(form, {
    name: '',
    category: '',
    spec: '',
    unit: '',
    price: 0,
    warningThreshold: 10,
  })
  dialogVisible.value = true
}

function handleEdit(row: InventoryItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑物资'
  Object.assign(form, {
    name: row.name,
    category: row.category,
    spec: row.spec,
    unit: row.unit,
    price: row.price,
    warningThreshold: row.warningThreshold,
  })
  dialogVisible.value = true
}

async function handleDelete(row: InventoryItem) {
  await ElMessageBox.confirm(`确定删除物资「${row.name}」吗？`, '提示', { type: 'warning' })
  await del(`/inventory/items/${row.id}`)
  ElMessage.success('删除成功')
  fetchList()
  fetchStats()
}

async function handleSubmit() {
  await formRef.value?.validate()
  const data = { ...form }
  if (editingId.value) {
    await put(`/inventory/items/${editingId.value}`, data)
    ElMessage.success('更新成功')
  } else {
    await post('/inventory/items', data)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchList()
  fetchStats()
}

// 入库/出库
function handleStockIn(row: InventoryItem) {
  stockDialogType.value = 'in'
  stockItemId.value = row.id
  stockForm.quantity = 1
  stockForm.remark = ''
  stockDialogVisible.value = true
}

function handleStockOut(row: InventoryItem) {
  stockDialogType.value = 'out'
  stockItemId.value = row.id
  stockForm.quantity = 1
  stockForm.remark = ''
  stockDialogVisible.value = true
}

async function handleStockSubmit() {
  await stockFormRef.value?.validate()
  const url = `/inventory/items/${stockItemId.value}/${stockDialogType.value === 'in' ? 'stock-in' : 'stock-out'}`
  await put(url, { quantity: stockForm.quantity, remark: stockForm.remark })
  ElMessage.success(`${stockDialogType.value === 'in' ? '入库' : '出库'}成功`)
  stockDialogVisible.value = false
  fetchList()
  fetchStats()
}

function isLowStock(item: InventoryItem): boolean {
  return item.quantity <= item.warningThreshold && item.status !== 0
}

onMounted(() => {
  fetchStats()
  fetchList()
})
</script>

<template>
  <div class="page-container">
    <div class="page-header flex-between">
      <h2 style="margin: 0">库存管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增物资
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :span="8">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">物资总数</div>
            <div class="stat-value">{{ stats.totalItems }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">库存总价值</div>
            <div class="stat-value">¥{{ stats.totalValue.toFixed(2) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <div class="stat-item">
            <div class="stat-label">低库存预警数</div>
            <div class="stat-value" style="color: var(--el-color-danger)">
              {{ stats.lowStockCount }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索名称/编号"
        clearable
        style="width: 220px"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select
        v-model="filterCategory"
        placeholder="类别筛选"
        clearable
        style="width: 120px"
        @change="fetchList"
      >
        <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchList"
      >
        <el-option label="充足" :value="'0'" />
        <el-option label="不足" :value="'1'" />
        <el-option label="短缺" :value="'2'" />
      </el-select>
      <el-button type="primary" @click="fetchList">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="itemList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchList()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchList()
        }
      "
    >
      <template #category="{ row }">
        <el-tag size="small">{{ row.category }}</el-tag>
      </template>
      <template #quantity="{ row }">
        <span
          :style="isLowStock(row) ? { color: 'var(--el-color-danger)', fontWeight: 'bold' } : {}"
        >
          {{ row.quantity }}
        </span>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status] as any" size="small">
          {{ statusMap[row.status] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" @click="handleStockIn(row)">入库</el-button>
        <el-button size="small" :disabled="row.quantity === 0" @click="handleStockOut(row)"
          >出库</el-button
        >
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          name: [{ required: true, message: '请输入物资名称' }],
          category: [{ required: true, message: '请选择类别' }],
          price: [{ required: true, message: '请输入单价' }],
        }"
        label-width="100px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="物资名称" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="规格">
              <el-input v-model="form.spec" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位">
              <el-select v-model="form.unit" style="width: 100%">
                <el-option v-for="u in unitOptions" :key="u" :label="u" :value="u" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="单价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预警阈值">
              <el-input-number v-model="form.warningThreshold" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 入库/出库弹窗 -->
    <el-dialog
      v-model="stockDialogVisible"
      :title="stockDialogType === 'in' ? '入库' : '出库'"
      width="420px"
    >
      <el-form ref="stockFormRef" :model="stockForm" label-width="80px">
        <el-form-item
          label="数量"
          prop="quantity"
          :rules="[
            { required: true, message: '请输入数量' },
            { type: 'number', min: 1, message: '数量必须大于0' },
          ]"
        >
          <el-input-number v-model="stockForm.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="stockForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleStockSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.stat-item {
  text-align: center;
  padding: 8px 0;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}
</style>
