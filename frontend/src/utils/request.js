import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('TOKEN')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    if (response.config?.responseType === 'blob') {
      return response.data
    }
    const res = response.data
    if (res.code !== 200) {
      if (res.code === 401 || res.message === '未登录或Token无效') {
        localStorage.removeItem('TOKEN')
        localStorage.removeItem('USER_INFO')
        window.location.href = '/login'
      } else {
        ElMessage.error(res.message || '请求失败')
      }
      return Promise.reject(res)
    }
    return res
  },
  (error) => {
    ElMessage.error(error.response?.data?.message || '网络异常')
    if (error.response?.status === 401 || error.response?.data?.message === '未登录或Token无效') {
      localStorage.removeItem('TOKEN')
      localStorage.removeItem('USER_INFO')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default request
