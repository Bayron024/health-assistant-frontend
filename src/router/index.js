import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'

import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import UserManual from '@/views/UserManual.vue'
import Home from '@/views/Home.vue'
import About from '@/views/About.vue'
import Profile from '@/views/Profile.vue'             // 板块1
import PlanGenerate from '@/views/PlanGenerate.vue'   // 板块2
import Weight from '@/views/Weight.vue'              // 板块3
import History from '@/views/History.vue'            // 板块4
import UserProfile from '@/views/UserProfile.vue'     // 个人信息

const routes = [
    { path: '/login', name: 'Login', component: Login },
    { path: '/register', name: 'Register', component: Register },
    { path: '/user-manual', name: 'UserManual', component: UserManual },

    {
        path: '/',
        component: MainLayout,
        children: [
            { path: '', name: 'Home', component: Home },
            { path: 'about', name: 'About', component: About },
            { path: 'profile', name: 'UserProfile', component: UserProfile, meta: { requiresAuth: true } },
            {
                path: 'dashboard',
                component: DashboardLayout,
                meta: { requiresAuth: true },
                children: [
                    { path: 'profile', name: 'Profile', component: Profile },
                    { path: 'plan', name: 'PlanGenerate', component: PlanGenerate },
                    { path: 'weight', name: 'Weight', component: Weight },
                    { path: 'history', name: 'History', component: History },
                    { path: '', redirect: '/dashboard/profile' },
                ],
            },
        ],
    },

    { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    if (to.meta.requiresAuth && !token) {
        next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
        next()
    }
})

export default router