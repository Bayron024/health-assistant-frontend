<template>
    <div class="dashboard">
        <!-- 左侧菜单 -->
        <div class="sidebar">
            <div v-for="item in menuItems"
                 :key="item.path"
                 :class="['menu-item', { active: currentPath === item.path }]"
                 @click="navigate(item.path)">
                {{ item.label }}
            </div>
        </div>
        <!-- 右侧内容 -->
        <div class="content">
            <router-view />
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const menuItems = [
  { path: '/dashboard/profile', label: '个人健康档案' },
  { path: '/dashboard/plan', label: 'AI 计划生成' },
  { path: '/dashboard/weight', label: '体重追踪' },
  { path: '/dashboard/history', label: '历史计划回顾' },
]

const currentPath = computed(() => route.path)

function navigate(path) {
  router.push(path)
}
</script>

<style scoped>
    .dashboard {
        display: flex;
        height: 100%; /* 关键：继承父层高度 */
        background: #f5f5f5;
    }

    .sidebar {
        width: 200px;
        flex-shrink: 0;
        background: white;
        border-right: 1px solid #e0e0e0;
        padding: 20px 0;
        display: flex;
        flex-direction: column;
        overflow-y: auto; /* 如果菜单项很多，侧栏自己滚动 */
    }

    .content {
        flex: 1;
        padding: 30px;
        background: white;
        margin: 20px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        overflow-y: auto; /* 内容区滚动 */
    }

    .menu-item {
        padding: 14px 24px;
        font-size: 15px;
        color: #333;
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
    }

        .menu-item:hover {
            background: #f0f0f0;
        }

        .menu-item.active {
            background: #1B5E20;
            color: white;
            font-weight: bold;
        }

</style>