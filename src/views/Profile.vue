<template>
    <div class="profile-page">
        <h2 style="color: #1B5E20; margin-bottom: 20px;">个人健康档案</h2>

        <!-- 加载中 -->
        <div v-if="loading" style="text-align: center; padding: 50px;">
            <el-icon class="is-loading" :size="30"><Loading /></el-icon>
            <p style="color: #999;">加载中...</p>
        </div>

        <!-- 非加载状态 -->
        <template v-else>
            <!-- 如果档案为空且未在编辑，显示简洁提示 -->
            <div v-if="profileEmpty && !editing" style="text-align: center; color: #999; padding: 40px;">
                <p>请先完善您的健康档案，点击下方“编辑”开始填写。</p>
                <el-button type="success" @click="startEdit">编辑</el-button>
            </div>

            <!-- 如果已有档案或正在编辑中，显示表单 -->
            <template v-if="!profileEmpty || editing">
                <el-form :model="form" :rules="rules" ref="formRef" label-width="120px"
                         :disabled="!editing" class="profile-form">
                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="年龄" prop="age">
                                <el-input-number v-model="form.age" :min="1" :max="120" placeholder="请输入年龄" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="性别" prop="gender">
                                <el-select v-model="form.gender" placeholder="请选择性别" clearable>
                                    <el-option label="男" value="男" />
                                    <el-option label="女" value="女" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="身高(cm)" prop="height">
                                <el-input-number v-model="form.height" :min="50" :max="250" :precision="1" placeholder="请输入身高" />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="体重(kg)" prop="weight">
                                <el-input-number v-model="form.weight" :min="20" :max="300" :precision="1" placeholder="请输入体重" />
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="12">
                            <el-form-item label="活动水平" prop="activityLevel">
                                <el-select v-model="form.activityLevel" placeholder="请选择活动水平" clearable>
                                    <el-option label="低" value="低" />
                                    <el-option label="中" value="中" />
                                    <el-option label="高" value="高" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="饮食偏好" prop="dietPreference">
                                <el-select v-model="form.dietPreference" placeholder="请选择饮食偏好" clearable>
                                    <el-option label="素食" value="素食" />
                                    <el-option label="均衡" value="均衡" />
                                    <el-option label="高蛋白" value="高蛋白" />
                                    <el-option label="生酮" value="生酮" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-form-item label="健康目标" prop="goal">
                        <el-select v-model="form.goal" placeholder="请选择健康目标" clearable>
                            <el-option label="减肥" value="减肥" />
                            <el-option label="增肌" value="增肌" />
                            <el-option label="保持健康" value="保持健康" />
                        </el-select>
                    </el-form-item>
                </el-form>

                <!-- 按钮区域：放在 el-form 外部，不受 disabled 影响 -->
                <div class="action-buttons" style="margin-top: 20px;">
                    <el-button v-if="!editing" type="success" @click="startEdit">编辑</el-button>
                    <template v-else>
                        <el-button type="success" @click="saveProfile" :loading="saving">保存</el-button>
                        <el-button @click="cancelEdit">取消</el-button>
                    </template>
                </div>
            </template>
        </template>
    </div>
</template>

<script setup>
    import { ref, reactive, onMounted } from 'vue'
    import request from '@/utils/request'
    import { ElMessage } from 'element-plus'
    import { Loading } from '@element-plus/icons-vue'

    const formRef = ref(null)
    const loading = ref(true)
    const editing = ref(false)
    const saving = ref(false)
    const profileEmpty = ref(true) // 初始假设为空

    const form = reactive({
        age: null,
        gender: '',
        height: null,
        weight: null,
        activityLevel: '',
        dietPreference: '',
        goal: '',
    })

    const rules = {
        age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
        gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
        height: [{ required: true, message: '请输入身高', trigger: 'blur' }],
        weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
        activityLevel: [{ required: true, message: '请选择活动水平', trigger: 'change' }],
        dietPreference: [{ required: true, message: '请选择饮食偏好', trigger: 'change' }],
        goal: [{ required: true, message: '请选择健康目标', trigger: 'change' }],
    }

    // 页面初始化：获取档案
    onMounted(async () => {
        await fetchProfile()
    })

    // 获取档案数据
    async function fetchProfile() {
        loading.value = true
        try {
            const res = await request.get('/user/profile')
            if (res.data) {
                Object.assign(form, res.data)
                profileEmpty.value = false
            } else {
                profileEmpty.value = true
                // 清空表单
                Object.assign(form, {
                    age: null, gender: '', height: null, weight: null,
                    activityLevel: '', dietPreference: '', goal: '',
                })
            }
        } catch (error) {
            ElMessage.error('获取档案失败: ' + error.message)
        } finally {
            loading.value = false
        }
    }

    // 进入编辑模式
    function startEdit() {
        editing.value = true
    }

    // 保存档案
    async function saveProfile() {
        if (!formRef.value) return
        await formRef.value.validate(async (valid) => {
            if (!valid) return
            saving.value = true
            try {
                await request.put('/user/profile', {
                    age: form.age,
                    gender: form.gender,
                    height: form.height,
                    weight: form.weight,
                    activityLevel: form.activityLevel,
                    dietPreference: form.dietPreference,
                    goal: form.goal,
                })
                ElMessage.success('档案保存成功')
                editing.value = false
                profileEmpty.value = false
            } catch (error) {
                ElMessage.error('保存失败: ' + error.message)
            } finally {
                saving.value = false
            }
        })
    }

    // 取消编辑：重新拉取数据
    async function cancelEdit() {
        editing.value = false
        // 如果之前档案为空，清空表单并保持空状态
        if (profileEmpty.value) {
            Object.assign(form, {
                age: null, gender: '', height: null, weight: null,
                activityLevel: '', dietPreference: '', goal: '',
            })
        } else {
            // 重新拉取，恢复到服务器最新值
            await fetchProfile()
        }
    }
</script>

<style scoped>
    .profile-page {
        max-width: 800px;
        margin: 0 auto;
    }

    .profile-form {
        margin-top: 20px;
    }

    .el-input-number, .el-select {
        width: 100%;
    }
</style>