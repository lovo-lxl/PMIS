<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, put } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Repair[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')

const dispatchVisible = ref(false)
const dispatchRow = ref<Repair | null>(null)
const dispatchAssignee = ref('')

const detailVisible = ref(false)
const detailData = ref<Repair | null>(null)

interface Repair {
  id: number
  repairNo: string
  ownerName: string
  phone: string
  category: number
  content: string
  status: number
  assignee: string
  createTime: string
  completeTime: string
}

const categoryMap = ['水电', '门窗', '空调', '弱电', '其他']
const categoryTypeMap = ['primary', '', 'warning', 'info', 'danger']
const statusMap = ['待派单', '处理中', '已完成', '已评价']
const statusTypeMap = ['info', 'warning', 'success', '']

const columns = [
  { prop: 'repairNo', label: '报修编号', width: '140' },
  { prop: 'ownerName', label: '业主', width: '90' },
  { prop: 'phone', label: '联系电话', width: '120' },
  { label: '报修类别', width: '90', slot: 'category' },
  { prop: 'content', label: '报修内容', minWidth: '160' },
  { label: '状态', width: '90', slot: 'status' },
  { prop: 'createTime', label: '提交时间', width: '160' },
  { label: '操作', width: '180', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Repair[]; total: number }>('/engineering/repairs', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      category: filterCategory.value,
      status: filterStatus.value,
    })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleDispatch(row: Repair) {
  dispatchRow.value = row
  dispatchAssignee.value = ''
  dispatchVisible.value = true
}

async function confirmDispatch() {
  if (!dispatchAssignee.value) {
    ElMessage.warning('请选择维修人')
    return
  }
  await put(`/engineering/repairs/${dispatchRow.value!.id}/dispatch`, {
    assignee: dispatchAssignee.value,
  })
  ElMessage.success('派单成功')
  dispatchVisible.value = false
  fetchData()
}

async function handleComplete(row: Repair) {
  await ElMessageBox.confirm('确认该报修已完成？', '提示', { type: 'warning' })
  await put(`/engineering/repairs/${row.id}/complete`)
  ElMessage.success('已完成')
  fetchData()
}

function handleDetail(row: Repair) {
  detailData.value = row
  detailVisible.value = true
}

const workers = ['张师傅', '李师傅', '王师傅', '赵师傅', '刘师傅']

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">报修管理</h2>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="编号/业主搜索"
        clearable
        style="width: 200px"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterCategory"
        placeholder="报修类别"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option v-for="(c, i) in categoryMap" :key="i" :label="c" :value="i" />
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
      <template #category="{ row }">
        <el-tag :type="categoryTypeMap[row.category]" size="small">{{
          categoryMap[row.category]
        }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="statusTypeMap[row.status]" size="small">{{ statusMap[row.status] }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
        <el-button v-if="row.status === 0" size="small" type="primary" @click="handleDispatch(row)"
          >派单</el-button
        >
        <el-button v-if="row.status === 1" size="small" type="success" @click="handleComplete(row)"
          >完成</el-button
        >
      </template>
    </PageTable>

    <el-dialog v-model="dispatchVisible" title="派单" width="400px">
      <el-form label-width="80px">
        <el-form-item label="报修编号">
          <span>{{ dispatchRow?.repairNo }}</span>
        </el-form-item>
        <el-form-item label="维修人" required>
          <el-select v-model="dispatchAssignee" placeholder="请选择维修人" style="width: 100%">
            <el-option v-for="w in workers" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmDispatch">确定派单</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="报修详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="报修编号">{{ detailData.repairNo }}</el-descriptions-item>
        <el-descriptions-item label="业主">{{ detailData.ownerName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="类别">
          <el-tag :type="categoryTypeMap[detailData.category]" size="small">{{
            categoryMap[detailData.category]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTypeMap[detailData.status]" size="small">{{
            statusMap[detailData.status]
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="维修人">{{
          detailData.assignee || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{
          detailData.completeTime || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="报修内容" :span="2">{{
          detailData.content
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
