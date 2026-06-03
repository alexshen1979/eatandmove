<template>
  <view class="page review-page">
    <view class="review-hero">
      <text class="eyebrow">7 天复盘</text>
      <text class="title">{{ heroTitle }}</text>
      <text class="subtitle">{{ review?.range?.startDate }} - {{ review?.range?.endDate }}</text>
    </view>

    <view class="stats" v-if="review">
      <view class="stat-card hot">
        <text>{{ review.mouthSteadyDays }}</text>
        <text>嘴稳住</text>
      </view>
      <view class="stat-card mint">
        <text>{{ review.noLyingDays }}</text>
        <text>吃完没躺</text>
      </view>
      <view class="stat-card yellow">
        <text>{{ review.rescuedCount }}</text>
        <text>救回来</text>
      </view>
      <view class="stat-card">
        <text>{{ review.buddyPulls }}</text>
        <text>搭子拉回</text>
      </view>
    </view>

    <view class="card summary-card" v-if="review">
      <text class="section-kicker">本周一句话</text>
      <text class="section-title">{{ review.summary }}</text>
      <text class="advice">{{ review.nextWeekAdvice }}</text>
    </view>

    <view class="timeline" v-if="review">
      <view class="timeline-head">
        <text class="section-title">每天有没有回来</text>
        <text class="muted">不是判分，是看你在哪些天接住了自己。</text>
      </view>

      <view v-for="day in review.days" :key="day.id" class="day">
        <view>
          <text class="date">{{ day.date }}</text>
          <text class="day-task">{{ day.mouthTask || '嘴任务' }}</text>
        </view>
        <view class="badges">
          <text :class="['badge', day.mouthStatus !== 'pending' ? 'done' : '']">{{ statusText(day.mouthStatus) }}</text>
          <text :class="['badge', day.legStatus !== 'pending' ? 'done' : '']">{{ statusText(day.legStatus) }}</text>
        </view>
      </view>

      <view v-if="review.days.length === 0" class="empty">
        <text>还没有 7 天记录。先去完成今天的两个小动作。</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { computed, ref } from 'vue';
import { api } from '../../utils/api';

const review = ref<any>();

const heroTitle = computed(() => {
  if (!review.value) return '这周你回来过几次？';
  const total = review.value.mouthSteadyDays + review.value.noLyingDays + review.value.rescuedCount;
  if (total === 0) return '还没开始，但今天能开始。';
  if (review.value.noLyingDays >= 5) return '这周，你真的没怎么躺。';
  return '这周，你有把自己拉回来。';
});

onShow(async () => {
  const res: any = await api.review.sevenDays();
  review.value = res.data;
});

function statusText(status: string) {
  return { pending: '待确认', steady: '嘴稳住', moved: '没躺', rescued: '已救回' }[status] || status;
}
</script>

<style scoped lang="scss">
.review-page {
  padding-top: 20rpx;
}

.review-hero {
  min-height: 236rpx;
  padding: 30rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #1f2420 0%, #29312d 56%, #bff3d4 100%);
  color: #fffdf8;
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.14);
}

.eyebrow,
.title,
.subtitle {
  display: block;
}

.eyebrow {
  color: #ffe06a;
  font-size: 24rpx;
  font-weight: 900;
}

.title {
  margin-top: 12rpx;
  font-size: 46rpx;
  line-height: 1.2;
  font-weight: 900;
}

.subtitle {
  margin-top: 14rpx;
  color: rgba(255, 253, 248, 0.78);
  font-size: 24rpx;
  font-weight: 800;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
  margin-top: 22rpx;
}

.stat-card {
  min-height: 150rpx;
  padding: 24rpx;
  border: 2rpx solid #1f2420;
  border-radius: 16rpx;
  background: #fffdf8;
  box-shadow: 0 6rpx 0 rgba(31, 36, 32, 0.08);

  &.hot {
    background: #ffe1d7;
  }

  &.mint {
    background: #bff3d4;
  }

  &.yellow {
    background: #ffe06a;
  }

  text {
    display: block;

    &:first-child {
      color: #1f2420;
      font-size: 54rpx;
      line-height: 1;
      font-weight: 900;
    }

    &:last-child {
      margin-top: 12rpx;
      color: #344039;
      font-size: 24rpx;
      font-weight: 900;
    }
  }
}

.summary-card,
.timeline {
  margin-top: 22rpx;
}

.advice {
  display: block;
  margin-top: 16rpx;
  color: #cf422a;
  font-size: 30rpx;
  line-height: 1.48;
  font-weight: 900;
}

.timeline-head {
  margin-bottom: 16rpx;
}

.timeline-head .muted {
  display: block;
  margin-top: 8rpx;
}

.day {
  min-height: 116rpx;
  padding: 20rpx;
  display: flex;
  justify-content: space-between;
  gap: 18rpx;
  align-items: center;
  border-bottom: 2rpx solid rgba(31, 36, 32, 0.1);
  background: rgba(255, 253, 248, 0.64);

  &:first-of-type {
    border-top-left-radius: 16rpx;
    border-top-right-radius: 16rpx;
  }
}

.date,
.day-task {
  display: block;
}

.date {
  color: #626d65;
  font-size: 23rpx;
  font-weight: 900;
}

.day-task {
  max-width: 410rpx;
  margin-top: 8rpx;
  color: #1f2420;
  font-size: 25rpx;
  line-height: 1.35;
  font-weight: 800;
}

.badges {
  flex: 0 0 140rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.badge {
  min-height: 42rpx;
  padding: 0 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: #eef5e6;
  color: #626d65;
  font-size: 21rpx;
  font-weight: 900;

  &.done {
    background: #1f2420;
    color: #fffdf8;
  }
}

.empty {
  padding: 28rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.12);
  border-radius: 16rpx;
  background: #fffdf8;
  color: #626d65;
  font-size: 26rpx;
  line-height: 1.5;
}
</style>
