const fs = require('fs');
const path = require('path');

const baseDir = "D:\\Trae\\pgm\\ITEM\\frontend\\src\\views";

const files = {
    "product": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>产品管理</span>
          <el-button type="primary" @click="openDialog()">新建产品</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="name" label="产品名称" show-overflow-tooltip />
        <el-table-column prop="ownerId" label="负责人" width="120">
          <template #default="{ row }">
            {{ getUserName(row.ownerId) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑产品' : '新建产品'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="产品名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-select v-model="form.ownerId" style="width: 100%">
            <el-option v-for="user in userOptions" :key="user.id" :label="user.realName" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="正常" inactive-text="停用" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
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
import { getProductList, createProduct, updateProduct } from '../../api/product'
import { getUserList } from '../../api/user'

const tableData = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const form = reactive({
  id: null,
  name: '',
  ownerId: 1,
  status: 1,
  description: ''
})

function getUserName(id) {
  const user = userOptions.value.find(u => u.id === id)
  return user ? user.realName : \`用户\${id}\`
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.name = ''
    form.ownerId = userOptions.value.length ? userOptions.value[0].id : 1
    form.status = 1
    form.description = ''
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getProductList()
  tableData.value = res.data || []
}

async function loadUsers() {
  const res = await getUserList()
  userOptions.value = res.data || []
}

async function submitForm() {
  if (!form.name) {
    ElMessage.warning('请输入产品名称')
    return
  }
  if (form.id) {
    await updateProduct(form.id, form)
  } else {
    await createProduct(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadUsers().then(() => {
    loadData()
  })
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`,
    "project": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>项目管理</span>
          <el-button type="primary" @click="openDialog()">新建项目</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="name" label="项目名称" show-overflow-tooltip />
        <el-table-column prop="ownerId" label="负责人" width="120">
          <template #default="{ row }">
            {{ getUserName(row.ownerId) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑项目' : '新建项目'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="项目名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-select v-model="form.ownerId" style="width: 100%">
            <el-option v-for="user in userOptions" :key="user.id" :label="user.realName" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="正常" inactive-text="停用" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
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
import { getProjectList, createProject, updateProject } from '../../api/project'
import { getUserList } from '../../api/user'

const tableData = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const form = reactive({
  id: null,
  name: '',
  ownerId: 1,
  status: 1,
  description: ''
})

function getUserName(id) {
  const user = userOptions.value.find(u => u.id === id)
  return user ? user.realName : \`用户\${id}\`
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.name = ''
    form.ownerId = userOptions.value.length ? userOptions.value[0].id : 1
    form.status = 1
    form.description = ''
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getProjectList()
  tableData.value = res.data || []
}

async function loadUsers() {
  const res = await getUserList()
  userOptions.value = res.data || []
}

async function submitForm() {
  if (!form.name) {
    ElMessage.warning('请输入项目名称')
    return
  }
  if (form.id) {
    await updateProject(form.id, form)
  } else {
    await createProject(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadUsers().then(() => {
    loadData()
  })
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`,
    "requirement": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>需求管理</span>
          <el-button type="primary" @click="openDialog()">新建需求</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="title" label="标题" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'DONE' ? 'success' : 'primary'" size="small">
              {{ row.status === 'DONE' ? '已完成' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creatorId" label="创建人" width="120">
          <template #default="{ row }">
            {{ getUserName(row.creatorId) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑需求' : '新建需求'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="需求标题">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="进行中" value="TODO" />
            <el-option label="已完成" value="DONE" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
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
import { getRequirementList, createRequirement, updateRequirement } from '../../api/requirement'
import { getUserList } from '../../api/user'

const tableData = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const form = reactive({
  id: null,
  title: '',
  status: 'TODO',
  description: ''
})

function getUserName(id) {
  const user = userOptions.value.find(u => u.id === id)
  return user ? user.realName : \`用户\${id}\`
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.title = ''
    form.status = 'TODO'
    form.description = ''
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getRequirementList()
  tableData.value = res.data || []
}

async function loadUsers() {
  const res = await getUserList()
  userOptions.value = res.data || []
}

async function submitForm() {
  if (!form.title) {
    ElMessage.warning('请输入标题')
    return
  }
  if (form.id) {
    await updateRequirement(form.id, form)
  } else {
    await createRequirement(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadUsers().then(() => {
    loadData()
  })
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`,
    "task": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>任务管理</span>
          <el-button type="primary" @click="openDialog()">新建任务</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="title" label="标题" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'DONE' ? 'success' : 'primary'" size="small">
              {{ row.status === 'DONE' ? '已完成' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="assigneeId" label="指派给" width="120">
          <template #default="{ row }">
            {{ getUserName(row.assigneeId) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑任务' : '新建任务'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="任务标题">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="指派给">
          <el-select v-model="form.assigneeId" style="width: 100%">
            <el-option v-for="user in userOptions" :key="user.id" :label="user.realName" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="进行中" value="TODO" />
            <el-option label="已完成" value="DONE" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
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
import { getTaskList, createTask, updateTask } from '../../api/task'
import { getUserList } from '../../api/user'

const tableData = ref([])
const userOptions = ref([])
const dialogVisible = ref(false)
const form = reactive({
  id: null,
  title: '',
  assigneeId: 1,
  status: 'TODO',
  description: ''
})

function getUserName(id) {
  const user = userOptions.value.find(u => u.id === id)
  return user ? user.realName : \`用户\${id}\`
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.title = ''
    form.assigneeId = userOptions.value.length ? userOptions.value[0].id : 1
    form.status = 'TODO'
    form.description = ''
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getTaskList()
  tableData.value = res.data || []
}

async function loadUsers() {
  const res = await getUserList()
  userOptions.value = res.data || []
}

async function submitForm() {
  if (!form.title) {
    ElMessage.warning('请输入标题')
    return
  }
  if (form.id) {
    await updateTask(form.id, form)
  } else {
    await createTask(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadUsers().then(() => {
    loadData()
  })
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`,
    "version": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>版本管理</span>
          <el-button type="primary" @click="openDialog()">新建版本</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="name" label="版本名称" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '已发布' : '未发布' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑版本' : '新建版本'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="版本名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="已发布" inactive-text="未发布" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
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
import { getVersionList, createVersion, updateVersion } from '../../api/version'

const tableData = ref([])
const dialogVisible = ref(false)
const form = reactive({
  id: null,
  name: '',
  status: 0,
  description: ''
})

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.name = ''
    form.status = 0
    form.description = ''
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getVersionList()
  tableData.value = res.data || []
}

async function submitForm() {
  if (!form.name) {
    ElMessage.warning('请输入版本名称')
    return
  }
  if (form.id) {
    await updateVersion(form.id, form)
  } else {
    await createVersion(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`,
    "user": `<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="page-header">
          <span>用户管理</span>
          <el-button type="primary" @click="openDialog()">新建用户</el-button>
        </div>
      </template>

      <el-table :data="tableData" border stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="username" label="账号" />
        <el-table-column prop="realName" label="姓名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="roleCode" label="角色" width="160">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.roleCode)" size="small">
              {{ getRoleLabel(row.roleCode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑用户' : '新建用户'" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="账号">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.realName" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.roleCode" style="width: 100%">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="产品经理" value="PM" />
            <el-option label="开发工程师" value="MEMBER" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
        </el-form-item>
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
import { getUserList, createUser, updateUser } from '../../api/user'

const tableData = ref([])
const dialogVisible = ref(false)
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
  return map[role] || role
}

function getRoleType(role) {
  const map = { ADMIN: 'danger', PM: 'warning', MEMBER: 'primary' }
  return map[role] || 'info'
}

function openDialog(row) {
  if (row) {
    Object.assign(form, row)
  } else {
    form.id = null
    form.username = ''
    form.realName = ''
    form.email = ''
    form.roleCode = 'MEMBER'
    form.status = 1
  }
  dialogVisible.value = true
}

async function loadData() {
  const res = await getUserList()
  tableData.value = res.data || []
}

async function submitForm() {
  if (!form.username || !form.realName) {
    ElMessage.warning('请输入账号和姓名')
    return
  }
  if (form.id) {
    await updateUser(form.id, form)
  } else {
    await createUser(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.page-container {
  padding: 10px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>`
};

for (const [name, content] of Object.entries(files)) {
    const filePath = path.join(baseDir, name, "index.vue");
    fs.writeFileSync(filePath, content, "utf8");
    console.log("Written " + filePath);
}
