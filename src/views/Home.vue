<template>
    <div class="home-page">
        <!-- 标题区域 -->
        <div class="hero-title">
            <h1>欢迎来到 AI-HeathManagement</h1>
            <p class="subtitle">智能健康助手，为你定制个性化饮食与运动计划</p>
        </div>

        <!-- 四个特色卡片 -->
        <div class="feature-cards">
            <div class="card" v-for="(item, index) in features" :key="index"
                 :style="{ animationDelay: index * 0.2 + 's' }">
                <img :src="item.img" :alt="item.title" class="card-img" />
                <div class="card-text">{{ item.title }}</div>
            </div>
        </div>

        <!-- 立即体验按钮 -->
        <div class="cta-wrapper" style="animation-delay: 1s;">
            <button class="cta-button" @click="$router.push('/dashboard')">立即体验</button>
        </div>
    </div>
</template>

<script setup>
import healthImg from '@/assets/health.png'
import dietImg from '@/assets/diet.png'
import sportImg from '@/assets/sport.png'
import customersImg from '@/assets/customers.png'

const features = [
  { img: healthImg, title: '健康管理' },
  { img: dietImg, title: '饮食建议' },
  { img: sportImg, title: '运动计划' },
  { img: customersImg, title: '个性定制' },
]
</script>

<style scoped>
    .home-page {
        text-align: center;
        padding: 60px 20px;
        background: white;
    }

    .hero-title h1 {
        font-size: 36px;
        color: #1B5E20;
        margin-bottom: 10px;
    }

    .subtitle {
        font-size: 18px;
        color: #666;
        margin-bottom: 60px;
    }

    /* 卡片容器 */
    .feature-cards {
        display: flex;
        justify-content: center;
        flex-wrap: nowrap;
        gap: 40px;
        margin-bottom: 60px;
    }

    /* 单个卡片 */
    .card {
        width: 200px;
        opacity: 0;
        animation: fadeInUp 0.6s ease forwards;
    }

    /* 卡片图片 */
    .card-img {
        width: 100%;
        height: auto;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        transition: transform 0.3s;
    }

        .card-img:hover {
            transform: translateY(-5px);
        }

    /* 卡片文字 */
    .card-text {
        margin-top: 12px;
        font-size: 18px;
        color: #333;
    }

    /* 立即体验按钮 */
    .cta-wrapper {
        opacity: 0;
        animation: fadeInUp 0.6s ease forwards;
    }

    .cta-button {
        background-color: #1B5E20;
        color: white;
        border: none;
        padding: 14px 48px;
        font-size: 18px;
        border-radius: 30px;
        cursor: pointer;
        transition: background 0.3s, transform 0.2s;
    }

        .cta-button:hover {
            background-color: #2E7D32;
            transform: scale(1.05);
        }

    /* 淡入上移动画 */
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
</style>