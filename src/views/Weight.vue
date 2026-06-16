<template>
    <div class="weight-page">
        <h2 style="color: #1B5E20; margin-bottom: 20px;">体重追踪</h2>

        <!-- 添加体重记录 -->
        <el-card shadow="never" class="add-card">
            <el-form :model="recordForm" :rules="rules" ref="recordFormRef" inline label-width="80px">
                <el-form-item label="日期" prop="date">
                    <el-date-picker v-model="recordForm.date"
                                    type="date"
                                    placeholder="选择日期"
                                    value-format="YYYY-MM-DD"
                                    :disabledDate="disableFutureDate" />
                </el-form-item>
                <el-form-item label="体重" prop="weight">
                    <el-input-number v-model="recordForm.weight" :min="20" :max="300" :precision="1" placeholder="kg" />
                </el-form-item>
                <el-form-item>
                    <el-button type="success" @click="addRecord" :loading="adding">记录</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 历史记录表格 -->
        <el-card shadow="never" class="table-card" v-if="records.length > 0">
            <el-table :data="tableData" border stripe style="width: 100%">
                <el-table-column prop="date" label="日期" width="180" />
                <el-table-column prop="weight" label="体重 (kg)" width="180" />
                <el-table-column label="操作" width="100">
                    <template #default="scope">
                        <el-button type="danger" size="small" @click="deleteRecord(scope.row.id)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>

        <!-- 趋势图 -->
        <el-card shadow="never" class="chart-card" v-if="records.length > 1">
            <div ref="chartRef" style="width: 100%; height: 350px;"></div>
        </el-card>

        <!-- 无数据提示 -->
        <div v-if="!loading && records.length === 0" style="text-align: center; color: #999; padding: 60px;">
            暂无体重记录，请添加第一条。
        </div>
    </div>
</template>

<script setup>
    import { ref, reactive, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
    import request from '@/utils/request'
    import { ElMessage, ElMessageBox } from 'element-plus'
    import * as echarts from 'echarts'

    // 已有的 onMounted 中初始化图表后，添加事件监听
    let resizeHandler = null;

    onMounted(async () => {
        // ... 原有的获取记录代码
        await fetchRecords();
        nextTick(() => updateChart());
        resizeHandler = () => { chartInstance?.resize(); };
        window.addEventListener('resize', resizeHandler);
    });

    onUnmounted(() => {
        if (resizeHandler) window.removeEventListener('resize', resizeHandler);
        chartInstance?.dispose();
    });

    const recordFormRef = ref(null)
    const records = ref([])
    const adding = ref(false)
    const loading = ref(true)

    const recordForm = reactive({
        date: '',
        weight: null,
    })

    const rules = {
        date: [{ required: true, message: '请选择日期', trigger: 'change' }],
        weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
    }

    // 禁止选择今天之后的日期
    function disableFutureDate(date) {
        return date.getTime() > Date.now()
    }

    // 表格数据
    const tableData = computed(() => {
        return records.value.map(r => ({
            id: r.id,
            date: r.date,
            weight: r.weight,
        }))
    })

    // 图表容器
    const chartRef = ref(null)
    let chartInstance = null

    // 页面加载：获取所有体重记录
    onMounted(async () => {
        await fetchRecords()
    })

    async function fetchRecords() {
        loading.value = true
        try {
            const res = await request.get('/user/weight/records')
            if (res.data) {
                records.value = res.data
            }
        } catch (error) {
            ElMessage.error('获取体重记录失败: ' + error.message)
        } finally {
            loading.value = false
            nextTick(() => updateChart())
        }
    }

    // 添加记录
    async function addRecord() {
        if (!recordFormRef.value) return
        await recordFormRef.value.validate(async (valid) => {
            if (!valid) return
            adding.value = true
            try {
                await request.post('/user/weight/record', {
                    date: recordForm.date,
                    weight: recordForm.weight,
                })
                ElMessage.success('记录成功')
                recordForm.date = ''
                recordForm.weight = null
                await fetchRecords()
            } catch (error) {
                ElMessage.error('记录失败: ' + error.message)
            } finally {
                adding.value = false
            }
        })
    }

    // 删除记录
    async function deleteRecord(recordId) {
        try {
            await ElMessageBox.confirm('确定要删除该条记录吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            })
            await request.delete(`/user/weight/record/${recordId}`)
            ElMessage.success('删除成功')
            await fetchRecords()
        } catch (error) {
            if (error !== 'cancel' && error !== 'close') {
                ElMessage.error('删除失败: ' + error.message)
            }
        }
    }

    // 更新图表
    function updateChart() {
        if (!chartRef.value || records.value.length < 1) return
        if (!chartInstance) {
            chartInstance = echarts.init(chartRef.value)
        }
        const dates = records.value.map(r => r.date)
        const weights = records.value.map(r => r.weight)
        chartInstance.setOption({
            title: { text: '体重变化趋势', textStyle: { color: '#1B5E20' } },
            xAxis: { type: 'category', data: dates },
            yAxis: { type: 'value', name: '体重 (kg)' },
            series: [{
                data: weights,
                type: 'line',
                smooth: true,
                lineStyle: { color: '#1B5E20' },
                itemStyle: { color: '#1B5E20' },
                areaStyle: { color: 'rgba(27,94,32,0.1)' }
            }],
            tooltip: { trigger: 'axis' },
        })
    }

    watch(records, () => {
        nextTick(() => updateChart())
    }, { deep: true })
</script>

<style scoped>
    .weight-page {
        max-width: 900px;
        margin: 0 auto;
    }

    .add-card {
        margin-bottom: 20px;
    }

    .table-card {
        margin-bottom: 20px;
    }

    .chart-card {
        margin-bottom: 20px;
    }
</style>