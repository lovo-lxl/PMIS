<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const activeTab = ref('files')

const files = ref<{ id: number; fileName: string; category: string; publishTime: string }[]>([])
const notices = ref<
  { id: number; title: string; trainDate: string; status: string; lecturer: string }[]
>([])

const records = ref<Record[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const dialogVisible = ref(false)
const formRef = ref()
const form = ref({ topic: '', lecturer: '', participants: 0, trainDate: '', remark: '' })

interface Record {
  id: number
  topic: string
  lecturer: string
  participants: number
  trainDate: string
  remark: string
}

const recordColumns = [
  { prop: 'topic', label: '培训主题', width: '180' },
  { prop: 'lecturer', label: '讲师', width: '100' },
  { prop: 'participants', label: '参加人数', width: '90' },
  { prop: 'trainDate', label: '培训日期', width: '110' },
  { label: '操作', width: '80', slot: 'actions' },
]

async function fetchFiles() {
  const res = await get<typeof files.value>('/training/files')
  files.value = res
}

async function fetchNotices() {
  const res = await get<typeof notices.value>('/training/notices')
  notices.value = res
}

async function fetchRecords() {
  loading.value = true
  try {
    const res = await get<{ list: Record[]; total: number }>('/training/records', {
      page: page.value,
      pageSize: pageSize.value,
    })
    records.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleTabChange(tab: string) {
  activeTab.value = tab
  if (tab === 'files' && files.value.length === 0) fetchFiles()
  else if (tab === 'notices' && notices.value.length === 0) fetchNotices()
  else if (tab === 'records') fetchRecords()
}

function handleAdd() {
  form.value = { topic: '', lecturer: '', participants: 0, trainDate: '', remark: '' }
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/training/records', { ...form.value })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchRecords()
}

onMounted(() => fetchFiles())
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">学习培训</h2>
      <el-button v-if="activeTab === 'records'" type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增记录
      </el-button>
    </div>

    <el-tabs v-model="activeTab" style="margin-top: 16px" @tab-change="handleTabChange">
      <el-tab-pane label="文件公告" name="files">
        <el-table :data="files" stripe border style="width: 100%">
          <el-table-column prop="fileName" label="文件名称" />
          <el-table-column prop="category" label="分类" width="100" />
          <el-table-column prop="publishTime" label="发布时间" width="120" />
          <el-table-column label="操作" width="100">
            <template #default>
              <el-button size="small" type="primary">下载</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="培训通知" name="notices">
        <el-table :data="notices" stripe border style="width: 100%">
          <el-table-column prop="title" label="通知标题" />
          <el-table-column prop="lecturer" label="讲师" width="100" />
          <el-table-column prop="trainDate" label="培训日期" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag
                :type="
                  row.status === '已完成' ? 'success' : row.status === '进行中' ? 'warning' : 'info'
                "
                size="small"
              >
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="培训记录" name="records">
        <PageTable
          :columns="recordColumns"
          :data="records"
          :total="total"
          :loading="loading"
          :page="page"
          :page-size="pageSize"
          @update:page="
            (p: number) => {
              page = p
              fetchRecords()
            }
          "
          @update:page-size="
            (s: number) => {
              pageSize = s
              fetchRecords()
            }
          "
        />
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dialogVisible" title="新增培训记录" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          topic: [{ required: true, message: '请输入培训主题' }],
          lecturer: [{ required: true, message: '请输入讲师' }],
          trainDate: [{ required: true, message: '请选择培训日期' }],
        }"
        label-width="110px"
      >
        <el-form-item label="培训主题" prop="topic">
          <el-input v-model="form.topic" placeholder="请输入培训主题" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="讲师" prop="lecturer">
              <el-input v-model="form.lecturer" placeholder="请输入讲师" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参加人数">
              <el-input-number v-model="form.participants" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="培训日期" prop="trainDate">
          <el-date-picker
            v-model="form.trainDate"
            type="date"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
