<template>
    <div class="history-page">
        <h2 style="color: #1B5E20; margin-bottom: 20px;">历史计划回顾（近三个月）</h2>

        <!-- 加载状态 -->
        <div v-if="loading" style="text-align: center; padding: 50px; color: #999;">
            <el-icon class="is-loading" :size="30"><Loading /></el-icon>
            <p>加载中...</p>
        </div>

        <!-- 无计划提示 -->
        <div v-else-if="planList.length === 0" style="text-align: center; color: #999; padding: 60px;">
            近三个月内还没有生成过计划，快去生成一个吧！
        </div>

        <!-- 计划列表 -->
        <div v-else class="plan-list">
            <el-card v-for="plan in planList"
                     :key="plan.planId"
                     shadow="hover"
                     class="plan-card">
                <div class="plan-card-content">
                    <span class="week-start" @click="viewDetail(plan.planId)" style="cursor: pointer;">
                        📅 周起始：{{ plan.weekStart }}
                    </span>
                    <div>
                        <el-button type="text" size="small" @click="viewDetail(plan.planId)">查看详情</el-button>
                        <el-button type="danger" size="small" @click="deletePlan(plan.planId)">删除</el-button>
                    </div>
                </div>
            </el-card>
        </div>

        <!-- 详情弹窗 -->
        <el-dialog v-model="dialogVisible"
                   title="计划详情"
                   width="800px"
                   top="5vh"
                   :close-on-click-modal="false">
            <div v-if="detailLoading" style="text-align: center; padding: 40px; color: #999;">
                <el-icon class="is-loading" :size="30"><Loading /></el-icon>
                <p>加载详情中...</p>
            </div>
            <div v-else-if="detailData" class="detail-container">
                <p class="week-label">📅 计划起始周：{{ detailData.weekStart }}</p>
                <div class="day-list">
                    <div v-for="(day, index) in detailData.dietPlan" :key="index" class="day-row">
                        <div class="day-label">
                            <span class="day-name">{{ day.day }}</span>
                        </div>
                        <div class="day-detail">
                            <div class="detail-section diet-section">
                                <div class="section-title">🍽️ 饮食</div>
                                <ul class="meal-list">
                                    <li v-for="meal in day.meals" :key="meal.type">
                                        <strong>{{ meal.type }}</strong>：{{ meal.items.join('、') }}
                                    </li>
                                </ul>
                            </div>
                            <div class="detail-section exercise-section" v-if="detailData.exercisePlan[index]">
                                <div class="section-title">🏃 运动</div>
                                <p class="exercise-desc">
                                    {{ detailData.exercisePlan[index].activities.join('、') }}
                                    <span v-if="detailData.exercisePlan[index].note" class="note">（{{ detailData.exercisePlan[index].note }}）</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <span v-else>无法加载计划详情。</span>
        </el-dialog>
    </div>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import request from '@/utils/request'
    import { ElMessage, ElMessageBox } from 'element-plus'
    import { Loading } from '@element-plus/icons-vue'

    const loading = ref(true)
    const planList = ref([])

    const dialogVisible = ref(false)
    const detailLoading = ref(false)
    const detailData = ref(null)

    onMounted(async () => {
        await fetchPlans()
    })

    async function fetchPlans() {
        loading.value = true
        try {
            const res = await request.get('/user/plan/history')
            if (res.data) {
                planList.value = res.data
            }
        } catch (error) {
            ElMessage.error('获取历史计划失败: ' + error.message)
        } finally {
            loading.value = false
        }
    }

    async function viewDetail(planId) {
        dialogVisible.value = true
        detailLoading.value = true
        detailData.value = null
        try {
            const res = await request.get(`/user/plan/${planId}`)
            detailData.value = res.data
        } catch (error) {
            ElMessage.error('获取计划详情失败: ' + error.message)
        } finally {
            detailLoading.value = false
        }
    }

    async function deletePlan(planId) {
        try {
            await ElMessageBox.confirm('确定要删除该计划吗？删除后无法恢复。', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            })
            await request.delete(`/user/plan/${planId}`)
            ElMessage.success('删除成功')
            await fetchPlans()
        } catch (error) {
            if (error !== 'cancel' && error !== 'close') {
                ElMessage.error('删除失败: ' + error.message)
            }
        }
    }
</script>

<style scoped>
    .history-page {
        max-width: 800px;
        margin: 0 auto;
    }

    .plan-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .plan-card {
        transition: transform 0.2s;
    }

        .plan-card:hover {
            transform: translateX(4px);
        }

    .plan-card-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .week-start {
        font-size: 16px;
        color: #333;
    }

    .detail-container {
        max-height: 65vh;
        overflow-y: auto;
        padding: 0 10px;
    }

    .week-label {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 20px;
        text-align: center;
        color: #333;
    }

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
    }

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