<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Patrol[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterArea = ref('')
const filterStatus = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('新增巡逻记录')
const formRef = ref()
const form = reactive({
  area: '',
  patrolPerson: '',
  patrolDate: '',
  content: '',
  remark: '',
})

const reportVisible = ref(false)
const reportForm = reactive({
  patrolId: 0,
  problem: '',
})

const detailVisible = ref(false)
const detailData = ref<Patrol | null>(null)

interface Patrol {
  id: number
  patrolNo: string
  area: string
  patrolPerson: string
  patrolDate: string
  status: number
  content: string
  remark: string
  createTime: string
}

const areas = ['A栋', 'B栋', 'C栋', '设备层', '地下室', '园区']
const statusMap: Record<number, string> = { 0: '待巡逻', 1: '已巡逻', 2: '异常' }
const statusTypeMap: Record<number, string> = { 0: 'info', 1: 'success', 2: 'danger' }

const columns = [
  { prop: 'patrolNo', label: '巡逻编号', width: '150' },
  { prop: 'area', label: '区域', width: '100' },
  { prop: 'patrolPerson', label: '巡逻人', width: '90' },
  { prop: 'patrolDate', label: '巡逻日期', width: '110' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '140', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Patrol[]; total: number }>('/security/patrols', {
      page: page.value,
      pageSize: pageSize.value,
      area: filterArea.value,
      status: filterStatus.value,
    })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  Object.assign(form, { area: '', patrolPerson: '', patrolDate: '', content: '', remark: '' })
  dialogTitle.value = '新增巡逻记录'
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/security/patrols', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

function handleReport(row: Patrol) {
  reportForm.patrolId = row.id
  reportForm.problem = ''
  reportVisible.value = true
}

async function submitReport() {
  if (!reportForm.problem) {
    ElMessage.warning('请填写问题描述')
    return
  }
  await post('/security/patrol-report', { ...reportForm })
  ElMessage.success('问题上报成功')
  reportVisible.value = false
  fetchData()
}

function handleDetail(row: Patrol) {
  detailData.value = row
  detailVisible.value = true
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div style="display: flex; justify-content: space-between; align-items: center">
      <h2 style="margin: 0">巡逻记录</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增巡逻
      </el-button>
    </div>

    <div style="margin: 16px 0; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterArea"
        placeholder="区域"
        clearable
        style="width: 140px"
        @change="fetchData"
      >
        <el-option v-for="a in areas" :key="a" :label="a" :value="a" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option label="待巡逻" :value="0" />
        <el-option label="已巡逻" :value="1" />
        <el-option label="异常" :value="2" />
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
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button v-if="row.status === 2" size="small" type="warning" @click="handleReport(row)"
          >上报</el-button
        >
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          area: [{ required: true, message: '请选择区域' }],
          patrolPerson: [{ required: true, message: '请输入巡逻人' }],
          patrolDate: [{ required: true, message: '请选择日期' }],
        }"
        label-width="100px"
      >
        <el-form-item label="区域" prop="area">
          <el-select v-model="form.area" style="width: 100%">
            <el-option v-for="a in areas" :key="a" :label="a" :value="a" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="巡逻人" prop="patrolPerson">
              <el-input v-model="form.patrolPerson" placeholder="请输入巡逻人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="巡逻日期" prop="patrolDate">
              <el-date-picker
                v-model="form.patrolDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="巡逻内容">
          <el-input v-model="form.content" type="textarea" :rows="3" placeholder="请输入巡逻内容" />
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

    <el-dialog v-model="reportVisible" title="问题上报" width="480px">
      <el-form label-width="80px">
        <el-form-item label="问题描述">
          <el-input
            v-model="reportForm.problem"
            type="textarea"
            :rows="4"
            placeholder="请描述巡逻过程中发现的问题"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reportVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReport">确认上报</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="巡逻详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="巡逻编号">{{ detailData.patrolNo }}</el-descriptions-item>
        <el-descriptions-item label="区域">{{ detailData.area }}</el-descriptions-item>
        <el-descriptions-item label="巡逻人">{{ detailData.patrolPerson }}</el-descriptions-item>
        <el-descriptions-item label="巡逻日期">{{ detailData.patrolDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="巡逻内容" :span="2">{{
          detailData.content || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          detailData.remark || '无'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
