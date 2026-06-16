<template>
    <div class="plan-generate">
        <h2 style="color: #1B5E20; margin-bottom: 20px;">AI 计划生成</h2>

        <!-- 生成按钮区域 -->
        <div class="action-area" v-if="!planData && !errorMsg">
            <p class="desc">根据您的健康档案，AI 将为您生成个性化的7天饮食和运动计划。</p>
            <el-button type="success" size="large" @click="generatePlan" :loading="loading" round>
                {{ loading ? '正在生成中...' : '生成一周计划' }}
            </el-button>
        </div>

        <!-- 加载动画 -->
        <div v-if="loading" class="loading-area">
            <el-icon class="is-loading" :size="40"><Loading /></el-icon>
            <p style="color: #666; margin-top: 10px;">AI 正在为您定制计划，请稍候...</p>
        </div>

        <!-- 错误信息 -->
        <el-alert v-if="errorMsg" type="error" :title="errorMsg" show-icon @close="errorMsg=''" style="margin-bottom:20px;" />

        <!-- 计划展示卡片 -->
        <!-- 计划展示：每天一横排 -->
        <div v-if="planData" class="plan-result">
            <p class="week-label">📅 计划起始周：{{ planData.weekStart }}</p>
            <div class="day-list">
                <div v-for="(day, index) in planData.dietPlan" :key="index" class="day-row">
                    <div class="day-label">
                        <span class="day-name">{{ day.day }}</span>
                    </div>
                    <div class="day-detail">
                        <!-- 饮食部分 -->
                        <div class="detail-section diet-section">
                            <div class="section-title">🍽️ 饮食</div>
                            <ul class="meal-list">
                                <li v-for="meal in day.meals" :key="meal.type">
                                    <strong>{{ meal.type }}</strong>：{{ meal.items.join('、') }}
                                </li>
                            </ul>
                        </div>
                        <!-- 运动部分 -->
                        <div class="detail-section exercise-section" v-if="planData.exercisePlan[index]">
                            <div class="section-title">🏃 运动</div>
                            <p class="exercise-desc">
                                {{ planData.exercisePlan[index].activities.join('、') }}
                                <span v-if="planData.exercisePlan[index].note" class="note">（{{ planData.exercisePlan[index].note }}）</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 已有计划时可重新生成 -->
        <div v-if="planData" style="margin-top: 30px; text-align: center;">
            <el-button type="success" @click="regenerate">重新生成计划</el-button>
        </div>
    </div>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import request from '@/utils/request'
    import { ElMessage } from 'element-plus'
    import { Loading } from '@element-plus/icons-vue'

    const loading = ref(false)
    const planData = ref(null)
    const errorMsg = ref('')

    // 页面加载时，尝试获取最新计划（避免切换丢失）
    onMounted(async () => {
        try {
            const res = await request.get('/user/plan/history')
            if (res.data && res.data.length > 0) {
                // 获取最新（第一条）计划的详情
                const latest = res.data[0]
                const detail = await request.get(`/user/plan/${latest.planId}`)
                planData.value = detail.data
            }
        } catch (e) {
            // 静默处理，没有计划则显示生成按钮
        }
    })

    async function generatePlan() {
        loading.value = true
        errorMsg.value = ''
        try {
            const res = await request.post('/user/plan/generate')
            planData.value = res.data
            ElMessage.success('计划生成成功')
        } catch (error) {
            errorMsg.value = error.message || '生成失败，请稍后重试。可能需要先完善档案。'
        } finally {
            loading.value = false
        }
    }

    function regenerate() {
        planData.value = null
    }
</script>

<style scoped>
    .plan-result {
        max-width: 900px;
        margin: 20px auto 0;
    }

    .week-label {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 24px;
        text-align: center;
        color: #333;
    }
    /* 每天一横排列表 */
    .day-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .day-row {
        display: flex;
        align-items: stretch;
        background: #ffffff;
        border: 1px solid #e8e8e8;
        border-radius: 8px;
        overflow: hidden;
        transition: box-shadow 0.2s;
    }

        .day-row:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
    /* 左侧日期区块 */
    .day-label {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100px;
        background: #f5f9f5;
        border-right: 1px solid #e0e0e0;
        flex-shrink: 0;
    }

    .day-name {
        font-size: 20px;
        font-weight: bold;
        color: #1B5E20;
    }
    /* 右侧详细内容 */
    .day-detail {
        flex: 1;
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .detail-section {
        margin-bottom: 4px;
    }

    .section-title {
        font-size: 15px;
        font-weight: bold;
        color: #2c3e50;
        margin-bottom: 8px;
        border-bottom: 1px dashed #ddd;
        padding-bottom: 4px;
    }

    .meal-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }

        .meal-list li {
            margin-bottom: 6px;
            font-size: 14px;
            color: #444;
        }

    .exercise-desc {
        font-size: 14px;
        color: #444;
        margin: 0;
    }

    .note {
        color: #888;
        font-size: 13px;
    }
</style>