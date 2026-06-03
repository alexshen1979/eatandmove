<template>
  <view class="page rescue-page">
    <view class="rescue-hero">
      <text class="eyebrow">翻盘卡</text>
      <text class="title">没事，救回来。</text>
      <text class="subtitle">吃多了、躺了、乱了，都不算出局。选一个现场，马上给你最小补救。</text>
    </view>

    <view class="card trigger-card">
      <text class="section-kicker">发生了什么</text>
      <text class="section-title">先别复盘人生，选一个就行。</text>
      <view class="trigger-grid">
        <button
          v-for="item in templates"
          :key="item.triggerType"
          :class="['trigger-btn', triggerType === item.triggerType ? 'active' : '']"
          @click="triggerType = item.triggerType"
        >
          {{ item.label }}
        </button>
      </view>
      <button class="secondary-btn make" :loading="making" @click="makePlan">生成我的翻盘卡</button>
    </view>

    <view v-if="plan" class="plan-card">
      <view class="plan-head">
        <text class="pill pill-dark">今天不清零</text>
        <text class="plan-title">照着做一遍，就能回到轨道。</text>
      </view>

      <view class="plan-step">
        <text class="step-no">1</text>
        <view>
          <text class="plan-label">下一餐这样吃</text>
          <text class="plan-text">{{ plan.nextMealAdvice }}</text>
        </view>
      </view>
      <view class="plan-step">
        <text class="step-no mint">2</text>
        <view>
          <text class="plan-label">现在这样动</text>
          <text class="plan-text">{{ plan.movementAdvice }}</text>
        </view>
      </view>
      <view class="plan-step">
        <text class="step-no yellow">3</text>
        <view>
          <text class="plan-label">明天这样看体重</text>
          <text class="plan-text">{{ plan.reassuranceText }}</text>
        </view>
      </view>

      <view class="plan-actions">
        <button class="primary-btn" @click="complete">我救回来了</button>
        <button class="plain-btn" @click="callBuddy">叫搭子拉我</button>
      </view>
    </view>

    <view v-else class="soft-card quiet-note">
      <text class="note-title">翻盘规则</text>
      <text class="muted">只补一个小动作，不做惩罚运动，不用饿一顿。今天还能继续算数。</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad, onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { api } from '../../utils/api';

const templates = ref<any[]>([]);
const triggerType = ref('ate_too_much');
const mark = ref('both');
const plan = ref<any>();
const making = ref(false);

onLoad((query: any) => {
  if (query?.triggerType) triggerType.value = query.triggerType;
  if (query?.mark) mark.value = query.mark;
});

onShow(load);

async function load() {
  const res: any = await api.rescue.templates();
  templates.value = res.data;
}

async function makePlan() {
  making.value = true;
  try {
    const res: any = await api.rescue.create({ triggerType: triggerType.value, mark: mark.value });
    plan.value = res.data;
  } catch (err: any) {
    uni.showToast({ title: err.message || '生成失败', icon: 'none' });
  } finally {
    making.value = false;
  }
}

async function complete() {
  if (!plan.value) return;
  await api.rescue.complete(plan.value.id);
  uni.showToast({ title: '已救回' });
  setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 500);
}

function callBuddy() {
  uni.switchTab({ url: '/pages/buddy/index' });
}
</script>

<style scoped lang="scss">
.rescue-page {
  padding-top: 20rpx;
}

.rescue-hero {
  min-height: 252rpx;
  padding: 30rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #ffe1d7 0%, #fff8ef 52%, #ffe06a 100%);
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.14);
}

.eyebrow,
.title,
.subtitle {
  display: block;
}

.eyebrow {
  color: #cf422a;
  font-size: 24rpx;
  font-weight: 900;
}

.title {
  margin-top: 10rpx;
  color: #1f2420;
  font-size: 50rpx;
  line-height: 1.12;
  font-weight: 900;
}

.subtitle {
  margin-top: 14rpx;
  color: #344039;
  font-size: 26rpx;
  line-height: 1.5;
  font-weight: 700;
}

.trigger-card {
  margin-top: 22rpx;
}

.trigger-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 22rpx;
}

.trigger-btn {
  min-height: 88rpx;
  padding: 0 18rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 16rpx;
  background: #fffdf8;
  color: #344039;
  font-size: 26rpx;
  font-weight: 900;

  &.active {
    border-color: #1f2420;
    background: #ffe1d7;
    color: #1f2420;
    box-shadow: 0 6rpx 0 rgba(31, 36, 32, 0.12);
  }
}

.make {
  margin-top: 22rpx;
}

.plan-card {
  margin-top: 22rpx;
  padding: 28rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background: #fffdf8;
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.12);
}

.plan-head {
  margin-bottom: 18rpx;
}

.plan-title {
  display: block;
  margin-top: 14rpx;
  color: #1f2420;
  font-size: 34rpx;
  line-height: 1.3;
  font-weight: 900;
}

.plan-step {
  display: flex;
  gap: 18rpx;
  padding: 22rpx 0;
  border-top: 2rpx solid rgba(31, 36, 32, 0.1);
}

.step-no {
  width: 54rpx;
  height: 54rpx;
  flex: 0 0 54rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14rpx;
  background: #ffe1d7;
  color: #1f2420;
  font-size: 24rpx;
  font-weight: 900;

  &.mint {
    background: #bff3d4;
  }

  &.yellow {
    background: #ffe06a;
  }
}

.plan-label,
.plan-text {
  display: block;
}

.plan-label {
  color: #626d65;
  font-size: 23rpx;
  font-weight: 900;
}

.plan-text {
  margin-top: 10rpx;
  color: #1f2420;
  font-size: 31rpx;
  line-height: 1.46;
  font-weight: 900;
}

.plan-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 20rpx;
}

.quiet-note {
  margin-top: 22rpx;
}

.note-title {
  display: block;
  margin-bottom: 8rpx;
  color: #1f2420;
  font-size: 28rpx;
  font-weight: 900;
}
</style>
