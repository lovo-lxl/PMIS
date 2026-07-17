<script setup lang="ts" generic="T extends Record<string, unknown>">
import { ref, computed } from 'vue'

interface PageTableProps {
  columns: TableColumn<T>[]
  data: T[]
  total: number
  loading?: boolean
  page?: number
  pageSize?: number
  showSearch?: boolean
  searchPlaceholder?: string
  rowKey?: string
}

interface TableColumn<T> {
  prop?: string
  label: string
  width?: string | number
  minWidth?: string | number
  align?: 'left' | 'center' | 'right'
  fixed?: 'left' | 'right'
  sortable?: boolean | 'custom'
  formatter?: (row: T) => string
  slot?: string
}

const props = withDefaults(defineProps<PageTableProps>(), {
  loading: false,
  page: 1,
  pageSize: 10,
  showSearch: false,
  searchPlaceholder: '请输入关键字搜索',
  rowKey: 'id',
})

const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  search: [keyword: string]
  'sort-change': [sort: { prop: string; order: string }]
  'row-click': [row: T]
}>()

const currentPage = ref(props.page)
const currentPageSize = ref(props.pageSize)
const searchKeyword = ref('')

const paginationConfig = computed(() => ({
  total: props.total,
  currentPage: currentPage.value,
  pageSize: currentPageSize.value,
  pageSizes: [10, 20, 50, 100],
  layout: 'total, sizes, prev, pager, next, jumper',
}))

function handlePageChange(page: number) {
  currentPage.value = page
  emit('update:page', page)
}

function handleSizeChange(size: number) {
  currentPageSize.value = size
  emit('update:pageSize', size)
}

function handleSearch() {
  emit('search', searchKeyword.value.trim())
}

function handleSortChange(sort: { prop: string; order: string }) {
  emit('sort-change', sort)
}
</script>

<template>
  <div class="page-table">
    <!-- 搜索栏 -->
    <div v-if="showSearch" style="margin-bottom: 16px; display: flex; gap: 12px">
      <el-input
        v-model="searchKeyword"
        :placeholder="searchPlaceholder"
        clearable
        style="width: 320px"
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleSearch">
        <el-icon><Search /></el-icon>
        搜索
      </el-button>
      <slot name="toolbar" />
    </div>

    <!-- 表格 -->
    <el-table
      v-loading="loading"
      :data="data"
      :row-key="rowKey"
      stripe
      border
      style="width: 100%"
      @sort-change="handleSortChange"
      @row-click="(row: T) => emit('row-click', row)"
    >
      <el-table-column
        v-for="col in columns"
        :key="col.prop || col.label"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        :align="col.align || 'left'"
        :fixed="col.fixed"
        :sortable="col.sortable"
      >
        <template #default="{ row }">
          <slot v-if="col.slot" :name="col.slot" :row="row" />
          <span v-else-if="col.formatter">{{ col.formatter(row) }}</span>
          <span v-else>{{ col.prop ? row[col.prop] : '' }}</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="total > 0" style="margin-top: 16px; display: flex; justify-content: flex-end">
      <el-pagination
        v-bind="paginationConfig"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<style scoped>
.page-table {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}
</style>
