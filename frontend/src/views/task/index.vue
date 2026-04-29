﻿﻿﻿﻿﻿﻿﻿<template>
  <div class="page-container">
    <el-card class="list-card">
      <div class="search-wrapper">
        <el-form :model="queryParams" inline>
          <el-form-item label="关键词">
            <el-input v-model="queryParams.keyword" placeholder="输入任务标题搜索" clearable style="width: 200px" />
          </el-form-item>
          <el-form-item label="需求">
            <el-select v-model="queryParams.requirementId" clearable filterable placeholder="全部" style="width: 200px">
              <el-option v-for="item in requirementOptions" :key="item.id" :label="item.title" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryParams.status" clearable placeholder="全部" style="width: 140px">
              <el-option label="待开始" value="TODO" />
              <el-option label="进行中" value="DOING" />
              <el-option label="已完成" value="DONE" />
              <el-option label="已关闭" value="CLOSED" />
            </el-select>
          </el-form-item>
          <el-form-item label="负责人">
            <el-select v-model="queryParams.assigneeId" clearable filterable placeholder="全部" style="width: 140px">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.realName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-checkbox v-model="queryParams.onlyMine">只看我的任务</el-checkbox>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery"><el-icon><Search /></el-icon>查询</el-button>
            <el-button type="primary" plain @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="action-wrapper">
        <el-button v-if="canManage" type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>新增任务</el-button>
      </div>

      <el-table :data="tableData" stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column label="任务标题" min-width="240">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.title }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="所属需求" min-width="200">
          <template #default="{ row }">{{ getRequirementName(row.requirementId) }}</template>
        </el-table-column>
        <el-table-column label="负责人" width="120">
          <template #default="{ row }">{{ getUserName(row.assigneeId) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dueTime" label="截止时间" width="160" />
        <el-table-column prop="workHours" label="工时" width="90" />
        <el-table-column label="操作" width="420" fixed="right">
          <template #default="{ row }">
            <div class="action-group">
              <el-button v-if="canManage && !isTerminal(row.status)" link type="primary" @click="openDialog(row)">编辑</el-button>
              <el-button v-if="canStart(row)" link type="primary" @click="handleWorkflow(row, 'START')">开始</el-button>
              <el-button v-if="canComplete(row)" link type="primary" @click="handleWorkflow(row, 'COMPLETE')">完成</el-button>
              <el-button v-if="canManage && !isTerminal(row.status)" link type="primary" @click="handleWorkflow(row, 'CLOSE')">关闭</el-button>
              <el-button v-if="canManage && isTerminal(row.status)" link type="primary" @click="handleWorkflow(row, 'REOPEN')">重开</el-button>
              <el-button v-if="canLogWork(row)" link type="primary" @click="openWorkHourDialog(row)">登记工时</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑任务' : '新增任务'" width="760px">
      <el-form :model="form" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="任务标题" required>
              <el-input v-model="form.title" placeholder="请输入任务标题" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属需求" required>
              <el-select v-model="form.requirementId" filterable style="width: 100%" placeholder="请选择需求">
                <el-option v-for="item in requirementOptions" :key="item.id" :label="item.title" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" required>
              <el-select v-model="form.assigneeId" filterable style="width: 100%" placeholder="请选择负责人">
                <el-option v-for="item in userOptions" :key="item.id" :label="item.realName" :value="item.id" />
              </el-select>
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
            <el-form-item label="截止时间">
              <el-date-picker v-model="form.dueTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前状态">
              <el-tag :type="getStatusType(form.status)">{{ getStatusLabel(form.status) }}</el-tag>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入任务描述" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="workHourDialogVisible" title="登记工时" width="420px">
      <el-form :model="workHourForm" label-position="top">
        <el-form-item label="任务">
          <el-input v-model="workHourForm.title" disabled />
        </el-form-item>
        <el-form-item label="新增工时">
          <el-input-number v-model="workHourForm.workHours" :min="0" :step="0.5" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="workHourDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitWorkHours">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentTask.title || '任务详情'" size="55%">
      <template #header>
        <div class="drawer-header">
          <div>
            <div class="drawer-title">{{ currentTask.title || '任务详情' }}</div>
            <div class="drawer-subtitle">当前状态：{{ getStatusLabel(currentTask.status) }}</div>
          </div>
          <div class="action-group" v-if="currentTask.id">
            <el-button v-if="canStart(currentTask)" type="primary" @click="handleWorkflow(currentTask, 'START')">开始任务</el-button>
            <el-button v-if="canComplete(currentTask)" type="primary" @click="handleWorkflow(currentTask, 'COMPLETE')">完成任务</el-button>
            <el-button v-if="canManage && !isTerminal(currentTask.status)" type="primary" plain @click="handleWorkflow(currentTask, 'CLOSE')">关闭</el-button>
            <el-button v-if="canManage && isTerminal(currentTask.status)" type="primary" plain @click="handleWorkflow(currentTask, 'REOPEN')">重新打开</el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="详细信息" name="detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="编号">{{ currentTask.id || '-' }}</el-descriptions-item>
            <el-descriptions-item label="所属需求">{{ getRequirementName(currentTask.requirementId) }}</el-descriptions-item>
            <el-descriptions-item label="负责人">{{ getUserName(currentTask.assigneeId) }}</el-descriptions-item>
            <el-descriptions-item label="优先级">{{ currentTask.priority || 'P3' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentTask.status)">{{ getStatusLabel(currentTask.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="截止时间">{{ currentTask.dueTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="开始时间">{{ currentTask.startTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="完成时间">{{ currentTask.endTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="工时">{{ currentTask.workHours || 0 }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ currentTask.description || '暂无描述' }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="操作日志" name="logs">
          <el-timeline v-if="actionLogs.length > 0">
            <el-timeline-item v-for="log in actionLogs" :key="log.id" :timestamp="log.createTime" placement="top">
              <el-card>
                <div class="log-title">{{ getUserName(log.operatorId) }} {{ log.actionType }}</div>
                <div v-if="log.fieldName" class="log-desc">{{ getFieldLabel(log.fieldName) }}：{{ formatLogValue(log.oldValue) || '空' }} -> {{ formatLogValue(log.newValue) || '空' }}</div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无日志" />
        </el-tab-pane>

        <el-tab-pane :label="`评论 (${comments.length})`" name="comments">
          <div class="comment-editor">
            <el-input v-model="commentForm.content" type="textarea" :rows="3" placeholder="输入任务评论或协作说明" />
            <div class="comment-actions">
              <el-button type="primary" @click="submitComment">发表评论</el-button>
            </div>
          </div>
          <div v-if="comments.length > 0" class="comment-list">
            <el-card v-for="item in comments" :key="item.id" class="comment-card">
              <div class="comment-meta">{{ getUserName(item.createBy) }} · 评论 #{{ item.id }}</div>
              <div class="comment-content">{{ item.content }}</div>
            </el-card>
          </div>
          <el-empty v-else description="暂无评论" />
        </el-tab-pane>

        <el-tab-pane label="附件" name="attachments">
          <AttachmentPanel module-name="task" :target-id="currentTask.id" :resolve-user-name="getUserName" />
        </el-tab-pane>
      </el-tabs>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import AttachmentPanel from '../../components/AttachmentPanel.vue'
import { addTaskComment, createTask, getTask, getTaskComments, getTaskList, updateTask, workflowTask } from '../../api/task'
import { getRequirementList } from '../../api/requirement'
import { getActionLogs } from '../../api/log'
import { getUserList } from '../../api/user'

const route = useRoute()
const authStore = useAuthStore()

const tableData = ref([])
const requirementOptions = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const workHourDialogVisible = ref(false)
const detailVisible = ref(false)
const activeTab = ref('detail')
const currentTask = ref({})
const actionLogs = ref([])
const comments = ref([])

const queryParams = reactive({
  keyword: '',
  status: '',
  requirementId: route.query.requirementId ? Number(route.query.requirementId) : null,
  assigneeId: null,
  onlyMine: false
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: null,
  title: '',
  requirementId: route.query.requirementId ? Number(route.query.requirementId) : null,
  assigneeId: null,
  priority: 'P2',
  dueTime: '',
  status: 'TODO',
  description: ''
})

const workHourForm = reactive({
  id: null,
  title: '',
  workHours: 0
})

const commentForm = reactive({
  content: ''
})

const currentUserId = computed(() => authStore.userInfo?.id || null)
const roleCode = computed(() => authStore.userInfo?.roleCode || '')
const canManage = computed(() => ['ADMIN', 'PM'].includes(roleCode.value))

function getStatusLabel(status) {
  const map = {
    PENDING_ASSIGN: '待开始',
    TODO: '待开始',
    DOING: '进行中',
    DONE: '已完成',
    CLOSED: '已关闭'
  }
  return map[status] || status || '-'
}

function getStatusType(status) {
  const map = {
    PENDING_ASSIGN: 'warning',
    TODO: 'warning',
    DOING: 'primary',
    DONE: 'success',
    CLOSED: 'info'
  }
  return map[status] || 'info'
}

function getRequirementName(id) {
  return requirementOptions.value.find(item => item.id === id)?.title || '-'
}

function getUserName(id) {
  return userOptions.value.find(item => item.id === id)?.realName || '-'
}

function getFieldLabel(field) {
  const map = {
    title: '标题',
    description: '描述',
    assigneeId: '负责人',
    priority: '优先级',
    status: '状态',
    dueTime: '截止时间',
    workHours: '工时',
    comment: '评论'
  }
  return map[field] || field || '-'
}

function formatLogValue(value) {
  return value == null || value === '' ? '' : String(value)
}

function isTerminal(status) {
  return ['DONE', 'CLOSED'].includes(status)
}

function canStart(row) {
  return row.status === 'TODO' && row.assigneeId === currentUserId.value
}

function canComplete(row) {
  return row.status === 'DOING' && row.assigneeId === currentUserId.value
}

function canLogWork(row) {
  return row.assigneeId === currentUserId.value || canManage.value
}

function resetForm() {
  form.id = null
  form.title = ''
  form.requirementId = route.query.requirementId ? Number(route.query.requirementId) : requirementOptions.value[0]?.id ?? null
  form.assigneeId = userOptions.value[0]?.id ?? null
  form.priority = 'P2'
  form.dueTime = ''
  form.status = 'TODO'
  form.description = ''
}

async function loadUsers() {
  const res = await getUserList({ pageNum: 1, pageSize: 1000 })
  userOptions.value = res.data?.records || []
}

async function loadRequirements() {
  const res = await getRequirementList({ pageNum: 1, pageSize: 1000 })
  requirementOptions.value = res.data?.records || []
}

async function loadData() {
  const params = {
    pageNum: pagination.pageNum,
    pageSize: pagination.pageSize,
    keyword: queryParams.keyword,
    status: queryParams.status,
    requirementId: queryParams.requirementId,
    assigneeId: queryParams.onlyMine ? currentUserId.value : queryParams.assigneeId
  }
  const res = await getTaskList(params)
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
  queryParams.requirementId = route.query.requirementId ? Number(route.query.requirementId) : null
  queryParams.assigneeId = null
  queryParams.onlyMine = false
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
      title: row.title,
      requirementId: row.requirementId,
      assigneeId: row.assigneeId,
      priority: row.priority || 'P2',
      dueTime: row.dueTime || '',
      status: row.status || 'TODO',
      description: row.description || ''
    })
  } else {
    resetForm()
  }
  dialogVisible.value = true
}

async function submitForm() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入任务标题')
    return
  }
  if (!form.requirementId) {
    ElMessage.warning('请选择所属需求')
    return
  }
  if (!form.assigneeId) {
    ElMessage.warning('请选择负责人')
    return
  }
  const payload = {
    title: form.title,
    requirementId: form.requirementId,
    assigneeId: form.assigneeId,
    priority: form.priority,
    dueTime: form.dueTime,
    description: form.description
  }
  if (form.id) {
    await updateTask(form.id, payload)
  } else {
    await createTask(payload)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await loadData()
}

function openWorkHourDialog(row) {
  workHourForm.id = row.id
  workHourForm.title = row.title
  workHourForm.workHours = 0
  workHourDialogVisible.value = true
}

async function submitWorkHours() {
  const res = await getTask(workHourForm.id)
  const task = res.data || {}
  await updateTask(workHourForm.id, {
    title: task.title,
    requirementId: task.requirementId,
    assigneeId: task.assigneeId,
    priority: task.priority,
    dueTime: task.dueTime,
    description: task.description,
    workHours: Number(workHourForm.workHours || 0)
  })
  ElMessage.success('工时已更新')
  workHourDialogVisible.value = false
  await loadData()
  if (currentTask.value.id === workHourForm.id) {
    await refreshCurrentTask(workHourForm.id)
  }
}

async function openDetail(row) {
  await refreshCurrentTask(row.id)
  detailVisible.value = true
  activeTab.value = 'detail'
}

async function refreshCurrentTask(taskId) {
  const [detailRes, logsRes, commentsRes] = await Promise.all([
    getTask(taskId),
    getActionLogs('task', taskId, { pageNum: 1, pageSize: 100 }),
    getTaskComments(taskId, { pageNum: 1, pageSize: 100 })
  ])
  currentTask.value = detailRes.data || {}
  actionLogs.value = logsRes.data?.records || []
  comments.value = commentsRes.data?.records || []
}

async function handleWorkflow(row, action) {
  const actionMap = {
    START: '开始任务',
    COMPLETE: '完成任务',
    CLOSE: '关闭任务',
    REOPEN: '重新打开'
  }
  await ElMessageBox.confirm(`确认执行“${actionMap[action]}”吗？`, '流程确认', { type: 'warning' })
  await workflowTask(row.id, { action })
  ElMessage.success(`${actionMap[action]}成功`)
  await loadData()
  if (currentTask.value.id === row.id) {
    await refreshCurrentTask(row.id)
  }
}

async function submitComment() {
  if (!commentForm.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  await addTaskComment(currentTask.value.id, { content: commentForm.content })
  commentForm.content = ''
  ElMessage.success('评论成功')
  await refreshCurrentTask(currentTask.value.id)
}

onMounted(async () => {
  await Promise.all([loadUsers(), loadRequirements()])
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
.comment-actions {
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

.comment-editor {
  margin-bottom: 16px;
}

.comment-actions {
  justify-content: flex-end;
  margin-top: 8px;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comment-meta,
.log-desc {
  color: var(--el-text-color-secondary);
}

.comment-content {
  margin-top: 8px;
  white-space: pre-wrap;
}

.log-title {
  font-weight: 600;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
