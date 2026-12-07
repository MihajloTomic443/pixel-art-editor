import { defineStore } from 'pinia'

const savedUser = localStorage.getItem('auth')
const user = savedUser ? JSON.parse(savedUser) : null

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: user?.token ?? null,
    userId: user?.userId ?? null,
    username: user?.username ?? null,
    message: '',
    messageType: ''
  }),

  getters: {
    isLoggedIn: (state) => state.token !== null
  },

  actions: {
    setUser(token: string, userId: string, username: string) {
      this.token = token
      this.userId = userId
      this.username = username

      localStorage.setItem('auth', JSON.stringify({
        token: token,
        userId: userId,
        username: username
      }))
    },

    logout() {
      this.token = null
      this.userId = null
      this.username = null

      localStorage.removeItem('auth')
    },

    setMessage(message: string, type: string){
        this.message = message
        this.messageType = type
    },

    clearMessage(){
        this.message = ''
        this.messageType = ''
    }
  }
})