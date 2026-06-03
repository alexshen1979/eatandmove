<template>
  <view class="page">
    <view class="head">
      <text class="title">这周你没有躺平</text>
      <text class="muted">{{ review?.range?.startDate }} - {{ review?.range?.endDate }}</text>
    </view>

    <view class="stats" v-if="review">
      <view>
        <text>{{ review.mouthSteadyDays }}</text>
        <text>嘴稳住</text>
      </view>
      <view>
        <text>{{ review.noLyingDays }}</text>
        <text>吃完没躺</text>
      </view>
      <view>
        <text>{{ review.rescuedCount }}</text>
        <text>救回来</text>
      </view>
      <view>
        <text>{{ review.buddyPulls }}</text>
        <text>搭子拉回</text>
      </view>
    </view>

    <view class="card" v-if="review">
      <text class="section-title">{{ review.summary }}</text>
      <text class="advice">{{ review.nextWeekAdvice }}</text>
    </view>

    <view class="timeline" v-if="review">
      <view v-for="day in review.days" :key="day.id" class="day">
        <text class="date">{{ day.date }}</text>
        <text>{{ statusText(day.mouthStatus) }} / {{ statusText(day.legStatus) }}</text>
      </view>
      <view v-if="review.days.length === 0" class="empty">
        <text>还没有 7 天记录。先完成今天的两个小动作。</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { api } from '../../utils/api';

const review = ref<any>();

onShow(async () => {
  const res: any = await api.review.sevenDays();
  review.value = res.data;
});

function statusText(status: string) {
  return { pending: '待确认', steady: '嘴稳住', moved: '没躺', rescued: '已救回' }[status] || status;
}
</script>

<style scoped lang="scss">
.head {
  margin-bottom: 22rpx;
}

.title {
  display: block;
  margin-bottom: 8rpx;
  font-size: 46rpx;
  font-weight: 900;
  color: #18361f;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-bottom: 20rpx;

  view {
    padding: 28rpx;
    border-radius: 16rpx;
    background: #fff;
    border: 2rpx solid #dfe8dd;
  }

  text {
    display: block;

    &:first-child {
      font-size: 54rpx;
      font-weight: 900;
      color: #245c37;
    }

    &:last-child {
      margin-top: 8rpx;
      color: #6d7b70;
      font-size: 24rpx;
    }
  }
}

.advice {
  display: block;
  margin-top: 16rpx;
  color: #b85c38;
  font-size: 30rpx;
  line-height: 1.5;
  font-weight: 800;
}

.timeline {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.day {
  display: flex;
  justify-content: space-between;
  padding: 22rpx;
  border-radius: 14rpx;
  background: #fff;
  border: 2rpx solid #dfe8dd;
  font-size: 25rpx;
}

.date {
  color: #6d7b70;
}

.empty {
  padding: 28rpx;
  border-radius: 14rpx;
  background: #fff;
  border: 2rpx solid #dfe8dd;
  color: #6d7b70;
  font-size: 26rpx;
  line-height: 1.5;
}
</style>
