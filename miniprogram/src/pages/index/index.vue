<template>
  <view class="page">
    <view class="top">
      <view>
        <text class="kicker">饭后 10 分钟，先别躺，走两步</text>
        <text class="title">吃完就躺</text>
      </view>
      <button class="plain-mini" @click="goProfile">我的</button>
    </view>

    <view v-if="task" class="task-stack">
      <view class="task-card mouth">
        <text class="tag">嘴任务</text>
        <text class="task-text">{{ task.mouthTask }}</text>
        <view class="task-actions">
          <button class="plain-btn" @click="swapMouth">换一个 {{ task.mouthSwapCount }}/3</button>
          <button class="primary-btn" @click="markMouthSteady">嘴稳住了</button>
        </view>
      </view>

      <view class="task-card leg">
        <text class="tag">腿任务</text>
        <text class="task-text">{{ task.legTask }}</text>
        <view class="task-actions">
          <button class="plain-btn" @click="downgradeLeg">今天太累，降级</button>
          <button class="primary-btn" @click="markLegMoved">没躺，动了</button>
        </view>
      </view>

      <view class="card check-card">
        <text class="section-title">晚间两项打卡</text>
        <text class="muted">没做到也不用清零，进“救回来”。</text>
        <view class="grid-two check-buttons">
          <button class="primary-btn" @click="markMouthSteady">嘴稳住了</button>
          <button class="danger-btn" @click="goRescue('ate_too_much', 'mouth')">吃多了，救回来</button>
          <button class="primary-btn" @click="markLegMoved">没躺，动了</button>
          <button class="danger-btn" @click="goRescue('no_movement', 'leg')">躺了，救回来</button>
        </view>
      </view>

      <view class="status-row">
        <view>
          <text class="status-label">嘴</text>
          <text class="status-value">{{ statusText(task.mouthStatus) }}</text>
        </view>
        <view>
          <text class="status-label">腿</text>
          <text class="status-value">{{ statusText(task.legStatus) }}</text>
        </view>
        <view>
          <text class="status-label">救回</text>
          <text class="status-value">{{ task.rescueUsed ? '已用' : '未用' }}</text>
        </view>
      </view>
    </view>

    <view v-else class="card loading-card">
      <text class="section-title">正在生成今日任务</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const task = ref<any>();

onShow(async () => {
  await store.bootstrap();
  if (!store.isProfiled) {
    uni.navigateTo({ url: '/pages/onboarding/index' });
    return;
  }
  await load();
});

async function load() {
  const res: any = await api.tasks.today();
  task.value = res.data;
}

async function swapMouth() {
  try {
    const res: any = await api.tasks.swapMouth();
    task.value = res.data;
  } catch (err: any) {
    uni.showToast({ title: err.message || '今天不能再换了', icon: 'none' });
  }
}

async function downgradeLeg() {
  const res: any = await api.tasks.downgradeLeg();
  task.value = res.data;
}

async function markMouthSteady() {
  const res: any = await api.tasks.checkin({ mouthStatus: 'steady' });
  task.value = res.data;
  uni.showToast({ title: '嘴稳住了' });
}

async function markLegMoved() {
  const res: any = await api.tasks.checkin({ legStatus: 'moved' });
  task.value = res.data;
  uni.showToast({ title: '吃完没躺' });
}

function goRescue(trigger: string, mark: string) {
  uni.navigateTo({ url: `/pages/rescue/index?triggerType=${trigger}&mark=${mark}` });
}

function goProfile() {
  uni.switchTab({ url: '/pages/profile/index' });
}

function statusText(status: string) {
  return { pending: '待确认', steady: '稳住了', moved: '动了', rescued: '已救回' }[status] || status;
}
</script>

<style scoped lang="scss">
.top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24rpx;
}

.kicker {
  display: block;
  color: #6d7b70;
  font-size: 24rpx;
}

.title {
  display: block;
  margin-top: 4rpx;
  font-size: 52rpx;
  font-weight: 900;
  color: #18361f;
}

.plain-mini {
  min-width: 104rpx;
  min-height: 60rpx;
  border: 2rpx solid #d7e2d6;
  border-radius: 12rpx;
  color: #245c37;
  font-size: 24rpx;
}

.task-stack {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.task-card {
  padding: 30rpx;
  border-radius: 16rpx;
  color: #fff;

  &.mouth {
    background: #245c37;
  }

  &.leg {
    background: #b85c38;
  }
}

.tag {
  display: inline-flex;
  padding: 8rpx 14rpx;
  border-radius: 10rpx;
  background: rgba(255, 255, 255, 0.16);
  font-size: 23rpx;
}

.task-text {
  display: block;
  min-height: 112rpx;
  margin: 22rpx 0;
  font-size: 38rpx;
  font-weight: 900;
  line-height: 1.35;
}

.task-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;

  .plain-btn {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.36);
    color: #fff;
  }
}

.check-buttons {
  margin-top: 24rpx;
}

.status-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14rpx;

  view {
    padding: 20rpx;
    border-radius: 14rpx;
    background: #fff;
    border: 2rpx solid #dfe8dd;
  }
}

.status-label,
.status-value {
  display: block;
}

.status-label {
  color: #6d7b70;
  font-size: 22rpx;
}

.status-value {
  margin-top: 8rpx;
  color: #19351f;
  font-size: 30rpx;
  font-weight: 800;
}
</style>
