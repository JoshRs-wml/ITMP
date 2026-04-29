﻿﻿﻿﻿<template>
  <div class="page-container">
    <el-card class="list-card">
      <div class="search-wrapper">
        <el-form :model="queryParams" inline>
          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item label="关键词">
                <el-input v-model="queryParams.keyword" placeholder="输入产品名称搜索" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="状态">
                <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 100%">
                  <el-option label="启用" :value="1" />
                  <el-option label="停用" :value="0" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item>
                <el-button type="primary" @click="handleQuery">
                  <el-icon><Search /></el-icon>查询
                </el-button>
                <el-button type="primary" plain @click="resetQuery">
                  <el-icon><Refresh /></el-icon>重置
                </el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <div class="action-wrapper">
        <el-button type="primary" @click="openDialog()">
          <el-icon><Plus /></el-icon>新增产品
        </el-button>
      </div>

      <div class="alert-wrapper" v-if="selectedIds.length > 0">
        <el-alert type="info" :closable="false" class="selection-alert">
          <template #title>
            <div class="alert-content">
              <span>已选择 <span class="highlight">{{ selectedIds.length }}</span> 项</span>
              <el-button link type="primary" class="clear-btn" @click="clearSelection">清空</el-button>
            </div>
          </template>
        </el-alert>
      </div>

      <div class="table-wrapper">
        <el-table ref="tableRef" :data="tableData" stripe @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column label="产品名称" min-width="180">
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.name }}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="负责人" width="140">
            <template #default="{ row }">{{ getUserName(row.ownerId) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusLabel(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" min-width="160" />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="handleRowStatus(row, row.status === 1 ? 0 : 1)">
                  {{ row.status === 1 ? '停用' : '启用' }}
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          @current-change="loadData"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑产品' : '新增产品'" width="640px">
      <el-form :model="form" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="产品名称" required>
              <el-input v-model="form.name" placeholder="请输入产品名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="form.ownerId" filterable style="width: 100%" placeholder="请选择负责人">
                <el-option v-for="user in userOptions" :key="user.id" :label="user.realName" :value="user.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入产品描述" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentProduct.name || '产品详情'" size="40%">
      <div class="drawer-header">
        <span class="title">{{ currentProduct.name || '产品详情' }}</span>
        <el-button v-if="currentProduct.id" type="primary" plain @click="handleUpdateStatus(currentProduct.status === 1 ? 0 : 1)">
          {{ currentProduct.status === 1 ? '停用' : '启用' }}
        </el-button>
      </div>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="编号">{{ currentProduct.id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ getUserName(currentProduct.ownerId) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentProduct.status)" size="small">{{ getStatusLabel(currentProduct.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentProduct.createTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentProduct.description || '暂无描述' }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProductList, getProductDetail, createProduct, updateProduct, updateProductStatus } from '../../api/product'
import { getUserList } from '../../api/user'

const tableData = ref([])
const tableRef = ref(null)
const selectedIds = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentProduct = ref({})

const queryParams = reactive({
  keyword: '',
  status: null
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: null,
  name: '',
  ownerId: null,
  status: 1,
  description: ''
})

function getStatusLabel(status) {
  return Number(status) === 1 ? '启用' : '停用'
}

function getStatusType(status) {
  return Number(status) === 1 ? 'success' : 'info'
}

function getUserName(id) {
  const user = userOptions.value.find(item => item.id === id)
  return user?.realName || '-'
}

function resetForm() {
  form.id = null
  form.name = ''
  form.ownerId = userOptions.value[0]?.id ?? null
  form.status = 1
  form.description = ''
}

function openDialog(row) {
  if (row) {
    Object.assign(form, {
      id: row.id,
      name: row.name,
      ownerId: row.ownerId ?? userOptions.value[0]?.id ?? null,
      status: Number(row.status ?? 1),
      description: row.description || ''
    })
  } else {
    resetForm()
  }
  dialogVisible.value = true
}

async function openDetail(row) {
  const res = await getProductDetail(row.id)
  currentProduct.value = res.data || row
  detailVisible.value = true
}

async function loadUsers() {
  const res = await getUserList({ pageNum: 1, pageSize: 1000 })
  userOptions.value = res.data?.records || []
}

async function loadData() {
  const res = await getProductList({
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
    ...queryParams
  })
  tableData.value = res.data?.records || []
  pagination.total = Number(res.data?.total || 0)
}

function handleQuery() {
  pagination.pageNum = 1
  loadData()
}

function resetQuery() {
  queryParams.keyword = ''
  queryParams.status = null
  handleQuery()
}

function handleSelectionChange(selection) {
  selectedIds.value = selection.map(item => item.id)
}

function clearSelection() {
  tableRef.value?.clearSelection()
  selectedIds.value = []
}

function handleSizeChange() {
  pagination.pageNum = 1
  loadData()
}

async function submitForm() {
  if (!form.name.trim()) {
    ElMessage.warning('请输入产品名称')
    return
  }
  if (form.id) {
    await updateProduct(form.id, { ...form })
  } else {
    await createProduct({ ...form })
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await loadData()
}

async function handleUpdateStatus(status) {
  if (!currentProduct.value.id) return
  await ElMessageBox.confirm(`确认将当前产品设为${getStatusLabel(status)}吗？`, '状态确认', { type: 'warning' })
  await updateProductStatus(currentProduct.value.id, status)
  currentProduct.value.status = status
  ElMessage.success('状态已更新')
  await loadData()
}

async function handleRowStatus(row, status) {
  await ElMessageBox.confirm(`确认将产品${row.name}设为${getStatusLabel(status)}吗？`, '状态确认', { type: 'warning' })
  await updateProductStatus(row.id, status)
  ElMessage.success('状态已更新')
  await loadData()
}

onMounted(async () => {
  await loadUsers()
  resetForm()
  await loadData()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.search-wrapper,
.action-wrapper,
.alert-wrapper,
.table-wrapper {
  margin-bottom: 16px;
}

.action-wrapper {
  display: flex;
  gap: 8px;
}

.selection-alert {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
}

.alert-content {
  display: flex;
  align-items: center;
  color: #606266;
}

.highlight {
  margin: 0 4px;
  color: #1677ff;
  font-weight: 600;
}

.clear-btn {
  margin-left: 12px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
}

.action-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.title {
  font-size: 16px;
  font-weight: 600;
}
</style>
