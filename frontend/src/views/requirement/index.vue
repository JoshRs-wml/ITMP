﻿﻿﻿﻿﻿﻿<template>
  <div class="page-container">
    <el-card class="list-card">
      <div class="search-wrapper">
        <el-form :model="queryParams" inline>
          <el-form-item label="关键词">
            <el-input v-model="queryParams.keyword" placeholder="输入需求标题搜索" clearable style="width: 200px" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryParams.status" clearable placeholder="全部" style="width: 180px">
              <el-option label="草稿" value="DRAFT" />
              <el-option label="待评审" value="PENDING_REVIEW" />
              <el-option label="待启动" value="APPROVED" />
              <el-option label="开发中" value="IN_DEV" />
              <el-option label="待发版" value="DONE" />
              <el-option label="已发布" value="RELEASED" />
              <el-option label="已驳回" value="REJECTED" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery"><el-icon><Search /></el-icon>查询</el-button>
            <el-button type="primary" plain @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="action-wrapper">
        <el-button v-if="canManage" type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>新增需求</el-button>
      </div>

      <el-table :data="tableData" stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column label="需求标题" min-width="240">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.title }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="100">
          <template #default="{ row }">{{ row.priority || 'P3' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="estimateHours" label="预估工时" width="100" />
        <el-table-column label="版本" min-width="160">
          <template #default="{ row }">{{ getVersionName(row.versionId) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="360" fixed="right">
          <template #default="{ row }">
            <div class="action-group">
              <el-button v-if="canManage && row.status !== 'RELEASED'" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button v-if="canManage && ['DRAFT', 'REJECTED'].includes(row.status)" link type="primary" @click="handleWorkflow(row, 'SUBMIT_REVIEW')">提交评审</el-button>
              <el-button v-if="canManage && row.status === 'PENDING_REVIEW'" link type="primary" @click="handleWorkflow(row, 'APPROVE')">评审通过</el-button>
              <el-button v-if="canManage && row.status === 'PENDING_REVIEW'" link type="primary" @click="handleWorkflow(row, 'REJECT')">驳回</el-button>
              <el-button v-if="canManage && ['APPROVED', 'IN_DEV', 'DONE'].includes(row.status)" link type="primary" @click="goTaskPage(row)">拆解任务</el-button>
            </div>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑需求' : '新增需求'" width="760px">
      <el-form :model="form" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="需求标题" required>
              <el-input v-model="form.title" placeholder="请输入需求标题" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级">
              <el-select v-model="form.priority" style="width: 100%">
                <el-option label="P1" value="P1" />
                <el-option label="P2" value="P2" />
                <el-option label="P3" value="P3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属产品" required>
              <el-select v-model="form.productId" filterable style="width: 100%" placeholder="请选择产品">
                <el-option v-for="item in productOptions" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属项目">
              <el-select v-model="form.projectId" filterable style="width: 100%" placeholder="请选择项目">
                <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属版本">
              <el-select v-model="form.versionId" filterable clearable style="width: 100%" placeholder="可选">
                <el-option v-for="item in versionOptions" :key="item.id" :label="`${item.versionCode} ${item.versionName}`" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预估工时">
              <el-input-number v-model="form.estimateHours" :min="0" :step="0.5" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="当前状态">
              <el-tag :type="getStatusType(form.status)">{{ getStatusLabel(form.status) }}</el-tag>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入需求描述" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentReq.title || '需求详情'" size="55%">
      <template #header>
        <div class="drawer-header">
          <div>
            <div class="drawer-title">{{ currentReq.title || '需求详情' }}</div>
            <div class="drawer-subtitle">当前状态：{{ getStatusLabel(currentReq.status) }}</div>
          </div>
          <div class="action-group" v-if="currentReq.id && canManage">
            <el-button v-if="['DRAFT', 'REJECTED'].includes(currentReq.status)" type="primary" plain @click="handleWorkflow(currentReq, 'SUBMIT_REVIEW')">提交评审</el-button>
            <el-button v-if="currentReq.status === 'PENDING_REVIEW'" type="primary" @click="handleWorkflow(currentReq, 'APPROVE')">评审通过</el-button>
            <el-button v-if="currentReq.status === 'PENDING_REVIEW'" type="primary" plain @click="handleWorkflow(currentReq, 'REJECT')">驳回</el-button>
            <el-button v-if="['APPROVED', 'IN_DEV', 'DONE'].includes(currentReq.status)" type="primary" plain @click="goTaskPage(currentReq)">去拆解任务</el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="详细信息" name="detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="编号">{{ currentReq.id || '-' }}</el-descriptions-item>
            <el-descriptions-item label="优先级">{{ currentReq.priority || 'P3' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentReq.status)">{{ getStatusLabel(currentReq.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="预估工时">{{ currentReq.estimateHours || 0 }}</el-descriptions-item>
            <el-descriptions-item label="产品">{{ getProductName(currentReq.productId) }}</el-descriptions-item>
            <el-descriptions-item label="项目">{{ getProjectName(currentReq.projectId) }}</el-descriptions-item>
            <el-descriptions-item label="版本" :span="2">{{ getVersionName(currentReq.versionId) }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ currentReq.description || '暂无描述' }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane :label="`关联任务 (${relatedTasks.length})`" name="tasks">
          <div class="tab-toolbar">
            <el-button v-if="canManage" type="primary" plain @click="goTaskPage(currentReq)">新增任务</el-button>
          </div>
          <el-table :data="relatedTasks" stripe>
            <el-table-column prop="id" label="编号" width="80" />
            <el-table-column prop="title" label="任务标题" min-width="220" />
            <el-table-column label="负责人" width="120">
              <template #default="{ row }">{{ getUserName(row.assigneeId) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getTaskStatusType(row.status)" size="small">{{ getTaskStatusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="workHours" label="工时" width="100" />
          </el-table>
          <el-empty v-if="relatedTasks.length === 0" description="暂无关联任务" />
        </el-tab-pane>

        <el-tab-pane label="操作日志" name="logs">
          <el-timeline v-if="actionLogs.length > 0">
            <el-timeline-item v-for="log in actionLogs" :key="log.id" :timestamp="log.createTime" placement="top">
              <el-card>
                <div class="log-title">{{ getUserName(log.operatorId) }} {{ log.actionType }}</div>
                <div v-if="log.fieldName" class="log-desc">
                  {{ getFieldLabel(log.fieldName) }}：{{ formatLogValue(log.oldValue) || '空' }} -> {{ formatLogValue(log.newValue) || '空' }}
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无日志" />
        </el-tab-pane>
      </el-tabs>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { createRequirement, getRequirement, getRequirementList, updateRequirement, workflowRequirement } from '../../api/requirement'
import { getTaskList } from '../../api/task'
import { getActionLogs } from '../../api/log'
import { getProductList } from '../../api/product'
import { getProjectList } from '../../api/project'
import { getVersionList } from '../../api/version'
import { getUserList } from '../../api/user'

const router = useRouter()
const authStore = useAuthStore()

const tableData = ref([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const activeTab = ref('detail')
const currentReq = ref({})
const relatedTasks = ref([])
const actionLogs = ref([])
const productOptions = ref([])
const projectOptions = ref([])
const versionOptions = ref([])
const userOptions = ref([])

const queryParams = reactive({
  keyword: '',
  status: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: null,
  productId: null,
  projectId: null,
  versionId: null,
  title: '',
  priority: 'P2',
  status: 'DRAFT',
  estimateHours: 0,
  description: ''
})

const roleCode = computed(() => authStore.userInfo?.roleCode || '')
const canManage = computed(() => ['ADMIN', 'PM'].includes(roleCode.value))

function getStatusLabel(status) {
  const map = {
    DRAFT: '草稿',
    PENDING_REVIEW: '待评审',
    APPROVED: '待启动',
    IN_DEV: '开发中',
    DONE: '待发版',
    RELEASED: '已发布',
    REJECTED: '已驳回'
  }
  return map[status] || status || '-'
}

function getStatusType(status) {
  const map = {
    DRAFT: 'info',
    PENDING_REVIEW: 'warning',
    APPROVED: 'primary',
    IN_DEV: 'primary',
    DONE: 'success',
    RELEASED: 'success',
    REJECTED: 'danger'
  }
  return map[status] || 'info'
}

function getTaskStatusLabel(status) {
  const map = {
    PENDING_ASSIGN: '待开始',
    TODO: '待开始',
    DOING: '进行中',
    DONE: '已完成',
    CLOSED: '已关闭'
  }
  return map[status] || status || '-'
}

function getTaskStatusType(status) {
  const map = {
    PENDING_ASSIGN: 'warning',
    TODO: 'warning',
    DOING: 'primary',
    DONE: 'success',
    CLOSED: 'info'
  }
  return map[status] || 'info'
}

function getProductName(id) {
  return productOptions.value.find(item => item.id === id)?.name || '-'
}

function getProjectName(id) {
  return projectOptions.value.find(item => item.id === id)?.name || '-'
}

function getVersionName(id) {
  const version = versionOptions.value.find(item => item.id === id)
  return version ? `${version.versionCode} ${version.versionName}` : '-'
}

function getUserName(id) {
  return userOptions.value.find(item => item.id === id)?.realName || '-'
}

function getFieldLabel(field) {
  const map = {
    title: '标题',
    description: '描述',
    priority: '优先级',
    status: '状态',
    estimateHours: '预估工时',
    productId: '产品',
    projectId: '项目',
    versionId: '版本'
  }
  return map[field] || field || '-'
}

function formatLogValue(value) {
  return value == null || value === '' ? '' : String(value)
}

function resetForm() {
  form.id = null
  form.productId = productOptions.value[0]?.id ?? null
  form.projectId = projectOptions.value[0]?.id ?? null
  form.versionId = null
  form.title = ''
  form.priority = 'P2'
  form.status = 'DRAFT'
  form.estimateHours = 0
  form.description = ''
}

async function loadReferenceData() {
  const [products, projects, versions, users] = await Promise.all([
    getProductList({ pageNum: 1, pageSize: 1000 }),
    getProjectList({ pageNum: 1, pageSize: 1000 }),
    getVersionList({ pageNum: 1, pageSize: 1000 }),
    getUserList({ pageNum: 1, pageSize: 1000 })
  ])
  productOptions.value = products.data?.records || []
  projectOptions.value = projects.data?.records || []
  versionOptions.value = versions.data?.records || []
  userOptions.value = users.data?.records || []
}

async function loadData() {
  const res = await getRequirementList({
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
  queryParams.status = ''
  handleQuery()
}

function handleSizeChange() {
  pagination.pageNum = 1
  loadData()
}

function openDialog(row) {
  if (row) {
    Object.assign(form, {
      id: row.id,
      productId: row.productId,
      projectId: row.projectId,
      versionId: row.versionId,
      title: row.title,
      priority: row.priority || 'P2',
      status: row.status || 'DRAFT',
      estimateHours: Number(row.estimateHours || 0),
      description: row.description || ''
    })
  } else {
    resetForm()
  }
  dialogVisible.value = true
}

async function submitForm() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入需求标题')
    return
  }
  if (!form.productId) {
    ElMessage.warning('请选择所属产品')
    return
  }
  if (form.id) {
    await updateRequirement(form.id, { ...form })
  } else {
    await createRequirement({ ...form })
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await loadData()
}

async function openDetail(row) {
  const res = await getRequirement(row.id)
  currentReq.value = res.data || row
  detailVisible.value = true
  activeTab.value = 'detail'
  await loadRequirementExtras(row.id)
}

async function loadRequirementExtras(requirementId) {
  const [tasksRes, logsRes] = await Promise.all([
    getTaskList({ pageNum: 1, pageSize: 1000, requirementId }),
    getActionLogs('requirement', requirementId, { pageNum: 1, pageSize: 100 })
  ])
  relatedTasks.value = tasksRes.data?.records || []
  actionLogs.value = logsRes.data?.records || []
}

async function handleWorkflow(row, action) {
  const labelMap = {
    SUBMIT_REVIEW: '提交评审',
    APPROVE: '评审通过',
    REJECT: '驳回'
  }
  await ElMessageBox.confirm(`确认执行“${labelMap[action]}”吗？`, '流程确认', { type: 'warning' })
  await workflowRequirement(row.id, { action })
  ElMessage.success(`${labelMap[action]}成功`)
  await loadData()
  if (currentReq.value.id === row.id) {
    const res = await getRequirement(row.id)
    currentReq.value = res.data || row
    await loadRequirementExtras(row.id)
  }
}

function goTaskPage(row) {
  router.push({ path: '/task', query: { requirementId: String(row.id) } })
}

onMounted(async () => {
  await loadReferenceData()
  resetForm()
  await loadData()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.search-wrapper,
.action-wrapper {
  margin-bottom: 16px;
}

.action-wrapper,
.action-group,
.drawer-header,
.tab-toolbar {
  display: flex;
  gap: 8px;
}

.action-group {
  flex-wrap: wrap;
}

.drawer-header {
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.drawer-title {
  font-size: 16px;
  font-weight: 600;
}

.drawer-subtitle {
  margin-top: 4px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.tab-toolbar {
  justify-content: flex-end;
  margin-bottom: 12px;
}

.log-title {
  font-weight: 600;
}

.log-desc {
  margin-top: 8px;
  color: var(--el-text-color-regular);
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
