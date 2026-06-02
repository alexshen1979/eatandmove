<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">打卡与提醒</h2>
        <div class="page-subtitle">默认 21:30 检查打卡，15 分钟后可通知搭子。</div>
      </div>
      <div>
        <el-button :icon="Bell" type="primary" @click="runCheck">执行提醒检查</el-button>
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>
    <div class="panel">
      <el-tabs>
        <el-tab-pane label="打卡记录">
          <el-table :data="checkins" height="560">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="userId" label="用户" width="180" />
            <el-table-column prop="mouthTask" label="嘴任务" min-width="220" />
            <el-table-column prop="legTask" label="腿任务" min-width="220" />
            <el-table-column prop="mouthStatus" label="嘴状态" width="110" />
            <el-table-column prop="legStatus" label="腿状态" width="110" />
            <el-table-column prop="rescueUsed" label="救回" width="90" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="提醒事件">
          <el-table :data="reminders" height="560">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="type" label="类型" width="100" />
            <el-table-column prop="userId" label="接收用户" width="180" />
            <el-table-column prop="message" label="文案" min-width="260" />
            <el-table-column prop="status" label="状态" width="90" />
            <el-table-column prop="createdAt" label="创建时间" width="190" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Bell, Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const checkins = ref<any[]>([]);
const reminders = ref<any[]>([]);

async function load() {
  const [c, r]: any[] = await Promise.all([api.checkins.list(), api.reminders.list()]);
  checkins.value = c.data;
  reminders.value = r.data;
}

async function runCheck() {
  const res: any = await api.reminders.runCheck();
  ElMessage.success(`已生成 ${res.data.length} 条提醒事件`);
  await load();
}

onMounted(load);
</script>
