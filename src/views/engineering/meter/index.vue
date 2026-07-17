<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<MeterRecord[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterRoom = ref('')
const filterMeterType = ref('')
const dateRange = ref<[string, string] | null>(null)

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  roomNo: '',
  ownerName: '',
  meterType: 0,
  meterNo: '',
  lastReading: 0,
  currentReading: 0,
  unitPrice: 0,
  readingDate: '',
  reader: '',
})

interface MeterRecord {
  id: number
  roomNo: string
  ownerName: string
  meterType: number
  meterNo: string
  lastReading: number
  currentReading: number
  usage: number
  unitPrice: number
  amount: number
  readingDate: string
  reader: string
  status: number
  createTime: string
}

const meterTypeMap = ['水表', '电表']
const meterTypeTagMap = ['primary', 'warning']
const statusMap = ['已录入', '已确认']
const statusTypeMap = ['info', 'success']

const columns = [
  { prop: 'roomNo', label: '房号', width: '90' },
  { prop: 'ownerName', label: '业主姓名', width: '90' },
  { label: '仪表类型', width: '80', slot: 'meterType' },
  { prop: 'meterNo', label: '仪表编号', width: '120' },
  { prop: 'lastReading', label: '上次读数', width: '90' },
  { prop: 'currentReading', label: '本次读数', width: '90' },
  { prop: 'usage', label: '用量', width: '70' },
  { prop: 'unitPrice', label: '单价', width: '70' },
  { prop: 'amount', label: '金额', width: '80' },
  { prop: 'readingDate', label: '抄表日期', width: '110' },
  { prop: 'reader', label: '抄表人', width: '80' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '100', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: MeterRecord[]; total: number }>('/engineering/meters', {
      page: page.value,
      pageSize: pageSize.value,
      roomNo: filterRoom.value,
      meterType: filterMeterType.value,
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
  Object.assign(form, {
    roomNo: '',
    ownerName: '',
    meterType: 0,
    meterNo: '',
    lastReading: 0,
    currentReading: 0,
    unitPrice: 0,
    readingDate: '',
    reader: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/engineering/meters', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

async function handleConfirm(row: MeterRecord) {
  await ElMessageBox.confirm('确认该抄表记录？', '提示', { type: 'warning' })
  await put(`/engineering/meters/${row.id}/confirm`)
  ElMessage.success('已确认')
  fetchData()
}

// 用量 = 本次 - 上次，金额 = 用量 * 单价
const computedUsage = computed(() => Math.max(0, form.currentReading - form.lastReading))
const computedAmount = computed(() => (computedUsage.value * form.unitPrice).toFixed(2))
onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">水电抄表</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增抄表
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="filterRoom"
        placeholder="房号搜索"
        clearable
        style="width: 140px"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterMeterType"
        placeholder="仪表类型"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option v-for="(t, i) in meterTypeMap" :key="i" :label="t" :value="i" />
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
      <template #meterType="{ row }">
        <el-tag :type="meterTypeTagMap[row.meterType]" size="small">{{
          meterTypeMap[row.meterType]
        }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button v-if="row.status === 0" size="small" type="success" @click="handleConfirm(row)"
          >确认</el-button
        >
        <el-tag v-else size="small" type="success">已确认</el-tag>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" title="新增抄表记录" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          roomNo: [{ required: true, message: '请输入房号' }],
          meterNo: [{ required: true, message: '请输入仪表编号' }],
          currentReading: [{ required: true, message: '请输入本次读数' }],
        }"
        label-width="100px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="房号" prop="roomNo">
              <el-input v-model="form.roomNo" placeholder="如 A-101" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业主姓名">
              <el-input v-model="form.ownerName" placeholder="请输入业主姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="仪表类型">
              <el-select v-model="form.meterType" style="width: 100%">
                <el-option v-for="(t, i) in meterTypeMap" :key="i" :label="t" :value="i" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仪表编号" prop="meterNo">
              <el-input v-model="form.meterNo" placeholder="请输入仪表编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="上次读数">
              <el-input-number v-model="form.lastReading" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="本次读数" prop="currentReading">
              <el-input-number v-model="form.currentReading" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单价">
              <el-input-number
                v-model="form.unitPrice"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="用量">
              <el-input :model-value="computedUsage" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="金额">
              <el-input :model-value="computedAmount" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="抄表人">
              <el-input v-model="form.reader" placeholder="抄表人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="抄表日期">
          <el-date-picker
            v-model="form.readingDate"
            type="date"
            style="width: 100%"
            value-format="YYYY-MM-DD"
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
