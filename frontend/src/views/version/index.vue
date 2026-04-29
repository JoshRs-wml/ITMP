<template>
  <div class="page-container">
    <el-card class="list-card">
      <!-- 1. 搜索区 -->
      <div class="search-wrapper">
        <el-form :model="queryParams" ref="queryFormRef" inline label-width="80px">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item label="模糊搜索:" prop="keyword">
                <el-input v-model="queryParams.keyword" placeholder="请输入关键词" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="状态:" prop="status">
                <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 100%">
                  <el-option label="全部" value="" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item>
                <el-button type="primary" @click="handleQuery">
                  <el-icon><Search /></el-icon>查询
                </el-button>
                <el-button type="primary" @click="resetQuery">
                  <el-icon><Refresh /></el-icon>重置
                </el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <!-- 2. 操作区 -->
      <div class="action-wrapper">
        <el-button type="primary" @click="openDialog()">
          <el-icon><Plus /></el-icon>新建版本
        </el-button>
        <el-button type="primary">
          <el-icon><Download /></el-icon>导出
        </el-button>
        <el-button type="primary">
          <el-icon><Upload /></el-icon>导入
        </el-button>
      </div>

      <!-- 3. 选中提示区 -->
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

      <!-- 4. 表格区 -->
      <div class="table-wrapper">
        <el-table :data="tableData" ref="tableRef" stripe @selection-change="handleSelectionChange">

          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column label="版本名称">
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.versionName }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="versionCode" label="版本号" width="160" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="releaseTime" label="发布时间" width="120">
            <template #default="{ row }">
              {{ formatDate(row.releaseTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="!isVersionReleased(row.status)" link type="primary" @click="openRowBindDialog(row, 'requirement')">需求</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link type="primary" @click="openRowBindDialog(row, 'task')">任务</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link type="success" @click="handleRelease(row)">发版</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link @click="openDialog(row)">编辑</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑版本' : '新建版本'" width="800px" top="5vh">
      <el-form :model="form" label-width="100px" label-position="right">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="版本名称" required>
              <el-input v-model="form.versionName" placeholder="例如：春季重大更新" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" required>
              <el-input v-model="form.versionCode" placeholder="例如：v1.0.0" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="当前状态">
              <el-tag :type="getStatusType(form.status)" size="default">
                {{ getStatusLabel(form.status) }}
              </el-tag>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发布目标">
              <el-input v-model="form.goal" type="textarea" :rows="1" placeholder="一句话说明核心价值" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入版本详细描述" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="关联需求">
              <el-select v-model="form.requirementIds" multiple filterable clearable placeholder="请选择要关联的需求" style="width: 100%">
                <el-option v-for="item in availableRequirements" :key="item.id" :label="`#${item.id} ${item.title}`" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联任务">
              <el-select v-model="form.taskIds" multiple filterable clearable placeholder="请选择要关联的任务" style="width: 100%">
                <el-option v-for="item in availableTasks" :key="item.id" :label="`#${item.id} ${item.title}`" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" :title="currentVersion.versionName" size="50%">
      <template #header>
        <div class="drawer-header">
          <span class="title">{{ currentVersion.versionName }}</span>
          <div class="actions">
            <el-button
              v-if="currentVersion.status === 'PLANNING' || currentVersion.status === 'PENDING'"
              type="primary"
              @click="handleDetailLifecycle('IN_DEV')"
            >
              开始研发            </el-button>
            <el-button v-if="currentVersion.status !== 'RELEASED'" type="primary" plain @click="openBindDialog('requirement')">关联需求</el-button>
            <el-button v-if="currentVersion.status !== 'RELEASED'" type="warning" plain @click="openBindDialog('task')">关联任务</el-button>
            <el-button v-if="currentVersion.status === 'IN_DEV'" type="success" @click="handleRelease()">发版</el-button>
          </div>
        </div>
      </template>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="详细信息" name="detail">
          <el-descriptions :column="2">
            <el-descriptions-item label="编号">{{ currentVersion.id }}</el-descriptions-item>
            <el-descriptions-item label="版本号">{{ currentVersion.versionCode }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentVersion.status)" size="small">
                {{ getStatusLabel(currentVersion.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="负责人">{{ currentVersion.ownerId || '未设置' }}</el-descriptions-item>
            <el-descriptions-item label="发布目标" :span="2" style="white-space: pre-wrap;">{{ currentVersion.goal || '暂无目标' }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2" style="white-space: pre-wrap;">{{ currentVersion.description || '暂无描述' }}</el-descriptions-item>
            <el-descriptions-item label="计划开始">{{ formatDate(currentVersion.planStartTime) }}</el-descriptions-item>
            <el-descriptions-item label="计划结束">{{ formatDate(currentVersion.planEndTime) }}</el-descriptions-item>
            <el-descriptions-item label="实际发版时间" :span="2">{{ formatDateTime(currentVersion.releaseTime) }}</el-descriptions-item>
            <el-descriptions-item label="已关联需求" :span="2">
              <el-tag v-for="item in linkedRequirements" :key="item.id" class="tag-gap" size="small" type="primary">
                #{{ item.id }} {{ item.title }}
              </el-tag>
              <span v-if="linkedRequirements.length === 0">暂无关联需求</span>
            </el-descriptions-item>
            <el-descriptions-item label="已关联任务" :span="2">
              <el-tag v-for="item in linkedTasks" :key="item.id" class="tag-gap" size="small" type="warning">
                #{{ item.id }} {{ item.title }}
              </el-tag>
              <span v-if="linkedTasks.length === 0">暂无关联任务</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="操作日志" name="log">
          <el-timeline v-if="actionLogs.length > 0">
            <el-timeline-item v-for="log in actionLogs" :key="log.id" :timestamp="formatDateTime(log.createTime)" placement="top">
              <el-card>
                <h4>{{ formatOperator(log.operatorId) }} {{ log.actionType }}</h4>
                <p v-if="log.fieldName">
                  将<strong>{{ getFieldLabel(log.fieldName) }}</strong> 由<el-tag type="info" size="small">{{ formatLogValue(log.fieldName, log.oldValue) }}</el-tag> 改为 <el-tag type="success" size="small">{{ formatLogValue(log.fieldName, log.newValue) }}</el-tag>
                </p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无日志" />
        </el-tab-pane>
        <el-tab-pane label="发版记录" name="release">
          <el-timeline v-if="releaseLogs.length > 0">
            <el-timeline-item v-for="log in releaseLogs" :key="log.id" :timestamp="formatDateTime(log.releaseTime)" placement="top">
              <el-card>
                <h4>{{ formatOperator(log.releaseUserId) }} 执行发版</h4>
                <pre class="release-log">{{ log.logContent }}</pre>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无发版记录" />
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <el-dialog v-model="bindDialogVisible" :title="bindType === 'requirement' ? '关联需求' : '关联任务'" width="680px">
      <div class="bind-toolbar">
        <el-input v-model="bindKeyword" clearable placeholder="按编号或标题搜索" style="width: 260px" />
        <el-switch v-model="onlyUnlinked" active-text="仅看未关联" />
      </div>
      <el-table ref="bindTableRef" :data="filteredBindOptions" row-key="id" @selection-change="handleSelectionChange" max-height="420">
        <el-table-column type="selection" width="55" reserve-selection />
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="title" :label="bindType === 'requirement' ? '需求标题' : '任务标题'" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.status || '未设置' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="bindDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBinding">保存关联</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref, onMounted } from 'vue'
import { Search, Refresh, Plus, Download, Upload, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getVersionList, getVersionDetail, createVersion, updateVersion, bindVersionRequirements, bindVersionTasks, releaseVersion, getVersionReleaseLogs } from '../../api/version'
import { getRequirementList } from '../../api/requirement'
import { getTaskList } from '../../api/task'
import { getActionLogs } from '../../api/log'

const tableData = ref([])
const tableRef = ref()
const queryFormRef = ref()
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})
const queryParams = reactive({
  keyword: '',
  status: ''
})
const dialogVisible = ref(false)
const detailVisible = ref(false)
const activeTab = ref('detail')
const bindDialogVisible = ref(false)
const bindType = ref('requirement')
const bindTableRef = ref()
const bindKeyword = ref('')
const onlyUnlinked = ref(false)
const currentVersion = ref({})
const actionLogs = ref([])
const releaseLogs = ref([])
const requirementOptions = ref([])
const taskOptions = ref([])
const selectedIds = ref([])
const linkedRequirements = ref([])
const linkedTasks = ref([])
const availableRequirements = ref([])
const availableTasks = ref([])
const form = reactive({
  id: null,
  versionName: '',
  versionCode: '',
  goal: '',
  status: 'PLANNING',
  description: '',
  requirementIds: [],
  taskIds: []
})

const filteredBindOptions = computed(() => {
  const source = bindType.value === 'requirement' ? requirementOptions.value : taskOptions.value
  const keyword = bindKeyword.value.trim().toLowerCase()
  return source.filter(item => {
    const matchesKeyword = !keyword || String(item.id).includes(keyword) || String(item.title || '').toLowerCase().includes(keyword)
    const matchesUnlinked = !onlyUnlinked.value || !item.versionId
    return matchesKeyword && matchesUnlinked
  })
})

function getStatusLabel(status) {
  const map = {
    PLANNING: '规划',
    PENDING: '未开',
    IN_DEV: '研发',
    RELEASED: '已发布'
  }
  return map[status] || status || '未设置'
}

function getStatusType(status) {
  const map = {
    PLANNING: 'info',
    PENDING: 'info',
    IN_DEV: 'primary',
    RELEASED: 'success'
  }
  return map[status] || 'info'
}

function formatDateTime(value) {
  if (!value) return '未设置'
  if (typeof value === 'string') {
    return value.replace('T', ' ').split('.')[0]
  }
  return value
}

function formatDate(value) {
  if (!value) return '未设置'
  if (typeof value === 'string') {
    return value.split('T')[0]
  }
  return value
}

function formatOperator(userId) {
  return userId ? `用户${userId}` : '系统'
}

function isVersionReleased(status) {
  return status === 'RELEASED'
}

function getFieldLabel(fieldName) {
  const map = {
    productId: '所属产品',
    projectId: '所属项目',
    versionCode: '版本',
    versionName: '版本名称',
    goal: '发布目标',
    description: '描述',
    ownerId: '负责',
    planStartTime: '计划开',
    planEndTime: '计划结束',
    status: '状态',
    requirementBindings: '关联需求',
    taskBindings: '关联任务'
  }
  return map[fieldName] || fieldName || '字段'
}

function formatLogValue(fieldName, value) {
  if (value === null || value === undefined || value === '') {
    return '-'
  }
  if (fieldName === 'status') {
    return getStatusLabel(value)
  }
  if (fieldName === 'ownerId') {
    return formatOperator(Number(value))
  }
  if (fieldName === 'requirementBindings') {
    return value ? `需求${String(value).split(',').map(item => item.trim()).filter(Boolean).join(', #')}` : '-'
  }
  if (fieldName === 'taskBindings') {
    return value ? `任务#${String(value).split(',').map(item => item.trim()).filter(Boolean).join(', #')}` : '-'
  }
  return value
}

async function openDialog(row) {
  const [reqRes, taskRes] = await Promise.all([
    getRequirementList({ pageNum: 1, pageSize: 1000 }),
    getTaskList({ pageNum: 1, pageSize: 1000 })
  ])
  const requirements = reqRes.data?.records || []
  const tasks = taskRes.data?.records || []

  if (row) {
    Object.assign(form, row)
    form.requirementIds = requirements.filter(r => r.versionId === row.id).map(r => r.id)
    form.taskIds = tasks.filter(t => t.versionId === row.id).map(t => t.id)
    // Only show unlinked and currently linked
    availableRequirements.value = requirements.filter(r => !r.versionId || r.versionId === row.id)
    availableTasks.value = tasks.filter(t => !t.versionId || t.versionId === row.id)
  } else {
    form.id = null
    form.versionName = ''
    form.versionCode = ''
    form.goal = ''
    form.status = 'PLANNING'
    form.description = ''
    form.requirementIds = []
    form.taskIds = []
    // Only show unlinked
    availableRequirements.value = requirements.filter(r => !r.versionId)
    availableTasks.value = tasks.filter(t => !t.versionId)
  }
  dialogVisible.value = true
}

async function openDetail(row) {
  currentVersion.value = { ...row }
  detailVisible.value = true
  activeTab.value = 'detail'
  await loadVersionDetail(row.id)
  await Promise.all([loadLogs(), loadReleaseLogs(), loadLinkedItems()])
}

async function loadVersionDetail(id) {
  const res = await getVersionDetail(id)
  if (res.code === 200) {
    currentVersion.value = res.data || {}
  }
}

async function loadData() {
  const res = await getVersionList({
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
  queryFormRef.value?.resetFields()
  queryParams.keyword = ''
  queryParams.status = ''
  handleQuery()
}

async function loadLinkedItems() {
  const [reqRes, taskRes] = await Promise.all([
    getRequirementList({ pageNum: 1, pageSize: 1000 }),
    getTaskList({ pageNum: 1, pageSize: 1000 })
  ])
  const requirements = reqRes.data?.records || []
  const tasks = taskRes.data?.records || []
  requirementOptions.value = requirements
  taskOptions.value = tasks
  linkedRequirements.value = requirements.filter(item => item.versionId === currentVersion.value.id)
  linkedTasks.value = tasks.filter(item => item.versionId === currentVersion.value.id)
}

async function submitForm() {
  if (!form.versionName) {
    ElMessage.warning('请输入版本名称')
    return
  }
  if (!form.versionCode) {
    ElMessage.warning('请输入版本号')
    return
  }
  
  let versionId = form.id
  
  const payload = { ...form }
  delete payload.requirementIds
  delete payload.taskIds

  try {
    if (form.id) {
      await updateVersion(form.id, payload)
    } else {
      const res = await createVersion(payload)
      if (res.code === 200) {
        versionId = res.data.id
      } else {
        return
      }
    }

    if (versionId) {
      try {
        await Promise.all([
          bindVersionRequirements(versionId, form.requirementIds || []),
          bindVersionTasks(versionId, form.taskIds || [])
        ])
      } catch (error) {
        console.error('绑定需求或任务失败:', error)
      }
    }

    ElMessage.success('保存成功')
    dialogVisible.value = false
    await loadData()
    if (form.id && currentVersion.value.id === form.id) {
      currentVersion.value = {
        ...currentVersion.value,
        ...form
      }
      await loadLogs()
    }
  } catch (error) {
    console.error('保存版本失败:', error)
  }
}

async function handleRowLifecycle(row, status) {
  try {
    const detailRes = await getVersionDetail(row.id)
    const detail = detailRes.data || {}
    await updateVersion(row.id, {
      ...detail,
      status
    })
    ElMessage.success('状态流转成功')
    syncVersionRow(row.id, { status })
    if (currentVersion.value.id === row.id) {
      currentVersion.value.status = status
      await loadLogs()
    }
  } catch (error) {
    console.error(error)
  }
}

async function loadLogs() {
  try {
    const res = await getActionLogs('version', currentVersion.value.id, { pageNum: 1, pageSize: 100 })
    if (res.code === 200) {
      actionLogs.value = res.data?.records || []
    }
  } catch (error) {
    console.error(error)
  }
}

async function loadReleaseLogs() {
  try {
    const res = await getVersionReleaseLogs(currentVersion.value.id, { pageNum: 1, pageSize: 100 })
    if (res.code === 200) {
      releaseLogs.value = res.data?.records || []
    }
  } catch (error) {
    console.error(error)
  }
}

function handleSizeChange() {
  pagination.pageNum = 1
  loadData()
}

function handleSelectionChange(rows) {
  selectedIds.value = rows.map(item => item.id)
}

function clearSelection() {
  tableRef.value?.clearSelection()
  selectedIds.value = []
}

async function openBindDialog(type) {
  bindType.value = type
  bindKeyword.value = ''
  onlyUnlinked.value = false
  selectedIds.value = []
  await loadLinkedItems()
  bindDialogVisible.value = true
  await nextTick()
  restoreSelection()
}

async function openRowBindDialog(row, type) {
  currentVersion.value = { ...row }
  await openBindDialog(type)
}

function restoreSelection() {
  const table = bindTableRef.value
  if (!table) {
    return
  }
  table.clearSelection()
  const rows = bindType.value === 'requirement' ? linkedRequirements.value : linkedTasks.value
  rows.forEach(row => {
    table.toggleRowSelection(row, true)
  })
  selectedIds.value = rows.map(item => item.id)
}

async function submitBinding() {
  try {
    if (bindType.value === 'requirement') {
      await bindVersionRequirements(currentVersion.value.id, selectedIds.value)
    } else {
      await bindVersionTasks(currentVersion.value.id, selectedIds.value)
    }
    ElMessage.success('关联成功')
    bindDialogVisible.value = false
    await Promise.all([loadLinkedItems(), loadLogs()])
  } catch (error) {
    console.error(error)
  }
}

async function handleDetailLifecycle(status) {
  await handleRowLifecycle(currentVersion.value, status)
}

async function handleRelease(targetRow = currentVersion.value) {
  try {
    await ElMessageBox.confirm(`确定要发布版本【${targetRow.versionName || targetRow.versionCode}】吗？发布后将无法修改。`, '发版确认', {
      confirmButtonText: '确定发布',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await releaseVersion(targetRow.id)
    if (res.code === 200) {
      ElMessage.success('发版成功')
      const releaseTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
      syncVersionRow(targetRow.id, {
        status: 'RELEASED',
        releaseTime
      })
      if (currentVersion.value.id === targetRow.id) {
        currentVersion.value.status = 'RELEASED'
        currentVersion.value.releaseTime = releaseTime
        await Promise.all([loadReleaseLogs(), loadData(), loadLinkedItems()])
        return
      }
      await loadData()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

function syncVersionRow(id, patch) {
  const row = tableData.value.find(item => item.id === id)
  if (row) {
    Object.assign(row, patch)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.page-container { padding: 20px; }
.list-card { border-radius: 8px; }
.search-wrapper { margin-bottom: 16px; }
.search-wrapper .el-form-item { margin-bottom: 16px; }
.action-wrapper { margin-bottom: 16px; display: flex; gap: 8px; }
.alert-wrapper { margin-bottom: 16px; }
.selection-alert { background-color: #e6f7ff; border: 1px solid #91d5ff; }
.alert-content { display: flex; align-items: center; font-size: 14px; color: #606266; }
.alert-content .highlight { color: #409eff; font-weight: bold; margin: 0 4px; }
.alert-content .clear-btn { margin-left: 16px; padding: 0; }
.table-wrapper { margin-bottom: 16px; }

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
.action-group {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 20px;
}
.drawer-header .title {
  font-size: 18px;
  font-weight: bold;
}
.release-log {
  margin: 0;
  white-space: pre-wrap;
  font-family: inherit;
}
.tag-gap {
  margin-right: 8px;
  margin-bottom: 6px;
}
.bind-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  gap: 12px;
}
</style>
