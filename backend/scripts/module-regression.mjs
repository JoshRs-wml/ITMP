import fs from 'node:fs/promises'

const base = process.argv[2] || 'http://127.0.0.1:18080/api'
const outputFile = new URL('./module-regression-result.json', import.meta.url)
const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
const results = []

function addResult(name, passed, detail) {
  results.push({ name, passed, detail })
}

async function callApi(method, url, body, token) {
  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  })
  return response.json()
}

function findBy(items, key, value) {
  return items.find(item => item && item[key] === value)
}

function recordsOf(payload) {
  return payload?.data?.records || []
}

const login = await callApi('POST', `${base}/auth/login`, { username: 'admin', password: '123456' })
const token = login?.data?.token
addResult('login_token', Boolean(token), 'OK')

const products = recordsOf(await callApi('GET', `${base}/products?pageNum=1&pageSize=100`, undefined, token))
const seedProduct = products[0]
const seedUserId = 1

const projectName = `[TEST] project-${stamp}`
const projectCreate = await callApi('POST', `${base}/projects`, {
  name: projectName,
  description: 'project for module test',
  ownerId: seedUserId,
  status: 'INIT'
}, token)
addResult('project_create', projectCreate.code === 200, `code=${projectCreate.code}`)

const projects = recordsOf(await callApi('GET', `${base}/projects?pageNum=1&pageSize=100`, undefined, token))
const project = findBy(projects, 'name', projectName)
if (!project) throw new Error('project not found')

const projectUpdatedName = `${projectName}-updated`
const projectUpdate = await callApi('PUT', `${base}/projects/${project.id}`, {
  id: project.id,
  name: projectUpdatedName,
  description: 'project updated',
  ownerId: seedUserId,
  startTime: null,
  endTime: null,
  status: 'IN_PROGRESS'
}, token)
addResult('project_update', projectUpdate.code === 200, `code=${projectUpdate.code}`)

const projectLogs = recordsOf(await callApi('GET', `${base}/logs?module=project&targetId=${project.id}&pageNum=1&pageSize=100`, undefined, token))
const projectEditLog = projectLogs.find(item => item.fieldName === 'name' && item.newValue === projectUpdatedName)
addResult('project_update_log', Boolean(projectEditLog), projectEditLog ? `logId=${projectEditLog.id}` : 'missing')

const projectDone = await callApi('PUT', `${base}/projects/${project.id}/status`, { status: 'DONE' }, token)
addResult('project_status_done', projectDone.code === 200, `code=${projectDone.code}`)

const projectBlock = await callApi('PUT', `${base}/projects/${project.id}`, {
  id: project.id,
  name: `${projectName}-after-done`,
  description: 'blocked',
  ownerId: seedUserId,
  startTime: null,
  endTime: null,
  status: 'DONE'
}, token)
addResult('project_done_block_update', projectBlock.code === 500, `code=${projectBlock.code}, message=${projectBlock.message}`)

const requirementTitle = `[TEST] requirement-${stamp}`
const requirementCreate = await callApi('POST', `${base}/requirements`, {
  productId: seedProduct.id,
  projectId: project.id,
  versionId: null,
  title: requirementTitle,
  description: 'requirement for module test',
  priority: 'P2',
  status: 'PENDING_REVIEW',
  estimateHours: 8
}, token)
addResult('requirement_create', requirementCreate.code === 200, `code=${requirementCreate.code}`)

const requirements = recordsOf(await callApi('GET', `${base}/requirements?pageNum=1&pageSize=100`, undefined, token))
const requirement = findBy(requirements, 'title', requirementTitle)
if (!requirement) throw new Error('requirement not found')

const requirementUpdatedTitle = `${requirementTitle}-updated`
const requirementUpdate = await callApi('PUT', `${base}/requirements/${requirement.id}`, {
  id: requirement.id,
  productId: requirement.productId,
  projectId: requirement.projectId,
  versionId: requirement.versionId,
  title: requirementUpdatedTitle,
  description: 'requirement updated',
  priority: 'P1',
  status: 'IN_DEV',
  estimateHours: 13
}, token)
addResult('requirement_update', requirementUpdate.code === 200, `code=${requirementUpdate.code}`)

const requirementLogs = recordsOf(await callApi('GET', `${base}/logs?module=requirement&targetId=${requirement.id}&pageNum=1&pageSize=100`, undefined, token))
const requirementEditLog = requirementLogs.find(item => item.fieldName === 'title' && item.newValue === requirementUpdatedTitle)
addResult('requirement_update_log', Boolean(requirementEditLog), requirementEditLog ? `logId=${requirementEditLog.id}` : 'missing')

const requirementDone = await callApi('PUT', `${base}/requirements/${requirement.id}/status`, { status: 'DONE' }, token)
addResult('requirement_status_done', requirementDone.code === 200, `code=${requirementDone.code}`)

const requirementBlock = await callApi('PUT', `${base}/requirements/${requirement.id}`, {
  id: requirement.id,
  productId: requirement.productId,
  projectId: requirement.projectId,
  versionId: requirement.versionId,
  title: `${requirementTitle}-after-done`,
  description: 'blocked',
  priority: 'P1',
  status: 'DONE',
  estimateHours: 21
}, token)
addResult('requirement_done_block_update', requirementBlock.code === 500, `code=${requirementBlock.code}, message=${requirementBlock.message}`)

const productName = `[TEST] product-${stamp}`
const productCreate = await callApi('POST', `${base}/products`, {
  name: productName,
  description: 'product for module test',
  ownerId: seedUserId,
  status: 1
}, token)
addResult('product_create', productCreate.code === 200, `code=${productCreate.code}`)

const freshProducts = recordsOf(await callApi('GET', `${base}/products?pageNum=1&pageSize=100`, undefined, token))
const product = findBy(freshProducts, 'name', productName)
if (!product) throw new Error('product not found')

const productUpdatedName = `${productName}-updated`
const productUpdate = await callApi('PUT', `${base}/products/${product.id}`, {
  id: product.id,
  name: productUpdatedName,
  description: 'product updated',
  ownerId: seedUserId,
  status: 1
}, token)
addResult('product_update', productUpdate.code === 200, `code=${productUpdate.code}`)

const productLogs = recordsOf(await callApi('GET', `${base}/logs?module=product&targetId=${product.id}&pageNum=1&pageSize=100`, undefined, token))
const productEditLog = productLogs.find(item => item.fieldName === 'name' && item.newValue === productUpdatedName)
addResult('product_update_log', Boolean(productEditLog), productEditLog ? `logId=${productEditLog.id}` : 'missing')

const versionCode = `test-${stamp}`
const versionName = `[TEST] version-${stamp}`
const versionCreate = await callApi('POST', `${base}/versions`, {
  productId: seedProduct.id,
  projectId: project.id,
  versionCode,
  versionName,
  goal: 'module test',
  description: 'version for module test',
  ownerId: seedUserId,
  planStartTime: null,
  planEndTime: null,
  releaseTime: null,
  status: 'PLANNING'
}, token)
addResult('version_create', versionCreate.code === 200, `code=${versionCreate.code}`)

const versions = recordsOf(await callApi('GET', `${base}/versions?pageNum=1&pageSize=100`, undefined, token))
const version = findBy(versions, 'versionCode', versionCode)
if (!version) throw new Error('version not found')

const releaseRequirementTitle = `[TEST] release-req-${stamp}`
const releaseRequirementCreate = await callApi('POST', `${base}/requirements`, {
  productId: seedProduct.id,
  projectId: project.id,
  versionId: null,
  title: releaseRequirementTitle,
  description: 'for version release test',
  priority: 'P2',
  status: 'IN_DEV',
  estimateHours: 5
}, token)
addResult('version_related_requirement_create', releaseRequirementCreate.code === 200, `code=${releaseRequirementCreate.code}`)

const requirements2 = recordsOf(await callApi('GET', `${base}/requirements?pageNum=1&pageSize=100`, undefined, token))
const releaseRequirement = findBy(requirements2, 'title', releaseRequirementTitle)
if (!releaseRequirement) throw new Error('release requirement not found')

const releaseTaskTitle = `[TEST] release-task-${stamp}`
const releaseTaskCreate = await callApi('POST', `${base}/tasks`, {
  title: releaseTaskTitle,
  requirementId: releaseRequirement.id,
  assigneeId: seedUserId,
  priority: 'P2',
  status: 'TODO',
  description: 'for version release test'
}, token)
addResult('version_related_task_create', releaseTaskCreate.code === 200, `code=${releaseTaskCreate.code}`)

const tasks = recordsOf(await callApi('GET', `${base}/tasks?pageNum=1&pageSize=100`, undefined, token))
const releaseTask = findBy(tasks, 'title', releaseTaskTitle)
if (!releaseTask) throw new Error('release task not found')

const taskWorkLog = await callApi('PUT', `${base}/tasks/${releaseTask.id}`, {
  id: releaseTask.id,
  projectId: releaseTask.projectId,
  requirementId: releaseTask.requirementId,
  versionId: releaseTask.versionId,
  title: releaseTask.title,
  description: releaseTask.description,
  assigneeId: releaseTask.assigneeId,
  priority: releaseTask.priority,
  status: releaseTask.status,
  startTime: releaseTask.startTime,
  endTime: releaseTask.endTime,
  dueTime: releaseTask.dueTime,
  workHours: 2
}, token)
addResult('task_workhours_update', taskWorkLog.code === 200, `code=${taskWorkLog.code}`)

const taskWorkLog2 = await callApi('PUT', `${base}/tasks/${releaseTask.id}`, {
  id: releaseTask.id,
  projectId: releaseTask.projectId,
  requirementId: releaseTask.requirementId,
  versionId: releaseTask.versionId,
  title: releaseTask.title,
  description: releaseTask.description,
  assigneeId: releaseTask.assigneeId,
  priority: releaseTask.priority,
  status: releaseTask.status,
  startTime: releaseTask.startTime,
  endTime: releaseTask.endTime,
  dueTime: releaseTask.dueTime,
  workHours: 3
}, token)
addResult('task_workhours_update_second', taskWorkLog2.code === 200, `code=${taskWorkLog2.code}`)

const releaseTaskAfterHours = (await callApi('GET', `${base}/tasks/${releaseTask.id}`, undefined, token)).data
addResult('task_workhours_accumulate', String(releaseTaskAfterHours.workHours) === '5', `workHours=${releaseTaskAfterHours.workHours}`)

const versionUpdatedName = `${versionName}-updated`
const versionUpdate = await callApi('PUT', `${base}/versions/${version.id}`, {
  id: version.id,
  productId: version.productId,
  projectId: version.projectId,
  versionCode: version.versionCode,
  versionName: versionUpdatedName,
  goal: 'module test updated',
  description: 'version updated',
  ownerId: seedUserId,
  planStartTime: version.planStartTime,
  planEndTime: version.planEndTime,
  releaseTime: version.releaseTime,
  status: 'IN_DEV'
}, token)
addResult('version_update', versionUpdate.code === 200, `code=${versionUpdate.code}`)

const versionBindRequirements = await callApi('POST', `${base}/versions/${version.id}/bind-requirements`, {
  ids: [releaseRequirement.id]
}, token)
addResult('version_bind_requirements', versionBindRequirements.code === 200, `code=${versionBindRequirements.code}`)

const versionBindTasks = await callApi('POST', `${base}/versions/${version.id}/bind-tasks`, {
  ids: [releaseTask.id]
}, token)
addResult('version_bind_tasks', versionBindTasks.code === 200, `code=${versionBindTasks.code}`)

const releaseRequirementBound = (await callApi('GET', `${base}/requirements/${releaseRequirement.id}`, undefined, token)).data
const releaseTaskBound = (await callApi('GET', `${base}/tasks/${releaseTask.id}`, undefined, token)).data
addResult('version_bind_requirement_persisted', releaseRequirementBound.versionId === version.id, `versionId=${releaseRequirementBound.versionId}`)
addResult('version_bind_task_persisted', releaseTaskBound.versionId === version.id, `versionId=${releaseTaskBound.versionId}`)

const versionLogs = recordsOf(await callApi('GET', `${base}/logs?module=version&targetId=${version.id}&pageNum=1&pageSize=100`, undefined, token))
const versionEditLog = versionLogs.find(item => item.fieldName === 'versionName' && item.newValue === versionUpdatedName)
const versionBindReqLog = versionLogs.find(item => item.fieldName === 'requirementBindings' && String(item.newValue || '').includes(String(releaseRequirement.id)))
const versionBindTaskLog = versionLogs.find(item => item.fieldName === 'taskBindings' && String(item.newValue || '').includes(String(releaseTask.id)))
addResult('version_update_log', Boolean(versionEditLog), versionEditLog ? `logId=${versionEditLog.id}` : 'missing')
addResult('version_bind_requirement_log', Boolean(versionBindReqLog), versionBindReqLog ? `logId=${versionBindReqLog.id}` : 'missing')
addResult('version_bind_task_log', Boolean(versionBindTaskLog), versionBindTaskLog ? `logId=${versionBindTaskLog.id}` : 'missing')

const versionRelease = await callApi('POST', `${base}/versions/${version.id}/release`, undefined, token)
addResult('version_release', versionRelease.code === 200, `code=${versionRelease.code}, message=${versionRelease.message}`)

const versionReleaseBlock = await callApi('PUT', `${base}/versions/${version.id}`, {
  id: version.id,
  productId: version.productId,
  projectId: version.projectId,
  versionCode: version.versionCode,
  versionName: `${versionName}-after-release`,
  goal: 'blocked',
  description: 'blocked',
  ownerId: seedUserId,
  planStartTime: version.planStartTime,
  planEndTime: version.planEndTime,
  releaseTime: null,
  status: 'RELEASED'
}, token)
addResult('version_release_block_update', versionReleaseBlock.code === 500, `code=${versionReleaseBlock.code}, message=${versionReleaseBlock.message}`)

const versionBindAfterRelease = await callApi('POST', `${base}/versions/${version.id}/bind-requirements`, {
  ids: [releaseRequirement.id]
}, token)
addResult('version_release_block_bind', versionBindAfterRelease.code === 500, `code=${versionBindAfterRelease.code}, message=${versionBindAfterRelease.message}`)

const releasedRequirement = (await callApi('GET', `${base}/requirements/${releaseRequirement.id}`, undefined, token)).data
addResult('version_release_updates_requirement_status', releasedRequirement.status === 'RELEASED', `status=${releasedRequirement.status}`)

const releasedRequirementBlock = await callApi('PUT', `${base}/requirements/${releaseRequirement.id}`, {
  id: releasedRequirement.id,
  productId: releasedRequirement.productId,
  projectId: releasedRequirement.projectId,
  versionId: releasedRequirement.versionId,
  title: `${releaseRequirementTitle}-after-release`,
  description: 'blocked after release',
  priority: 'P1',
  status: 'RELEASED',
  estimateHours: 9
}, token)
addResult('released_requirement_block_update', releasedRequirementBlock.code === 500, `code=${releasedRequirementBlock.code}, message=${releasedRequirementBlock.message}`)

const summary = {
  total: results.length,
  passed: results.filter(item => item.passed).length,
  failed: results.filter(item => !item.passed).length,
  results
}

await fs.writeFile(outputFile, JSON.stringify(summary, null, 2), 'utf8')
console.log(JSON.stringify(summary))
