<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Inspection[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterArea = ref('')
const filterStatus = ref('')
const dateRange = ref<[string, string] | null>(null)

const dialogVisible = ref(false)
const dialogTitle = ref('新增巡检记录')
const formRef = ref()
const form = reactive({
  area: '',
  inspector: '',
  inspectionDate: '',
  content: '',
  remark: '',
})

const detailVisible = ref(false)
const detailData = ref<Inspection | null>(null)

interface Inspection {
  id: number
  inspectionNo: string
  area: string
  inspector: string
  inspectionDate: string
  status: number
  content: string
  remark: string
  createTime: string
}

const areas = ['A栋', 'B栋', 'C栋', '设备层', '地下室', '园区']
const statusMap = ['待巡检', '已巡检', '异常']
const statusTypeMap = ['info', 'success', 'danger']

const columns = [
  { prop: 'inspectionNo', label: '巡检编号', width: '140' },
  { prop: 'area', label: '巡检区域', width: '110' },
  { prop: 'inspector', label: '巡检人', width: '90' },
  { prop: 'inspectionDate', label: '巡检日期', width: '110' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '100', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Inspection[]; total: number }>('/engineering/inspections', {
      page: page.value,
      pageSize: pageSize.value,
      area: filterArea.value,
      status: filterStatus.value,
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
    area: '',
    inspector: '',
    inspectionDate: '',
    content: '',
    remark: '',
  })
  dialogTitle.value = '新增巡检记录'
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/engineering/inspections', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

function handleDetail(row: Inspection) {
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
      <h2 style="margin: 0">巡检记录</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增巡检
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterArea"
        placeholder="巡检区域"
        clearable
        style="width: 140px"
        @change="fetchData"
      >
        <el-option v-for="a in areas" :key="a" :label="a" :value="a" />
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
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          area: [{ required: true, message: '请选择巡检区域' }],
          inspector: [{ required: true, message: '请输入巡检人' }],
          inspectionDate: [{ required: true, message: '请选择巡检日期' }],
        }"
        label-width="100px"
      >
        <el-form-item label="巡检区域" prop="area">
          <el-select v-model="form.area" style="width: 100%">
            <el-option v-for="a in areas" :key="a" :label="a" :value="a" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="巡检人" prop="inspector">
              <el-input v-model="form.inspector" placeholder="请输入巡检人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="巡检日期" prop="inspectionDate">
              <el-date-picker
                v-model="form.inspectionDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="巡检内容">
          <el-input v-model="form.content" type="textarea" :rows="3" placeholder="请输入巡检内容" />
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

    <el-dialog v-model="detailVisible" title="巡检详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="巡检编号">{{ detailData.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="巡检区域">{{ detailData.area }}</el-descriptions-item>
        <el-descriptions-item label="巡检人">{{ detailData.inspector }}</el-descriptions-item>
        <el-descriptions-item label="巡检日期">{{
          detailData.inspectionDate
        }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="巡检内容" :span="2">{{
          detailData.content || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          detailData.remark || '无'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
