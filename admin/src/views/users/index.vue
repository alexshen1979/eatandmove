<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">用户管理</h2>
        <div class="page-subtitle">默认不向搭子展示体重、腰围等敏感信息。</div>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>
    <div class="panel">
      <el-table :data="users" height="640">
        <el-table-column prop="nickname" label="昵称" width="150" />
        <el-table-column label="建档" width="90">
          <template #default="{ row }">
            <el-tag :type="row.profileCompleted ? 'success' : 'info'">{{ row.profileCompleted ? '已完成' : '未完成' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="身高/体重" width="130">
          <template #default="{ row }">
            {{ row.profile?.height || '-' }} / {{ row.profile?.weight || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="失控场景" width="140">
          <template #default="{ row }">{{ row.profile?.eatingRiskScene || '-' }}</template>
        </el-table-column>
        <el-table-column prop="taskCount" label="任务天数" width="90" />
        <el-table-column prop="checkinCount" label="打卡天数" width="90" />
        <el-table-column prop="rescueCount" label="救回次数" width="90" />
        <el-table-column prop="createdAt" label="创建时间" min-width="180">
          <template #default="{ row }">{{ format(row.createdAt) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import dayjs from 'dayjs';
import { Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const users = ref<any[]>([]);
const format = (value: string) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-');

async function load() {
  const res: any = await api.users.list();
  users.value = res.data;
}

onMounted(load);
</script>
