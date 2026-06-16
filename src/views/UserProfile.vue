<template>
    <div class="user-profile">
        <h2>个人信息</h2>
        <el-form :model="form" label-width="100px" class="profile-form">
            <el-form-item label="用户名">
                <el-input v-model="form.username" disabled />
            </el-form-item>
            <el-form-item label="昵称">
                <el-input v-model="form.nickname" placeholder="请输入昵称" />
            </el-form-item>
            <el-form-item label="新密码">
                <el-input v-model="form.newPassword" type="password" placeholder="留空则不修改密码" show-password />
            </el-form-item>
            <el-form-item>
                <el-button type="success" @click="save">保存修改</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const form = reactive({
  username: '',
  nickname: '',
  newPassword: '',
})

onMounted(async () => {
  try {
    const res = await request.get('/user/info')
    form.username = res.data.username
    form.nickname = res.data.nickname || ''
  } catch (e) {
    ElMessage.error('获取用户信息失败')
  }
})

async function save() {
  try {
    await request.put('/user/update', {
      nickname: form.nickname,
      newPassword: form.newPassword,
    })
    ElMessage.success('修改成功')
    // 更新本地存储和 Pinia 中的昵称
    const newNick = form.nickname || form.username
      userStore.setLogin(userStore.token, newNick, newNick, userStore.userId)
  } catch (e) {
    ElMessage.error(e.message || '修改失败')
  }
}
</script>

<style scoped>
    .user-profile {
        max-width: 500px;
        margin: 40px auto;
        padding: 30px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    h2 {
        color: #1B5E20;
        margin-bottom: 30px;
        text-align: center;
    }

    .profile-form {
        margin-top: 20px;
    }
</style>