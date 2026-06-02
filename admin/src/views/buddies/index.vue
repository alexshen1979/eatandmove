<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">搭子监督</h2>
        <div class="page-subtitle">搭子只看打卡状态和是否需要拉一把，不显示敏感健康数据。</div>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>
    <div class="metric-grid">
      <div class="metric-card">
        <div class="metric-label">关系数</div>
        <div class="metric-value">{{ relations.length }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">活跃关系</div>
        <div class="metric-value">{{ activeCount }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">支持卡</div>
        <div class="metric-value">{{ nudges.length }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">待接受</div>
        <div class="metric-value">{{ pendingCount }}</div>
      </div>
    </div>
    <div class="panel">
      <el-tabs>
        <el-tab-pane label="搭子关系">
          <el-table :data="relations" height="520">
            <el-table-column prop="id" label="关系 ID" width="180" />
            <el-table-column prop="userId" label="用户" width="180" />
            <el-table-column prop="buddyUserId" label="搭子" width="180" />
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column prop="reminderEnabled" label="提醒" width="90" />
            <el-table-column prop="inviteCode" label="邀请码" min-width="220" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="支持卡">
          <el-table :data="nudges" height="520">
            <el-table-column prop="cardType" label="卡片" width="160" />
            <el-table-column prop="fromUserId" label="发送人" width="180" />
            <el-table-column prop="toUserId" label="接收人" width="180" />
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="sentAt" label="发送时间" min-width="180" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="举报拉黑">
          <el-table :data="reports" height="520">
            <el-table-column prop="user.nickname" label="举报用户" width="150" />
            <el-table-column prop="buddy.nickname" label="被举报搭子" width="150" />
            <el-table-column prop="reason" label="原因" min-width="260" />
            <el-table-column prop="createdAt" label="时间" width="190" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const relations = ref<any[]>([]);
const nudges = ref<any[]>([]);
const reports = ref<any[]>([]);
const activeCount = computed(() => relations.value.filter((item) => item.status === 'active').length);
const pendingCount = computed(() => relations.value.filter((item) => item.status === 'pending').length);

async function load() {
  const [r, n, p]: any[] = await Promise.all([api.buddies.list(), api.buddies.nudges(), api.buddies.reports()]);
  relations.value = r.data;
  nudges.value = n.data;
  reports.value = p.data;
}

onMounted(load);
</script>
