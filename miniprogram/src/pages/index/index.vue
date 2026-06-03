<template>
  <view class="page home-page">
    <view class="hero">
      <view class="hero-top">
        <view>
          <text class="hero-kicker">饭后 10 分钟，先别躺，走两步。</text>
          <text class="hero-title">吃完就躺</text>
        </view>
        <button class="mini-btn" @click="goProfile">我的</button>
      </view>

      <view class="hero-board">
        <view>
          <text class="board-label">今日状态</text>
          <text class="board-title">{{ heroTitle }}</text>
          <text class="board-copy">{{ heroCopy }}</text>
        </view>
        <view class="score-box">
          <text class="score-number">{{ doneCount }}/2</text>
          <text class="score-label">已拉回</text>
        </view>
      </view>

      <view class="quick-row" v-if="task">
        <view :class="['quick-pill', task.mouthStatus !== 'pending' ? 'done' : '']">
          <text>嘴</text>
          <text>{{ statusText(task.mouthStatus) }}</text>
        </view>
        <view :class="['quick-pill', task.legStatus !== 'pending' ? 'done' : '']">
          <text>腿</text>
          <text>{{ statusText(task.legStatus) }}</text>
        </view>
        <view :class="['quick-pill', task.rescueUsed ? 'warn' : '']">
          <text>翻盘</text>
          <text>{{ task.rescueUsed ? '用过' : '待命' }}</text>
        </view>
      </view>
    </view>

    <view v-if="task" class="main-stack">
      <view class="today-card">
        <view class="card-head">
          <view>
            <text class="section-kicker">今天只做两件事</text>
            <text class="section-title">别完美，别躺平。</text>
          </view>
          <button class="mini-btn" @click="goBuddy">叫搭子</button>
        </view>

        <view class="mission mouth">
          <view class="mission-icon">嘴</view>
          <view class="mission-body">
            <text class="mission-label">嘴巴别冲动</text>
            <text class="mission-text">{{ task.mouthTask }}</text>
            <view class="mission-actions">
              <button class="plain-btn" @click="swapMouth">换一个 {{ task.mouthSwapCount }}/3</button>
              <button :class="task.mouthStatus === 'pending' ? 'primary-btn' : 'secondary-btn'" @click="markMouthSteady">
                {{ task.mouthStatus === 'pending' ? '我稳住了' : '已稳住' }}
              </button>
            </view>
          </view>
        </view>

        <view class="mission leg">
          <view class="mission-icon">腿</view>
          <view class="mission-body">
            <text class="mission-label">身体别秒躺</text>
            <text class="mission-text">{{ task.legTask }}</text>
            <view class="mission-actions">
              <button class="plain-btn" @click="downgradeLeg">降级也算</button>
              <button :class="task.legStatus === 'pending' ? 'primary-btn' : 'secondary-btn'" @click="markLegMoved">
                {{ task.legStatus === 'pending' ? '我动了' : '已动了' }}
              </button>
            </view>
          </view>
        </view>
      </view>

      <view class="rescue-strip">
        <view>
          <text class="strip-title">刚刚吃爆了？或者已经躺了？</text>
          <text class="strip-copy">不罚站，不清零，直接给你一张翻盘卡。</text>
        </view>
        <view class="strip-actions">
          <button class="danger-btn" @click="goRescue('ate_too_much', 'mouth')">嘴翻盘</button>
          <button class="plain-btn" @click="goRescue('no_movement', 'leg')">腿翻盘</button>
        </view>
      </view>

      <view class="social-card">
        <view class="social-copy">
          <text class="section-kicker">社交拉回</text>
          <text class="section-title">别靠意志力硬撑。</text>
          <text class="muted">把邀请码丢给朋友，TA 只能发固定支持卡，不会变成说教现场。</text>
        </view>
        <button class="secondary-btn" @click="goBuddy">找人盯我一下</button>
      </view>
    </view>

    <view v-else class="card loading-card">
      <text class="section-kicker">正在开局</text>
      <text class="section-title">给你生成今天的两步。</text>
      <text class="muted">如果等太久，先确认后台服务已经启动。</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { computed, ref } from 'vue';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const task = ref<any>();

const doneCount = computed(() => {
  if (!task.value) return 0;
  return [task.value.mouthStatus, task.value.legStatus].filter((item) => item !== 'pending').length;
});

const heroTitle = computed(() => {
  if (!task.value) return '正在把你从沙发边缘拉回来';
  if (doneCount.value === 2) return task.value.rescueUsed ? '翻过盘，也算赢。' : '今天没有躺平。';
  if (doneCount.value === 1) return '还差一步，别现在倒下。';
  return '先做最小动作，别急着躺。';
});

const heroCopy = computed(() => {
  if (!task.value) return '今天也只需要嘴和腿各稳一下。';
  if (doneCount.value === 2) return '晚上复盘会记住这两步，明天不用从零开始。';
  if (doneCount.value === 1) return '完成另一个小动作，今天就能收工。';
  return '不需要燃起来。你只要从“马上躺”切到“走两步”。';
});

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
    uni.showToast({ title: '换好了', icon: 'none' });
  } catch (err: any) {
    uni.showToast({ title: err.message || '今天不能再换了', icon: 'none' });
  }
}

async function downgradeLeg() {
  const res: any = await api.tasks.downgradeLeg();
  task.value = res.data;
  uni.showToast({ title: '已降级，能做就赢', icon: 'none' });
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

function goBuddy() {
  uni.switchTab({ url: '/pages/buddy/index' });
}

function goProfile() {
  uni.switchTab({ url: '/pages/profile/index' });
}

function statusText(status: string) {
  return { pending: '待做', steady: '稳住', moved: '动了', rescued: '救回' }[status] || status;
}
</script>

<style scoped lang="scss">
.home-page {
  padding-top: 20rpx;
}

.hero {
  margin-bottom: 22rpx;
}

.hero-top {
  min-height: 96rpx;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.hero-kicker,
.hero-title {
  display: block;
}

.hero-kicker {
  color: #cf422a;
  font-size: 24rpx;
  font-weight: 900;
}

.hero-title {
  margin-top: 6rpx;
  color: #1f2420;
  font-size: 56rpx;
  line-height: 1.08;
  font-weight: 900;
}

.hero-board {
  min-height: 280rpx;
  margin-top: 18rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #ffe06a 0%, #fff1d1 46%, #bff3d4 100%);
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.16);
}

.board-label,
.board-title,
.board-copy,
.score-number,
.score-label {
  display: block;
}

.board-label {
  align-self: flex-start;
  margin-bottom: 18rpx;
  padding: 8rpx 14rpx;
  display: inline-flex;
  align-items: center;
  border-radius: 999rpx;
  background: #1f2420;
  color: #fffdf8;
  font-size: 22rpx;
  font-weight: 900;
}

.board-title {
  color: #1f2420;
  font-size: 42rpx;
  line-height: 1.22;
  font-weight: 900;
}

.board-copy {
  max-width: 430rpx;
  margin-top: 16rpx;
  color: #344039;
  font-size: 25rpx;
  line-height: 1.5;
  font-weight: 700;
}

.score-box {
  flex: 0 0 148rpx;
  height: 148rpx;
  padding: 18rpx 8rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border: 2rpx solid #1f2420;
  border-radius: 16rpx;
  background: #fffdf8;
  text-align: center;
}

.score-number {
  color: #f05a3b;
  font-size: 44rpx;
  font-weight: 900;
}

.score-label {
  margin-top: 6rpx;
  color: #626d65;
  font-size: 22rpx;
  font-weight: 800;
}

.quick-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: 18rpx;
}

.quick-pill {
  min-height: 82rpx;
  padding: 14rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.14);
  border-radius: 14rpx;
  background: rgba(255, 253, 248, 0.78);

  text {
    display: block;
    text-align: center;

    &:first-child {
      color: #626d65;
      font-size: 21rpx;
      font-weight: 800;
    }

    &:last-child {
      margin-top: 6rpx;
      color: #1f2420;
      font-size: 27rpx;
      font-weight: 900;
    }
  }

  &.done {
    background: #dff8d6;
    border-color: #94d5a2;
  }

  &.warn {
    background: #ffe1d7;
    border-color: #f3a08d;
  }
}

.main-stack {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.today-card {
  padding: 26rpx;
  border: 2rpx solid #1f2420;
  border-radius: 18rpx;
  background: #fffdf8;
  box-shadow: 0 8rpx 0 rgba(31, 36, 32, 0.08);
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20rpx;
  margin-bottom: 22rpx;
}

.mission {
  display: flex;
  gap: 20rpx;
  padding: 22rpx 0;
  border-top: 2rpx solid rgba(31, 36, 32, 0.1);
}

.mission-icon {
  width: 70rpx;
  height: 70rpx;
  flex: 0 0 70rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #1f2420;
  border-radius: 16rpx;
  color: #1f2420;
  font-size: 28rpx;
  font-weight: 900;
}

.mouth .mission-icon {
  background: #ffe1d7;
}

.leg .mission-icon {
  background: #bff3d4;
}

.mission-body {
  flex: 1;
  min-width: 0;
}

.mission-label,
.mission-text {
  display: block;
}

.mission-label {
  color: #626d65;
  font-size: 23rpx;
  font-weight: 900;
}

.mission-text {
  min-height: 92rpx;
  margin-top: 10rpx;
  color: #1f2420;
  font-size: 34rpx;
  line-height: 1.36;
  font-weight: 900;
}

.mission-actions {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr);
  gap: 14rpx;
  margin-top: 18rpx;

  .plain-btn,
  .primary-btn,
  .secondary-btn {
    min-height: 78rpx;
    font-size: 25rpx;
  }
}

.rescue-strip,
.social-card {
  padding: 26rpx;
  border-radius: 18rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  background: rgba(255, 253, 248, 0.88);
}

.strip-title,
.strip-copy {
  display: block;
}

.strip-title {
  color: #1f2420;
  font-size: 31rpx;
  line-height: 1.32;
  font-weight: 900;
}

.strip-copy {
  margin-top: 8rpx;
  color: #626d65;
  font-size: 24rpx;
  line-height: 1.5;
}

.strip-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 20rpx;

  .plain-btn,
  .danger-btn {
    min-height: 78rpx;
    font-size: 25rpx;
  }
}

.social-card {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.social-copy .muted {
  display: block;
  margin-top: 12rpx;
}

.loading-card {
  margin-top: 40rpx;
}
</style>
