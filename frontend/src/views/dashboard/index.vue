<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-title">产品总数</div>
              <div class="stat-value">{{ stats.product }}</div>
            </div>
            <div class="stat-icon bg-blue">
              <el-icon><Box /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-title">项目总数</div>
              <div class="stat-value">{{ stats.project }}</div>
            </div>
            <div class="stat-icon bg-green">
              <el-icon><Suitcase /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-title">任务总数</div>
              <div class="stat-value">{{ stats.task }}</div>
            </div>
            <div class="stat-icon bg-orange">
              <el-icon><List /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="mt-20">
      <el-col :span="24">
        <el-card shadow="never" header="快捷导航">
          <div class="quick-nav">
            <el-button type="primary" plain :icon="Plus" @click="router.push('/product')">新建产品</el-button>
            <el-button type="success" plain :icon="Plus" @click="router.push('/project')">新建项目</el-button>
            <el-button type="warning" plain :icon="Plus" @click="router.push('/requirement')">新建需求</el-button>
            <el-button type="danger" plain :icon="Plus" @click="router.push('/task')">新建任务</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '../../utils/request'
import { Box, Suitcase, List, Plus } from '@element-plus/icons-vue'

const router = useRouter()

const stats = reactive({
  product: 0,
  project: 0,
  task: 0
})

onMounted(async () => {
  try {
    const res = await request.get('/dashboard/stats')
    stats.product = res.data.product
    stats.project = res.data.project
    stats.task = res.data.task
  } catch (error) {
    console.error('获取统计数据失败', error)
  }
})
</script>

<style scoped>
.dashboard-container {
}

.stat-card {
  border-radius: 8px;
  border: none;
}

.stat-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
}

.bg-blue {
  background: linear-gradient(135deg, #66b1ff 0%, #409eff 100%);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.bg-green {
  background: linear-gradient(135deg, #85ce61 0%, #67c23a 100%);
  box-shadow: 0 4px 12px rgba(103, 194, 58, 0.3);
}

.bg-orange {
  background: linear-gradient(135deg, #ebb563 0%, #e6a23c 100%);
  box-shadow: 0 4px 12px rgba(230, 162, 60, 0.3);
}

.mt-20 {
  margin-top: 20px;
}

.quick-nav {
  display: flex;
  gap: 16px;
}
</style>
