<template>
    <div class="register-container">
        <div class="register-card">
            <h2 class="title">注册</h2>
            <el-form :model="form" :rules="rules" ref="registerFormRef" label-width="0">
                <!-- 账号 -->
                <el-form-item prop="username">
                    <el-input v-model="form.username" placeholder="请输入账号（不超过15字）" prefix-icon="UserFilled" size="large" />
                </el-form-item>
                <!-- 密码 -->
                <el-form-item prop="password">
                    <el-input v-model="form.password" type="password" placeholder="请输入密码（6-20位，不含特殊符号）" prefix-icon="Lock" size="large" show-password />
                </el-form-item>
                <!-- 同意用户手册 -->
                <el-form-item prop="agreed">
                    <el-checkbox v-model="form.agreed">
                        <span>
                            已阅读并同意
                            <a href="#" @click.prevent="openManual">用户手册</a>
                        </span>
                    </el-checkbox>
                </el-form-item>
                <!-- 注册按钮 -->
                <el-form-item>
                    <el-button type="success" @click="handleRegister" :loading="loading" size="large" class="register-btn">注 册</el-button>
                </el-form-item>
            </el-form>
            <div class="bottom-link">
                已有账号？<router-link to="/login">返回登录</router-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()
const registerFormRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  agreed: false,
})

// 自定义校验：密码不能包含特殊符号
const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
    return
  }
  if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度为6-20位'))
    return
  }
  const specialRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
  if (specialRegex.test(value)) {
    callback(new Error('密码不能包含特殊符号'))
    return
  }
  callback()
}

const rules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { max: 15, message: '账号不能超过15个字', trigger: 'blur' },
  ],
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  agreed: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请先同意用户手册'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

// 打开用户手册（新页面）
function openManual() {
  window.open('/user-manual', '_blank')
}

// 注册处理
async function handleRegister() {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await request.post('/user/register', {
        username: form.username,
        password: form.password,
      })
      ElMessage.success('注册成功，即将跳转登录页')
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } catch (error) {
      ElMessage.error(error.message || '注册失败')
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
    .register-container {
        min-height: 100vh;
        background: #f5f5f5;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .register-card {
        background: white;
        padding: 50px 40px;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.08);
        width: 450px;
    }

    .title {
        text-align: center;
        margin-bottom: 30px;
        color: #1B5E20;
        font-size: 24px;
    }

    .register-btn {
        width: 100%;
        background-color: #1B5E20;
        border: none;
        height: 46px;
        font-size: 16px;
    }

        .register-btn:hover {
            background-color: #2E7D32;
        }

    .bottom-link {
        text-align: center;
        font-size: 14px;
        color: #666;
        margin-top: 10px;
    }

        .bottom-link a {
            color: #1B5E20;
            text-decoration: none;
        }

    /* 自定义勾选框中的链接样式 */
    .el-checkbox a {
        color: #1B5E20;
        text-decoration: underline;
    }
</style>