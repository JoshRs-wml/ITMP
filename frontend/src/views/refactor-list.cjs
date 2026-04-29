const fs = require('fs');
const path = require('path');

const dir = __dirname;
const modules = ['product', 'project', 'requirement', 'task', 'version'];

const configs = {
  product: {
    title: '产品管理',
    addBtn: '新建产品',
    columns: `
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="name" label="产品名称" />
          <el-table-column prop="ownerId" label="负责人">
            <template #default="{ row }">
              {{ getUserName(row.ownerId) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                {{ row.status === 1 ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="row.status === 0" link type="success" @click="handleRowStatus(row, 1)">启用</el-button>
                <el-button v-if="row.status === 1" link type="warning" @click="handleRowStatus(row, 0)">停用</el-button>
                <el-button link @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              </div>
            </template>
          </el-table-column>`,
    detailDescriptions: `
        <el-descriptions :column="2" border>
          <el-descriptions-item label="产品名称">{{ currentProduct.name }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentProduct.status === 1 ? 'success' : 'info'" size="small">
              {{ currentProduct.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="负责人">{{ getUserName(currentProduct.ownerId) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentProduct.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentProduct.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="产品描述" :span="2">
            <div style="white-space: pre-wrap">{{ currentProduct.description || '无' }}</div>
          </el-descriptions-item>
        </el-descriptions>`
  },
  project: {
    title: '项目管理',
    addBtn: '新建项目',
    columns: `
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="ownerId" label="负责人" width="120">
            <template #default="{ row }">
              {{ getUserName(row.ownerId) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'DONE' ? 'success' : (row.status === 'IN_PROGRESS' ? 'primary' : 'info')" size="small">
                {{ row.status === 'DONE' ? '已完成' : (row.status === 'IN_PROGRESS' ? '进行中' : '未开始') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startTime" label="开始时间" width="120" />
          <el-table-column prop="endTime" label="结束时间" width="120" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="row.status === 'INIT'" link type="primary" @click="handleRowStatus(row, 'IN_PROGRESS')">开始</el-button>
                <el-button v-if="row.status === 'IN_PROGRESS'" link type="success" @click="handleRowStatus(row, 'DONE')">完成</el-button>
                <el-button v-if="!isProjectDone(row.status)" link @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              </div>
            </template>
          </el-table-column>`,
    detailDescriptions: `
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称">{{ currentProject.name }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentProject.status === 'DONE' ? 'success' : (currentProject.status === 'IN_PROGRESS' ? 'primary' : 'info')" size="small">
              {{ currentProject.status === 'DONE' ? '已完成' : (currentProject.status === 'IN_PROGRESS' ? '进行中' : '未开始') }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="负责人">{{ getUserName(currentProject.ownerId) }}</el-descriptions-item>
          <el-descriptions-item label="关联产品">{{ getProductName(currentProject.productId) }}</el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ currentProject.startTime }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ currentProject.endTime }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentProject.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentProject.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="项目描述" :span="2">
            <div style="white-space: pre-wrap">{{ currentProject.description || '无' }}</div>
          </el-descriptions-item>
        </el-descriptions>`
  },
  requirement: {
    title: '需求管理',
    addBtn: '新建需求',
    columns: `
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="title" label="需求标题" min-width="150" />
          <el-table-column prop="versionId" label="所属版本" width="120">
            <template #default="{ row }">
              {{ getVersionName(row.versionId) }}
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="row.priority === 'P1' ? 'danger' : (row.priority === 'P2' ? 'warning' : 'info')" size="small">
                {{ getPriorityLabel(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'DONE' ? 'success' : (row.status === 'IN_DEV' ? 'primary' : (row.status === 'RELEASED' ? 'success' : 'warning'))" size="small">
                {{ row.status === 'DONE' ? '已完成' : (row.status === 'IN_DEV' ? '进行中' : (row.status === 'RELEASED' ? '已发布' : '待评审')) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="estimateHours" label="预估工时" width="100" />
          <el-table-column prop="createBy" label="创建人" width="120">
            <template #default="{ row }">
              {{ getUserName(row.createBy) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="row.status === 'PENDING_REVIEW'" link type="primary" @click="handleRowStatus(row, 'IN_DEV')">开发</el-button>
                <el-button v-if="row.status === 'IN_DEV'" link type="success" @click="handleRowStatus(row, 'DONE')">完成</el-button>
                <el-button v-if="!isRequirementLocked(row.status)" link @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              </div>
            </template>
          </el-table-column>`,
    detailDescriptions: `
        <el-descriptions :column="2" border>
          <el-descriptions-item label="需求标题">{{ currentRequirement.title }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentRequirement.status === 'DONE' ? 'success' : (currentRequirement.status === 'IN_DEV' ? 'primary' : (currentRequirement.status === 'RELEASED' ? 'success' : 'warning'))" size="small">
              {{ currentRequirement.status === 'DONE' ? '已完成' : (currentRequirement.status === 'IN_DEV' ? '进行中' : (currentRequirement.status === 'RELEASED' ? '已发布' : '待评审')) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="所属版本">{{ getVersionName(currentRequirement.versionId) }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="currentRequirement.priority === 'P1' ? 'danger' : (currentRequirement.priority === 'P2' ? 'warning' : 'info')" size="small">
              {{ getPriorityLabel(currentRequirement.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="预估工时">{{ currentRequirement.estimateHours }} 小时</el-descriptions-item>
          <el-descriptions-item label="创建人">{{ getUserName(currentRequirement.createBy) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentRequirement.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentRequirement.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="需求描述" :span="2">
            <div style="white-space: pre-wrap">{{ currentRequirement.description || '无' }}</div>
          </el-descriptions-item>
        </el-descriptions>`
  },
  task: {
    title: '任务管理',
    addBtn: '新建任务',
    columns: `
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="title" label="任务标题" min-width="150" />
          <el-table-column prop="requirementId" label="关联需求">
            <template #default="{ row }">
              {{ getRequirementName(row.requirementId) }}
            </template>
          </el-table-column>
          <el-table-column prop="assigneeId" label="指派给" width="120">
            <template #default="{ row }">
              {{ getUserName(row.assigneeId) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'DONE' ? 'success' : (row.status === 'IN_PROGRESS' ? 'primary' : 'info')" size="small">
                {{ row.status === 'DONE' ? '已完成' : (row.status === 'IN_PROGRESS' ? '进行中' : '未开始') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="workHours" label="累计工时" width="100" />
          <el-table-column label="操作" width="240" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="row.status === 'TODO'" link type="primary" @click="handleRowStatus(row, 'IN_PROGRESS')">开始</el-button>
                <el-button v-if="row.status === 'IN_PROGRESS'" link type="success" @click="handleRowStatus(row, 'DONE')">完成</el-button>
                <el-button v-if="!isTaskDone(row.status)" link type="warning" @click="openWorkHourDialog(row)">工时</el-button>
                <el-button v-if="!isTaskDone(row.status)" link @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              </div>
            </template>
          </el-table-column>`,
    detailDescriptions: `
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务标题">{{ currentTask.title }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentTask.status === 'DONE' ? 'success' : (currentTask.status === 'IN_PROGRESS' ? 'primary' : 'info')" size="small">
              {{ currentTask.status === 'DONE' ? '已完成' : (currentTask.status === 'IN_PROGRESS' ? '进行中' : '未开始') }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="关联需求">{{ getRequirementName(currentTask.requirementId) }}</el-descriptions-item>
          <el-descriptions-item label="指派给">{{ getUserName(currentTask.assigneeId) }}</el-descriptions-item>
          <el-descriptions-item label="预估工时">{{ currentTask.estimateHours }} 小时</el-descriptions-item>
          <el-descriptions-item label="累计工时">{{ currentTask.workHours }} 小时</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentTask.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentTask.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="任务描述" :span="2">
            <div style="white-space: pre-wrap">{{ currentTask.description || '无' }}</div>
          </el-descriptions-item>
        </el-descriptions>`
  },
  version: {
    title: '版本管理',
    addBtn: '新建版本',
    columns: `
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="versionName" label="版本名称" />
          <el-table-column prop="versionCode" label="版本号" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="releaseTime" label="发布时间" width="160">
            <template #default="{ row }">
              {{ formatDateTime(row.releaseTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240" fixed="right">
            <template #default="{ row }">
              <div class="action-group">
                <el-button v-if="!isVersionReleased(row.status)" link type="primary" @click="openRowBindDialog(row, 'requirement')">需求</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link type="primary" @click="openRowBindDialog(row, 'task')">任务</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link type="success" @click="handleRelease(row)">发版</el-button>
                <el-button v-if="!isVersionReleased(row.status)" link @click="openDialog(row)">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              </div>
            </template>
          </el-table-column>`,
    detailDescriptions: `
        <el-descriptions :column="2" border>
          <el-descriptions-item label="版本名称">{{ currentVersion.versionName }}</el-descriptions-item>
          <el-descriptions-item label="版本号">{{ currentVersion.versionCode }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentVersion.status)" size="small">
              {{ getStatusLabel(currentVersion.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="所属项目">{{ getProjectName(currentVersion.projectId) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentVersion.createTime }}</el-descriptions-item>
          <el-descriptions-item label="发布时间">{{ formatDateTime(currentVersion.releaseTime) || '未发布' }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentVersion.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="版本描述" :span="2">
            <div style="white-space: pre-wrap">{{ currentVersion.description || '无' }}</div>
          </el-descriptions-item>
        </el-descriptions>`
  }
};

for (const mod of modules) {
  const filePath = path.join(dir, mod, 'index.vue');
  if (!fs.existsSync(filePath)) continue;
  
  let content = fs.readFileSync(filePath, 'utf-8');

  // Replace Table and Wrappers
  if (!content.includes('class="list-card"')) {
    const regex = /<el-card>[\s\S]*?<\/el-table>/;
    const { addBtn, columns } = configs[mod];
    
    const newTemplate = `<el-card class="list-card">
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
                  <el-option label="全部" :value="null" />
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
          <el-icon><Plus /></el-icon>${addBtn}
        </el-button>
        <el-button type="primary">
          <el-icon><Download /></el-icon>导出
        </el-button>
        <el-button type="primary">
          <el-icon><Upload /></el-icon>导入
        </el-button>
        <el-button type="danger" plain>
          <el-icon><Delete /></el-icon>回收站
        </el-button>
      </div>

      <!-- 3. 选中提示区 -->
      <div class="alert-wrapper" v-if="selectedIds.length >= 0">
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
${columns}
        </el-table>`;

    content = content.replace(regex, newTemplate);
  }

  // Update Detail Drawer
  const detailRegex = /<div class="detail-content">[\s\S]*?<\/div>/;
  if (detailRegex.test(content)) {
    content = content.replace(detailRegex, configs[mod].detailDescriptions);
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log('Updated ' + mod);
}
