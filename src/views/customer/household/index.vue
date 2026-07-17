<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'

const loading = ref(false)
const householdList = ref<HouseholdItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)
const keyword = ref('')
const filterBuilding = ref('')
const filterStatus = ref<string>('')

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  roomNo: '',
  building: '',
  unit: '',
  floor: 1,
  layout: '',
  area: 0,
  ownerName: '',
  ownerPhone: '',
  status: 0,
  moveInDate: '',
})

interface HouseholdItem {
  id: number
  roomNo: string
  building: string
  unit: string
  floor: number
  layout: string
  area: number
  ownerName: string
  ownerPhone: string
  status: number
  memberCount: number
  moveInDate: string
  createTime: string
  members: MemberItem[]
  payments: PaymentItem[]
}

interface MemberItem {
  name: string
  relation: string
  phone: string
  idCard: string
}

interface PaymentItem {
  period: string
  amount: number
  status: number
  payDate: string
}

const buildings = ['A1栋', 'A2栋', 'B1栋', 'B2栋', 'C1栋', 'C3栋']
const statusOptions = [
  { label: '已入住', value: 0 },
  { label: '未入住', value: 1 },
  { label: '出租', value: 2 },
]

const detailVisible = ref(false)
const detailData = ref<HouseholdItem | null>(null)

async function fetchData() {
  loading.value = true
  try {
    const res = await get<{ list: HouseholdItem[]; total: number }>('/customer/households', {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
      building: filterBuilding.value,
      status: filterStatus.value,
    })
    householdList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  Object.assign(form, {
    roomNo: '',
    building: '',
    unit: '',
    floor: 1,
    layout: '',
    area: 0,
    ownerName: '',
    ownerPhone: '',
    status: 0,
    moveInDate: '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value?.validate()
  await post('/customer/households', { ...form })
  ElMessage.success('新增成功')
  dialogVisible.value = false
  fetchData()
}

async function handleCardClick(row: HouseholdItem) {
  const res = await get<HouseholdItem>(`/customer/households/${row.id}`)
  detailData.value = res
  detailVisible.value = true
}

function statusText(val: number) {
  return ['已入住', '未入住', '出租'][val] || '未知'
}

function statusType(val: number) {
  return ['success', 'info', 'warning'][val] as 'success' | 'info' | 'warning'
}

onMounted(fetchData)
</script>

<template>
  <div class="page-container">
    <div
      class="page-header"
      style="display: flex; justify-content: space-between; align-items: center"
    >
      <h2 style="margin: 0">一户一档</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon> 新增档案
      </el-button>
    </div>

    <div style="margin-bottom: 16px; display: flex; gap: 12px; align-items: center">
      <el-input
        v-model="keyword"
        placeholder="搜索房号"
        clearable
        style="width: 180px"
        @clear="fetchData"
        @keyup.enter="fetchData"
      />
      <el-select
        v-model="filterBuilding"
        placeholder="楼栋筛选"
        clearable
        style="width: 140px"
        @change="fetchData"
      >
        <el-option v-for="b in buildings" :key="b" :label="b" :value="b" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="入住状态"
        clearable
        style="width: 120px"
        @change="fetchData"
      >
        <el-option
          v-for="item in statusOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-button type="primary" @click="fetchData">查询</el-button>
    </div>

    <div
      v-loading="loading"
      style="background: #fff; padding: 20px; border-radius: 4px; min-height: 400px"
    >
      <el-row :gutter="20">
        <el-col v-for="item in householdList" :key="item.id" :span="6" style="margin-bottom: 20px">
          <el-card shadow="hover" style="cursor: pointer" @click="handleCardClick(item)">
            <div style="display: flex; justify-content: space-between; align-items: flex-start">
              <div>
                <div style="font-size: 18px; font-weight: 600; color: #303133">
                  {{ item.roomNo }}
                </div>
                <div style="font-size: 13px; color: #909399; margin-top: 4px">
                  {{ item.layout }} · {{ item.area }}㎡
                </div>
              </div>
              <el-tag :type="statusType(item.status)" size="small">{{
                statusText(item.status)
              }}</el-tag>
            </div>
            <el-divider style="margin: 12px 0" />
            <div style="font-size: 14px; color: #606266">
              <div style="display: flex; justify-content: space-between; margin-bottom: 6px">
                <span>业主：{{ item.ownerName }}</span>
                <span>{{ item.building }} {{ item.unit }}</span>
              </div>
              <div style="display: flex; justify-content: space-between">
                <span>{{ item.ownerPhone }}</span>
                <el-tag type="primary" size="small">{{ item.memberCount }} 人</el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <div v-if="total > 0" style="margin-top: 16px; display: flex; justify-content: flex-end">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[12, 24, 48]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchData"
          @size-change="fetchData"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="新增房屋档案" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ roomNo: [{ required: true, message: '请输入房号' }] }"
        label-width="90px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="房号" prop="roomNo">
              <el-input v-model="form.roomNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="楼栋">
              <el-select v-model="form.building" style="width: 100%">
                <el-option v-for="b in buildings" :key="b" :label="b" :value="b" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="单元">
              <el-input v-model="form.unit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="楼层">
              <el-input-number v-model="form.floor" :min="1" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="户型">
              <el-input v-model="form.layout" placeholder="如：3室2厅" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="建筑面积">
              <el-input-number v-model="form.area" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="业主姓名">
              <el-input v-model="form.ownerName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业主电话">
              <el-input v-model="form.ownerPhone" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="入住状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入住日期">
              <el-date-picker
                v-model="form.moveInDate"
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

    <el-dialog v-model="detailVisible" title="房屋档案详情" width="700px">
      <template v-if="detailData">
        <el-descriptions :column="2" border style="margin-bottom: 20px">
          <el-descriptions-item label="房号">{{ detailData.roomNo }}</el-descriptions-item>
          <el-descriptions-item label="楼栋">{{ detailData.building }}</el-descriptions-item>
          <el-descriptions-item label="单元">{{ detailData.unit }}</el-descriptions-item>
          <el-descriptions-item label="楼层">{{ detailData.floor }}层</el-descriptions-item>
          <el-descriptions-item label="户型">{{ detailData.layout }}</el-descriptions-item>
          <el-descriptions-item label="面积">{{ detailData.area }}㎡</el-descriptions-item>
          <el-descriptions-item label="业主">{{ detailData.ownerName }}</el-descriptions-item>
          <el-descriptions-item label="业主电话">{{ detailData.ownerPhone }}</el-descriptions-item>
          <el-descriptions-item label="入住状态">
            <el-tag :type="statusType(detailData.status)" size="small">{{
              statusText(detailData.status)
            }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="入住日期">{{ detailData.moveInDate }}</el-descriptions-item>
          <el-descriptions-item label="家庭成员数"
            >{{ detailData.memberCount }}人</el-descriptions-item
          >
          <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin: 0 0 12px 0">家庭成员</h4>
        <el-table
          :data="detailData.members"
          border
          stripe
          size="small"
          style="width: 100%; margin-bottom: 20px"
        >
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="relation" label="关系" width="80" />
          <el-table-column prop="phone" label="手机号" width="140" />
          <el-table-column prop="idCard" label="身份证号" />
        </el-table>

        <h4 style="margin: 0 0 12px 0">缴费记录</h4>
        <el-table :data="detailData.payments" border stripe size="small" style="width: 100%">
          <el-table-column prop="period" label="缴费周期" width="120" />
          <el-table-column prop="amount" label="金额" width="100">
            <template #default="{ row }">¥{{ row.amount }}</template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">
                {{ row.status === 0 ? '已缴' : '欠费' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="payDate" label="缴费日期" />
        </el-table>
      </template>
    </el-dialog>
  </div>
</template>
