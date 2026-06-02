<template>
  <view class="page">
    <view class="head">
      <text class="title">没事，救回来</text>
      <text class="muted">不判失败，只做一个最小补救。</text>
    </view>

    <view class="card">
      <text class="label">发生了什么</text>
      <view class="chips">
        <button
          v-for="item in templates"
          :key="item.triggerType"
          :class="{ active: triggerType === item.triggerType }"
          @click="triggerType = item.triggerType"
        >
          {{ item.label }}
        </button>
      </view>
      <button class="secondary-btn make" @click="makePlan">生成救回来方案</button>
    </view>

    <view v-if="plan" class="plan">
      <view class="plan-block">
        <text class="plan-label">下一餐这样吃</text>
        <text class="plan-text">{{ plan.nextMealAdvice }}</text>
      </view>
      <view class="plan-block">
        <text class="plan-label">现在这样动</text>
        <text class="plan-text">{{ plan.movementAdvice }}</text>
      </view>
      <view class="plan-block">
        <text class="plan-label">明天这样看体重</text>
        <text class="plan-text">{{ plan.reassuranceText }}</text>
      </view>
      <view class="grid-two">
        <button class="primary-btn" @click="complete">我救回来了</button>
        <button class="plain-btn" @click="callBuddy">叫搭子拉我</button>
      </view>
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
  const res: any = await api.rescue.create({ triggerType: triggerType.value, mark: mark.value });
  plan.value = res.data;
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
.head {
  margin-bottom: 22rpx;
}

.title {
  display: block;
  margin-bottom: 10rpx;
  font-size: 48rpx;
  font-weight: 900;
  color: #18361f;
}

.label {
  display: block;
  margin-bottom: 16rpx;
  color: #48584c;
  font-weight: 800;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;

  button {
    min-height: 72rpx;
    padding: 0 20rpx;
    border: 2rpx solid #dfe8dd;
    border-radius: 12rpx;
    background: #fff;
    color: #435446;
    font-size: 25rpx;

    &.active {
      border-color: #b85c38;
      background: #fff4ef;
      color: #b85c38;
      font-weight: 800;
    }
  }
}

.make {
  margin-top: 24rpx;
}

.plan {
  margin-top: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.plan-block {
  padding: 26rpx;
  border-radius: 16rpx;
  background: #fff;
  border: 2rpx solid #dfe8dd;
}

.plan-label,
.plan-text {
  display: block;
}

.plan-label {
  color: #6d7b70;
  font-size: 24rpx;
  font-weight: 700;
}

.plan-text {
  margin-top: 12rpx;
  color: #1f3324;
  font-size: 31rpx;
  line-height: 1.5;
  font-weight: 800;
}
</style>
