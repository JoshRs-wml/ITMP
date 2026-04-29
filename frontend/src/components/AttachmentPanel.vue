<template>
  <div class="attachment-panel">
    <div class="attachment-toolbar">
      <el-upload
        :show-file-list="false"
        :http-request="handleUploadRequest"
        :disabled="!targetId"
      >
        <el-button type="primary" :disabled="!targetId">上传附件</el-button>
      </el-upload>
      <span class="attachment-tip">支持项目、需求、任务的附件上传与下载</span>
    </div>

    <el-table v-if="attachments.length > 0" :data="attachments" border stripe>
      <el-table-column prop="fileName" label="文件名" min-width="240" show-overflow-tooltip />
      <el-table-column label="大小" width="120">
        <template #default="{ row }">
          {{ formatFileSize(row.fileSize) }}
        </template>
      </el-table-column>
      <el-table-column label="上传人" width="120">
        <template #default="{ row }">
          {{ getUserLabel(row.createBy) }}
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="上传时间" width="180" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDownload(row)">下载</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-else description="暂无附件" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deleteAttachment, downloadAttachment, getAttachmentList, uploadAttachment } from '../api/attachment'

const props = defineProps({
  moduleName: {
    type: String,
    required: true
  },
  targetId: {
    type: [Number, String],
    default: null
  },
  resolveUserName: {
    type: Function,
    default: null
  }
})

const attachments = ref([])

watch(
  () => [props.moduleName, props.targetId],
  () => {
    loadAttachments()
  },
  { immediate: true }
)

async function loadAttachments() {
  if (!props.targetId) {
    attachments.value = []
    return
  }
  const res = await getAttachmentList(props.moduleName, props.targetId)
  attachments.value = res.data || []
}

async function handleUploadRequest(option) {
  try {
    await uploadAttachment(props.moduleName, props.targetId, option.file)
    ElMessage.success('附件上传成功')
    await loadAttachments()
    option.onSuccess?.()
  } catch (error) {
    option.onError?.(error)
  }
}

async function handleDownload(row) {
  await downloadAttachment(row)
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除附件“${row.fileName}”吗？`, '删除确认', {
    type: 'warning'
  })
  await deleteAttachment(props.moduleName, props.targetId, row.id)
  ElMessage.success('附件已删除')
  await loadAttachments()
}

function formatFileSize(size) {
  const value = Number(size || 0)
  if (value < 1024) {
    return `${value} B`
  }
  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`
  }
  if (value < 1024 * 1024 * 1024) {
    return `${(value / 1024 / 1024).toFixed(1)} MB`
  }
  return `${(value / 1024 / 1024 / 1024).toFixed(1)} GB`
}

function getUserLabel(userId) {
  if (!userId) {
    return '-'
  }
  return props.resolveUserName ? props.resolveUserName(userId) : `用户${userId}`
}
</script>

<style scoped>
.attachment-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.attachment-tip {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
</style>
