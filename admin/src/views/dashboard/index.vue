<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">数据大盘</h2>
        <div class="page-subtitle">关注建档、打卡、救回来和搭子拉回这些 MVP 指标。</div>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>

    <div class="metric-grid">
      <div v-for="card in cards" :key="card.label" class="metric-card">
        <div class="metric-label">{{ card.label }}</div>
        <div class="metric-value">{{ card.value }}</div>
      </div>
    </div>

    <div class="panel">
      <div ref="chartEl" class="chart"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { Refresh } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import { api } from '@/api';

const data = ref<any>({});
const chartEl = ref<HTMLDivElement>();

const cards = computed(() => [
  { label: '总用户', value: data.value.users ?? 0 },
  { label: '建档用户', value: data.value.profiledUsers ?? 0 },
  { label: '今日打卡率', value: `${data.value.todayCheckinRate ?? 0}%` },
  { label: '今日救回来', value: data.value.rescuedToday ?? 0 },
  { label: '活跃搭子关系', value: data.value.activeBuddyRelations ?? 0 },
  { label: '今日提醒发送', value: data.value.remindersSent ?? 0 },
  { label: 'D7 留存代理', value: `${data.value.d7RetentionProxy ?? 0}%` },
  { label: '今日任务', value: data.value.todayTasks ?? 0 },
]);

async function load() {
  const res: any = await api.dashboard.get();
  data.value = res.data;
  await nextTick();
  renderChart();
}

function renderChart() {
  if (!chartEl.value) return;
  const chart = echarts.init(chartEl.value);
  chart.setOption({
    color: ['#245c37', '#d99b2b', '#4e8f70', '#b85c38'],
    tooltip: {},
    grid: { left: 36, right: 20, top: 28, bottom: 32 },
    xAxis: { type: 'category', data: ['建档', '今日任务', '完成打卡', '救回来', '搭子'] },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'bar',
        data: [
          data.value.profiledUsers || 0,
          data.value.todayTasks || 0,
          Math.round(((data.value.todayTasks || 0) * (data.value.todayCheckinRate || 0)) / 100),
          data.value.rescuedToday || 0,
          data.value.activeBuddyRelations || 0,
        ],
        barWidth: 36,
      },
    ],
  });
}

onMounted(load);
</script>

<style scoped>
.chart {
  height: 330px;
}
</style>
