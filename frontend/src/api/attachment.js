import request from '../utils/request'

export function getAttachmentList(moduleName, targetId) {
  return request.get(`/${moduleName}s/${targetId}/attachments`)
}

export function uploadAttachment(moduleName, targetId, file) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`/${moduleName}s/${targetId}/attachments`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function deleteAttachment(moduleName, targetId, attachmentId) {
  return request.delete(`/${moduleName}s/${targetId}/attachments/${attachmentId}`)
}

export async function downloadAttachment(attachment) {
  const token = localStorage.getItem('TOKEN')
  const response = await request.get(`/attachments/${attachment.id}/download`, {
    responseType: 'blob',
    headers: token
      ? {
          Authorization: `Bearer ${token}`
        }
      : undefined
  })

  const blob = response instanceof Blob ? response : new Blob([response])
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = attachment.fileName || '附件'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
