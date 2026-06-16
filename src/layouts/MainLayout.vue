<template>
    <div class="app-container">
        <!-- 顶部导航栏 -->
        <div class="header">
            <div class="header-left" @click="$router.push('/')">
                AI-HealthManagement
            </div>
            <div class="header-center">
                <router-link to="/" class="nav-item">首页</router-link>
                <router-link to="/dashboard" class="nav-item">计划</router-link>
                <router-link to="/about" class="nav-item">关于</router-link>
            </div>
            <div class="header-right">
                <!-- 已登录：头像 + 下拉菜单 -->
                <el-dropdown v-if="isLoggedIn" trigger="click">
                    <span class="user-avatar">
                        <el-avatar :size="34" icon="UserFilled" />
                        <span class="username">{{ username }}</span>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item @click="$router.push('/profile')">我的信息</el-dropdown-item>
                            <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
                <!-- 未登录：登录按钮 -->
                <el-button v-else type="primary" size="small" round @click="$router.push('/login')">登录</el-button>
            </div>
        </div>

        <!-- 页面主体内容 -->
        <div class="main-content">
            <router-view />
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'  // 稍后创建
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()
const isLoggedIn = computed(() => userStore.token !== '')
const username = computed(() => userStore.nickname || userStore.username || '用户')

function logout() {
  userStore.logout()
  router.push('/')
}
</script>

<style scoped>
    .app-container {
        display: flex;
        flex-direction: column;
        height: 100vh; /* 改为 100vh 固定高度 */
        background: #ffffff;
    }

    .header {
        /* 你的原有样式保留，但确保 height: 60px */
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #1B5E20;
        color: white;
        padding: 0 30px;
        height: 60px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        flex-shrink: 0; /* 禁止收缩 */
    }

    .main-content {
        flex: 1; /* 占据剩余高度 */
        overflow: hidden; /* 防止溢出，滚动由子组件处理 */
        /* 移除 min-height，之前是 min-height: calc(100vh - 60px); 现在不需要了 */
    }

    .header {
        display: flex;
        align-items: center;
        justify-content: space-between; /* 左中右自然分散 */
        background-color: #1B5E20;
        color: white;
        padding: 0 30px;
        height: 60px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        flex-shrink: 0;
        overflow: hidden; /* 防止子元素溢出 */
    }

    .header-left {
        font-size: 24px;
        font-weight: bold;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
    }

    .header-center {
        display: flex;
        gap: 40px;
        flex: 1; /* 占据剩余空间 */
        margin-left: 50px;
    }

    .header-right {
        display: flex;
        align-items: center;
        color: white;
        flex-shrink: 0;
        white-space: nowrap; /* 禁止文字换行 */
    }

    .nav-item {
        color: white;
        text-decoration: none;
        font-size: 16px;
        padding: 8px 12px;
        border-radius: 4px;
        transition: background 0.2s;
    }

        .nav-item:hover,
        .nav-item.router-link-exact-active {
            background-color: rgba(255,255,255,0.2);
        }

    .header-right {
        display: flex;
        align-items: center;
        color: white;
    }

    .user-avatar {
        display: flex;
        align-items: center;
        cursor: pointer;
        gap: 8px;
    }

    .username {
        font-size: 14px;
        color: white;
    }

    /* 主内容区域 */
    .main-content {
        min-height: calc(100vh - 60px);
    }
</style>