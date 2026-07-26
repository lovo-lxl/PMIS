<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const list = ref<Daily[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const dateRange = ref<[string, string] | null>(null)

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  reportDate: '',
  team: '',
  patrolCount: 0,
  rectificationCount: 0,
  handover: '',
  dutyPerson: '',
  remark: '',
})

const detailVisible = ref(false)
const detailData = ref<Daily | null>(null)

interface Daily {
  id: number
  reportDate: string
  team: string
  patrolCount: number
  rectificationCount: number
  handover: string
  dutyPerson: string
  remark: string
}

const teams = ['早班', '中班', '晚班']

const columns = [
  { prop: 'reportDate', label: '日期', width: '110' },
  { prop: 'team', label: '班组', width: '80' },
  { prop: 'patrolCount', label: '巡逻次数', width: '90' },
  { prop: 'rectificationCount', label: '整改数', width: '80' },
  { prop: 'dutyPerson', label: '值班人员', width: '100' },
  { label: '操作', width: '100', slot: 'actions', fixed: 'right' as const },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: Daily[]; total: number }>('/security/dailies', {
      page: page.value,
      pageSize: pageSize.value,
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
    reportDate: '',
    team: '',
    patrolCount: 0,
    rectificationCount: 0,
    handover: '',
    dutyPerson: '',
    remark: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/security/dailies', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

function handleDetail(row: Daily) {
  detailData.value = row
  detailVisible.value = true
}

function handleExport() {
  const header = '日期,班组,巡逻次数,整改数,值班人员,交接班记录\n'
  const rows = list.value
    .map(
      (r) =>
        `${r.reportDate},${r.team},${r.patrolCount},${r.rectificationCount},${r.dutyPerson},${r.handover}`,
    )
    .join('\n')
  const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `秩序日报_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div style="display: flex; justify-content: space-between; align-items: center">
      <h2 style="margin: 0">秩序日报</h2>
      <div>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon> 导出
        </el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增日报
        </el-button>
      </div>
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
      <template #actions="{ row }">
        <el-button size="small" @click="handleDetail(row)">详情</el-button>
      </template>
    </PageTable>

    <el-dialog v-model="dialogVisible" title="新增日报" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{
          reportDate: [{ required: true, message: '请选择日期' }],
          team: [{ required: true, message: '请选择班组' }],
          dutyPerson: [{ required: true, message: '请输入值班人员' }],
        }"
        label-width="110px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="日期" prop="reportDate">
              <el-date-picker
                v-model="form.reportDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班组" prop="team">
              <el-select v-model="form.team" style="width: 100%">
                <el-option v-for="t in teams" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="巡逻次数">
              <el-input-number v-model="form.patrolCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整改数">
              <el-input-number v-model="form.rectificationCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="值班人员" prop="dutyPerson">
          <el-input v-model="form.dutyPerson" placeholder="请输入值班人员" />
        </el-form-item>
        <el-form-item label="交接班记录">
          <el-input
            v-model="form.handover"
            type="textarea"
            :rows="3"
            placeholder="请输入交接班记录"
          />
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

    <el-dialog v-model="detailVisible" title="日报详情" width="560px">
      <el-descriptions v-if="detailData" :column="2" border>
        <el-descriptions-item label="日期">{{ detailData.reportDate }}</el-descriptions-item>
        <el-descriptions-item label="班组">{{ detailData.team }}</el-descriptions-item>
        <el-descriptions-item label="巡逻次数">{{ detailData.patrolCount }}</el-descriptions-item>
        <el-descriptions-item label="整改数">{{
          detailData.rectificationCount
        }}</el-descriptions-item>
        <el-descriptions-item label="值班人员">{{ detailData.dutyPerson }}</el-descriptions-item>
        <el-descriptions-item label="交接班记录" :span="2">{{
          detailData.handover || '无'
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          detailData.remark || '无'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
