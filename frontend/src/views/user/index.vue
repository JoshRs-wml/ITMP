﻿<template>
  <div class="page-container">
    <el-card class="list-card">
      <div class="search-wrapper">
        <el-form :model="queryParams" inline>
          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item label="账号">
                <el-input v-model="queryParams.username" placeholder="输入账号模糊查询" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="姓名">
                <el-input v-model="queryParams.realName" placeholder="输入姓名查询" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="状态">
                <el-select v-model="queryParams.status" clearable placeholder="全部" style="width: 100%">
                  <el-option label="启用" :value="1" />
                  <el-option label="停用" :value="0" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item>
                <el-button type="primary" @click="handleQuery"><el-icon><Search /></el-icon>查询</el-button>
                <el-button type="primary" plain @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <div class="action-wrapper">
        <el-button type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>新增用户</el-button>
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
          <el-table-column prop="username" label="账号" />
          <el-table-column prop="realName" label="姓名" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column label="角色" width="140">
            <template #default="{ row }">{{ getRoleLabel(row.roleCode) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑用户' : '新增用户'" width="640px">
      <el-form :model="form" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="账号" required>
              <el-input v-model="form.username" :disabled="!!form.id" placeholder="请输入登录账号" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" required>
              <el-input v-model="form.realName" placeholder="请输入真实姓名" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="form.email" placeholder="请输入邮箱地址" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色">
              <el-select v-model="form.roleCode" style="width: 100%" placeholder="请选择角色">
                <el-option label="管理员" value="ADMIN" />
                <el-option label="产品经理" value="PM" />
                <el-option label="开发工程师" value="MEMBER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { getUserList, createUser, updateUser } from '../../api/user'

const tableData = ref([])
const tableRef = ref(null)
const selectedIds = ref([])
const dialogVisible = ref(false)

const queryParams = reactive({
  username: '',
  realName: '',
  status: null
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: null,
  username: '',
  realName: '',
  email: '',
  roleCode: 'MEMBER',
  status: 1
})

function getRoleLabel(role) {
  const map = { ADMIN: '管理员', PM: '产品经理', MEMBER: '开发工程师' }
  return map[role] || role || '-'
}

function resetForm() {
  form.id = null
  form.username = ''
  form.realName = ''
  form.email = ''
  form.roleCode = 'MEMBER'
  form.status = 1
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    resetForm()
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getUserList({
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
  queryParams.username = ''
  queryParams.realName = ''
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
  if (!form.username.trim() || !form.realName.trim()) {
    ElMessage.warning('请输入账号和姓名')
    return
  }
  if (form.id) {
    await updateUser(form.id, { ...form })
  } else {
    await createUser({ ...form })
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await loadData()
}

onMounted(() => {
  resetForm()
  loadData()
})
</script>

<style scoped>
.page-container { padding: 20px; }
.search-wrapper, .action-wrapper, .alert-wrapper, .table-wrapper { margin-bottom: 16px; }
.action-wrapper { display: flex; gap: 8px; }
.selection-alert { background-color: #e6f7ff; border: 1px solid #91d5ff; }
.alert-content { display: flex; align-items: center; color: #606266; }
.highlight { margin: 0 4px; color: #1677ff; font-weight: 600; }
.clear-btn { margin-left: 12px; }
.pagination-wrapper { display: flex; justify-content: flex-end; }
</style>
