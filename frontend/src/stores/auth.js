import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('TOKEN') || '',
    userInfo: JSON.parse(localStorage.getItem('USER_INFO') || '{}')
  }),
  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('TOKEN', token)
    },
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      localStorage.setItem('USER_INFO', JSON.stringify(userInfo || {}))
    },
    logout() {
      this.token = ''
      this.userInfo = {}
      localStorage.removeItem('TOKEN')
      localStorage.removeItem('USER_INFO')
    }
  }
})
