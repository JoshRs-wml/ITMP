﻿﻿﻿﻿﻿<template>
  <div class="page-container">
    <el-card>
      <div class="search-wrapper">
        <el-form :model="queryParams" inline>
          <el-form-item label="关键词">
            <el-input v-model="queryParams.keyword" placeholder="输入项目名称搜索" clearable style="width: 200px" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryParams.status" clearable placeholder="全部" style="width: 160px">
              <el-option label="未开始" value="INIT" />
              <el-option label="进行中" value="IN_PROGRESS" />
              <el-option label="已完成" value="DONE" />
              <el-option label="已延期" value="DELAYED" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery"><el-icon><Search /></el-icon>查询</el-button>
            <el-button type="primary" plain @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="action-wrapper">
        <el-button type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>新增项目</el-button>
      </div>

      <el-table :data="tableData" stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column label="项目名称" min-width="180">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="负责人" width="120">
          <template #default="{ row }">{{ getUserName(row.ownerId) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }"><el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" min-width="140" />
        <el-table-column prop="endTime" label="结束时间" min-width="140" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑项目' : '新增项目'" width="720px">
      <el-form :model="form" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="项目名称" required><el-input v-model="form.name" clearable /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="负责人"><el-select v-model="form.ownerId" filterable style="width: 100%"><el-option v-for="user in userOptions" :key="user.id" :label="user.realName" :value="user.id" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="开始时间"><el-date-picker v-model="form.startTime" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="结束时间"><el-date-picker v-model="form.endTime" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态"><el-select v-model="form.status" style="width: 100%"><el-option label="未开始" value="INIT" /><el-option label="进行中" value="IN_PROGRESS" /><el-option label="已完成" value="DONE" /><el-option label="已延期" value="DELAYED" /></el-select></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="submitForm">保存</el-button></template>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentProject.name || '项目详情'" size="40%">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="编号">{{ currentProject.id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ getUserName(currentProject.ownerId) }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="getStatusType(currentProject.status)">{{ getStatusLabel(currentProject.status) }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ currentProject.startTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ currentProject.endTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentProject.description || '暂无描述' }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getProjectList, getProjectDetail, createProject, updateProject } from '../../api/project'
import { getUserList } from '../../api/user'

const tableData = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentProject = ref({})
const queryParams = reactive({ keyword: '', status: null })
const pagination = reactive({ pageNum: 1, pageSize: 10, total: 0 })
const form = reactive({ id: null, name: '', ownerId: null, status: 'INIT', startTime: '', endTime: '', description: '' })

function getStatusLabel(status) {
  const map = { INIT: '未开始', IN_PROGRESS: '进行中', DONE: '已完成', DELAYED: '已延期' }
  return map[status] || status || '-'
}
function getStatusType(status) {
  const map = { INIT: 'info', IN_PROGRESS: 'primary', DONE: 'success', DELAYED: 'danger' }
  return map[status] || 'info'
}
function getUserName(id) {
  const user = userOptions.value.find(item => item.id === id)
  return user?.realName || '-'
}
function resetForm() {
  form.id = null
  form.name = ''
  form.ownerId = userOptions.value[0]?.id ?? null
  form.status = 'INIT'
  form.startTime = ''
  form.endTime = ''
  form.description = ''
}
async function loadUsers() {
  const res = await getUserList({ pageNum: 1, pageSize: 1000 })
  userOptions.value = res.data?.records || []
}
async function loadData() {
  const res = await getProjectList({ pageNum: pagination.pageNum, pageSize: pagination.pageSize, ...queryParams })
  tableData.value = res.data?.records || []
  pagination.total = Number(res.data?.total || 0)
}
function handleQuery() { pagination.pageNum = 1; loadData() }
function resetQuery() { queryParams.keyword = ''; queryParams.status = null; handleQuery() }
function handleSizeChange() { pagination.pageNum = 1; loadData() }
function openDialog(row) { if (row) Object.assign(form, row); else resetForm(); dialogVisible.value = true }
async function openDetail(row) { const res = await getProjectDetail(row.id); currentProject.value = res.data || row; detailVisible.value = true }
async function submitForm() {
  if (!form.name.trim()) { ElMessage.warning('请输入项目名称'); return }
  if (form.id) await updateProject(form.id, { ...form })
  else await createProject({ ...form })
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await loadData()
}
onMounted(async () => { await loadUsers(); resetForm(); await loadData() })
</script>

<style scoped>
.page-container { padding: 20px; }
.search-wrapper, .action-wrapper { margin-bottom: 16px; }
.action-wrapper { display: flex; gap: 8px; }
.pagination-wrapper { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>
