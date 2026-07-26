<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Meeting[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const dateRange = ref<[string, string] | null>(null)
const filterStatus = ref('')

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  title: '',
  meetingDate: '',
  location: '',
  host: '',
  attendees: '',
  agenda: '',
})

const summaryVisible = ref(false)
const summaryForm = reactive({ id: 0, summary: '' })

const detailVisible = ref(false)
const detailData = ref<Meeting | null>(null)

interface Meeting {
  id: number
  title: string
  meetingDate: string
  location: string
  host: string
  attendees: string
  agenda: string
  summary: string
  status: number
  createTime: string
}

const statusMap: Record<number, string> = { 0: '已召开', 1: '待召开' }
const statusTypeMap: Record<number, string> = { 0: 'success', 1: 'warning' }

const columns = [
  { prop: 'title', label: '会议主题', minWidth: '180' },
  { prop: 'meetingDate', label: '会议时间', width: '110' },
  { prop: 'location', label: '地点', width: '100' },
  { prop: 'host', label: '主持人', width: '90' },
  { label: '状态', width: '80', slot: 'status' },
  { label: '操作', width: '180', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Meeting[]; total: number }>('/meetings', {
      page: page.value,
      pageSize: pageSize.value,
      startDate: dateRange.value?.[0] || '',
      endDate: dateRange.value?.[1] || '',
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
    title: '',
    meetingDate: '',
    location: '',
    host: '',
    attendees: '',
    agenda: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/meetings', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

function handleEditSummary(row: Meeting) {
  summaryForm.id = row.id
  summaryForm.summary = row.summary || ''
  summaryVisible.value = true
}

async function saveSummary() {
  await put('/meeting/summary', { ...summaryForm })
  ElMessage.success('保存成功')
  summaryVisible.value = false
  fetchData()
}

function handleDetail(row: Meeting) {
  detailData.value = row
  detailVisible.value = true
}

function handlePrint() {
  window.print()
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div style="display: flex; justify-content: space-between; align-items: center">
      <h2 style="margin: 0">会议管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增会议
      </el-button>
    </div>

    <div style="margin: 16px 0; display: flex; gap: 12px; align-items: center">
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
      <el-select
        v-model="filterStatus"
        placeholder="状态"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option label="已召开" :value="0" />
        <el-option label="待召开" :value="1" />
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
        <el-button size="small" type="primary" @click="handleEditSummary(row)">纪要</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" title="新增会议" width="620px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          title: [{ required: true, message: '请输入会议主题' }],
          meetingDate: [{ required: true, message: '请选择会议时间' }],
          location: [{ required: true, message: '请输入地点' }],
          host: [{ required: true, message: '请输入主持人' }],
        }"
        label-width="110px"
      >
        <el-form-item label="会议主题" prop="title">
          <el-input v-model="form.title" placeholder="请输入会议主题" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="会议时间" prop="meetingDate">
              <el-date-picker
                v-model="form.meetingDate"
                type="datetime"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="地点" prop="location">
              <el-input v-model="form.location" placeholder="请输入地点" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="主持人" prop="host">
              <el-input v-model="form.host" placeholder="请输入主持人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参会人员">
              <el-input v-model="form.attendees" placeholder="请输入参会人员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="会议议程">
          <el-input v-model="form.agenda" type="textarea" :rows="4" placeholder="请输入会议议程" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="summaryVisible" title="会议纪要" width="620px">
      <el-form label-width="80px">
        <el-form-item label="纪要内容">
          <el-input
            v-model="summaryForm.summary"
            type="textarea"
            :rows="8"
            placeholder="请输入会议纪要内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="summaryVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSummary">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="会议详情" width="620px">
      <template v-if="detailData">
        <el-descriptions :column="2" border style="margin-bottom: 16px">
          <el-descriptions-item label="会议主题" :span="2">{{
            detailData.title
          }}</el-descriptions-item>
          <el-descriptions-item label="会议时间">{{ detailData.meetingDate }}</el-descriptions-item>
          <el-descriptions-item label="地点">{{ detailData.location }}</el-descriptions-item>
          <el-descriptions-item label="主持人">{{ detailData.host }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
              statusMap[detailData.status]
            }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="参会人员" :span="2">{{
            detailData.attendees
          }}</el-descriptions-item>
          <el-descriptions-item label="会议议程" :span="2">{{
            detailData.agenda || '无'
          }}</el-descriptions-item>
        </el-descriptions>
        <el-card v-if="detailData.summary" shadow="hover">
          <template #header><span style="font-weight: 600">会议纪要</span></template>
          <div style="white-space: pre-wrap">{{ detailData.summary }}</div>
        </el-card>
      </template>
      <template #footer>
        <el-button type="primary" @click="handlePrint">打印</el-button>
      </template>
    </el-dialog>
  </div>
</template>
