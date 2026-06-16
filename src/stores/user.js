import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
    state: () => ({
        token: localStorage.getItem('token') || '',
        username: localStorage.getItem('username') || '',
        nickname: localStorage.getItem('nickname') || '',    // 新增
        userId: localStorage.getItem('userId') || '',
    }),
    actions: {
        setLogin(token, username, nickname, userId) {
            this.token = token
            this.username = username
            this.nickname = nickname || username              // 如果没有昵称就用用户名
            this.userId = userId
            localStorage.setItem('token', token)
            localStorage.setItem('username', username)
            localStorage.setItem('nickname', this.nickname)
            localStorage.setItem('userId', userId)
        },
        logout() {
            this.token = ''
            this.username = ''
            this.nickname = ''
            this.userId = ''
            localStorage.clear()
        }
    }
})