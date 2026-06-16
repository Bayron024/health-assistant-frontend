<template>
    <div class="login-container">
        <div class="login-card">
            <h2 class="title">登录</h2>
            <el-form :model="form" :rules="rules" ref="loginFormRef" label-width="0">
                <el-form-item prop="username">
                    <el-input v-model="form.username" placeholder="请输入账号" prefix-icon="UserFilled" size="large" />
                </el-form-item>
                <el-form-item prop="password">
                    <el-input v-model="form.password" type="password" placeholder="请输入密码" prefix-icon="Lock" size="large" show-password />
                </el-form-item>
                <el-form-item>
                    <el-button type="success" @click="handleLogin" :loading="loading" size="large" class="login-btn">登 录</el-button>
                </el-form-item>
            </el-form>
            <div class="bottom-link">
                没有账号？<router-link to="/register">立即注册 &gt;&gt;</router-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

    async function handleLogin() {
        if (!loginFormRef.value) return
        await loginFormRef.value.validate(async (valid) => {
            if (!valid) return
            loading.value = true
            try {
                // 1. 发送登录请求
                const res = await request.post('/user/login', {
                    username: form.username,
                    password: form.password,
                })
                const token = res.data   // 后端返回的数据直接在 data 里

                // 2. 临时保存，昵称暂用用户名
                userStore.setLogin(token, form.username, form.username, '')

                // 3. 获取用户完整信息（包括昵称）
                try {
                    const infoRes = await request.get('/user/info')
                    const nickname = infoRes.data.nickname || form.username
                    userStore.setLogin(token, form.username, nickname, infoRes.data.userId)
                } catch (e) {
                    // 如果获取失败，仍使用用户名作为昵称
                }

                ElMessage.success('登录成功')

                // 4. 跳转回之前页面，默认为首页
                const redirect = router.currentRoute.value.query.redirect || '/'
                router.push(redirect)
            } catch (error) {
                ElMessage.error(error.message || '登录失败')
            } finally {
                loading.value = false
            }
        })
    }
</script>

<style scoped>
    .login-container {
        min-height: 100vh;
        background: #f5f5f5;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .login-card {
        background: white;
        padding: 50px 40px;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.08);
        width: 400px;
    }

    .title {
        text-align: center;
        margin-bottom: 30px;
        color: #1B5E20;
        font-size: 24px;
    }

    .login-btn {
        width: 100%;
        background-color: #1B5E20;
        border: none;
        height: 46px;
        font-size: 16px;
    }

        .login-btn:hover {
            background-color: #2E7D32;
        }

    .bottom-link {
        text-align: center;
        font-size: 14px;
        color: #666;
    }

        .bottom-link a {
            color: #1B5E20;
            text-decoration: none;
        }
</style>