import axios from 'axios'

const request = axios.create({
    // 后端地址（如果后端在另一台电脑，替换为实际 IP，例如 'http://192.168.1.100:8080/api'）
    baseURL: 'http://localhost:8080/api',
    timeout: 30000,
})

// 请求拦截器：自动携带 token
request.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// 响应拦截器：统一处理错误
request.interceptors.response.use(
    response => {
        const res = response.data
        if (res.code !== 200) {
            console.error(res.message)
            return Promise.reject(new Error(res.message || '请求失败'))
        }
        return res
    },
    error => {
        if (error.response?.status === 401) {
            localStorage.clear()
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export default request