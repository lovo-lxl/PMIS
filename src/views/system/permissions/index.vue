<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post, put, del } from '@/utils/request'
import PageTable from '@/components/common/PageTable.vue'

const loading = ref(false)
const roleList = ref<RoleItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

// 弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const editingId = ref<number | null>(null)
const formRef = ref()
const form = reactive({ name: '', description: '' })

// 权限分配弹窗
const permDialogVisible = ref(false)
const permRoleName = ref('')
const permTreeData = ref<PermNode[]>([])
const defaultExpandedKeys = ref<number[]>([])

interface RoleItem {
  id: number
  name: string
  code: string
  description: string
  userCount: number
  createTime: string
}
interface PermNode {
  id: number
  label: string
  permission?: string
  children?: PermNode[]
}

const columns = [
  { prop: 'id', label: 'ID', width: '60' },
  { prop: 'name', label: '角色名称', minWidth: '120' },
  { prop: 'code', label: '编码', width: '140' },
  { prop: 'description', label: '描述', minWidth: '180' },
  { prop: 'userCount', label: '用户数', width: '80' },
  { label: '操作', width: '280', slot: 'actions', fixed: 'right' as const },
]

async function fetchRoles() {
  loading.value = true
  try {
    const res = await get<{ list: RoleItem[]; total: number }>('/roles', {
      page: page.value,
      pageSize: pageSize.value,
    })
    roleList.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  dialogTitle.value = '新增角色'
  form.name = ''
  form.description = ''
  dialogVisible.value = true
}

function handleEdit(row: RoleItem) {
  editingId.value = row.id
  dialogTitle.value = '编辑角色'
  form.name = row.name
  form.description = row.description
  dialogVisible.value = true
}

async function handleDelete(row: RoleItem) {
  await ElMessageBox.confirm(`确定删除角色「${row.name}」吗？`, '提示', { type: 'warning' })
  await del(`/roles/${row.id}`)
  ElMessage.success('删除成功')
  fetchRoles()
}

async function handleSubmit() {
  await formRef.value?.validate()
  if (editingId.value) {
    await put(`/roles/${editingId.value}`, { name: form.name, description: form.description })
    ElMessage.success('更新成功')
  } else {
    await post('/roles', { name: form.name, description: form.description })
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchRoles()
}

async function handlePermission(row: RoleItem) {
  permRoleName.value = row.name
  const tree = await get<PermNode[]>('/roles/permissions')
  permTreeData.value = tree
  defaultExpandedKeys.value = tree.map((n) => n.id)
  permDialogVisible.value = true
}

function handlePermSave() {
  ElMessage.success('权限已保存（Mock 模式）')
  permDialogVisible.value = false
}

onMounted(fetchRoles)
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <h2 style="margin: 0">权限管理</h2>
    </div>

    <PageTable
      :columns="columns"
      :data="roleList"
      :total="total"
      :loading="loading"
      :page="page"
      :page-size="pageSize"
      show-search
      search-placeholder="搜索角色名称"
      @update:page="
        (p: number) => {
          page = p
          fetchRoles()
        }
      "
      @update:page-size="
        (s: number) => {
          pageSize = s
          fetchRoles()
        }
      "
      @search="fetchRoles"
    >
      <template #toolbar>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增角色
        </el-button>
      </template>
      <template #actions="{ row }">
        <el-button size="small" @click="handleEdit(row)">编辑</el-button>
        <el-button size="small" type="warning" @click="handlePermission(row)">权限</el-button>
        <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </PageTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="{ name: [{ required: true, message: '请输入角色名称' }] }"
        label-width="80px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 权限分配弹窗 -->
    <el-dialog v-model="permDialogVisible" :title="`权限分配 - ${permRoleName}`" width="560px">
      <el-tree
        :data="permTreeData"
        show-checkbox
        node-key="id"
        :default-expanded-keys="defaultExpandedKeys"
        :props="{ label: 'label', children: 'children' }"
      />
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePermSave">保存权限</el-button>
      </template>
    </el-dialog>
  </div>
</template>
