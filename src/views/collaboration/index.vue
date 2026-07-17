<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filterStatus = ref('')
const filterType = ref('')

// 编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增公告')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({
  title: '',
  type: 0,
  content: '',
  status: 0,
})

interface Announcement {
  id: number
  title: string
  type: number
  department: string
  status: number
  content: string
  createTime: string
  publishTime: string
}

const typeMap = ['会议通知', '制度文件', '活动通知', '其他']
const statusMap = ['草稿', '已发布']
const typeTagMap: Record<number, string> = { 0: 'primary', 1: 'success', 2: 'warning', 3: 'info' }
const statusTagMap: Record<number, string> = { 0: 'info', 1: 'success' }

const columns = [
  { prop: 'title', label: '标题', minWidth: '200' },
  { label: '类型', width: '100', slot: 'type' },
  { prop: 'department', label: '发布部门', width: '100' },
  { label: '状态', width: '80', slot: 'status' },
  { prop: 'publishTime', label: '发布时间', width: '160' },
  { label: '操作', width: '180', slot: 'actions', fixed: 'right' as const },
]

async function fetchAnnouncements() {
  loading.value = true
  try {
    const res = await get<{ list: Announcement[]; total: number }>('/announcements', {
      page: page.value,
      pageSize: pageSize.value,
      status: filterStatus.value,
      type: filterType.value,
    })
    announcementList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增公告'
  Object.assign(form, { title: '', type: 0, content: '', status: 0 })
  dialogVisible.value = true
}

function handleEdit(row: Announcement) {
  editingId.value = row.id
  dialogTitle.value = '编辑公告'
  Object.assign(form, {
    title: row.title,
    type: row.type,
    content: row.content,
    status: row.status,
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (editingId.value) {
    await put(`/announcements/${editingId.value}`, { ...form })
    ElMessage.success('更新成功')
  } else {
    await post('/announcements', { ...form })
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchAnnouncements()
}

async function handleDelete(row: Announcement) {
  await ElMessageBox.confirm(`确定删除公告「${row.title}」吗？`, '提示', { type: 'warning' })
  await del(`/announcements/${row.id}`)
  ElMessage.success('删除成功')
  fetchAnnouncements()
}

onMounted(fetchAnnouncements)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">协同办公</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增公告
      </el-button>
    </div>

    <!-- 筛选 -->
    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-select
        v-model="filterStatus"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
        @change="fetchAnnouncements"
      >
        <el-option v-for="(s, i) in statusMap" :key="i" :label="s" :value="i" />
      </el-select>
      <el-select
        v-model="filterType"
        placeholder="类型筛选"
        clearable
        style="width: 120px"
        @change="fetchAnnouncements"
      >
        <el-option v-for="(t, i) in typeMap" :key="i" :label="t" :value="i" />
      </el-select>
      <el-button type="primary" @click="fetchAnnouncements">查询</el-button>
    </div>

    <PageTable
      :columns="columns"
      :data="announcementList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      @update:page="
        (p: number) => {
          page = p
          fetchAnnouncements()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchAnnouncements()
        }
      "
    >
      <template #type="{ row }">
        <el-tag :type="typeTagMap[row.type]" size="small">{{ typeMap[row.type] }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTagMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ title: [{ required: true, message: '请输入公告标题' }] }"
        label-width="80px"
      >
        <el-form-item label="公告标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="公告类型">
          <el-select v-model="form.type" style="width: 100%">
            <el-option v-for="(t, i) in typeMap" :key="i" :label="t" :value="i" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">草稿</el-radio>
            <el-radio :value="1">已发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="内容">
          <el-input v-model="form.content" type="textarea" :rows="6" placeholder="请输入公告内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
