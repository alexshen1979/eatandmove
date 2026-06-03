<template>
  <view class="page profile-page">
    <view class="profile-hero">
      <view class="avatar">{{ initial }}</view>
      <view class="profile-main">
        <text class="eyebrow">{{ store.isProfiled ? '已经入局' : '还没入局' }}</text>
        <text class="name">{{ store.user?.nickname || '吃完就躺用户' }}</text>
        <text class="subtitle">饭后 10 分钟，先别躺，走两步。</text>
      </view>
    </view>

    <view class="info-grid" v-if="store.user?.profile">
      <view>
        <text>身高</text>
        <text>{{ store.user.profile.height }} cm</text>
      </view>
      <view>
        <text>体重</text>
        <text>{{ store.user.profile.weight }} kg</text>
      </view>
      <view>
        <text>提醒</text>
        <text>{{ store.user.profile.reminderTime }}</text>
      </view>
      <view>
        <text>目标</text>
        <text>{{ store.user.profile.goal }}</text>
      </view>
    </view>

    <view class="card reminder-card" v-if="store.user?.profile">
      <text class="section-kicker">提醒设置</text>
      <text class="section-title">别等躺下才想起来。</text>

      <picker mode="time" :value="settings.reminderTime" @change="settings.reminderTime = $event.detail.value">
        <view class="field-picker reminder-picker">
          <text>晚间收工提醒</text>
          <text>{{ settings.reminderTime }}</text>
        </view>
      </picker>

      <label>
        <view>
          <text>饭前快速提醒</text>
          <text>点餐前轻轻拦一下</text>
        </view>
        <switch :checked="settings.mealReminderEnabled" @change="settings.mealReminderEnabled = $event.detail.value" />
      </label>

      <label>
        <view>
          <text>未打卡通知搭子</text>
          <text>过点没回来，就让 TA 推一下</text>
        </view>
        <switch :checked="settings.buddyReminderEnabled" @change="settings.buddyReminderEnabled = $event.detail.value" />
      </label>

      <button class="primary-btn" @click="saveReminders">保存提醒</button>
    </view>

    <view class="tool-list">
      <button class="tool-item" @click="editProfile">
        <view>
          <text>重新建档</text>
          <text>目标、风险场景、运动时间都能改</text>
        </view>
        <text>改</text>
      </button>
      <button class="tool-item" @click="goAgreement">
        <view>
          <text>隐私、协议与免责声明</text>
          <text>看看数据边界和使用说明</text>
        </view>
        <text>看</text>
      </button>
      <button class="tool-item danger" @click="deleteData">
        <view>
          <text>删除我的数据</text>
          <text>清空本地账号关联的体验数据</text>
        </view>
        <text>删</text>
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const initial = computed(() => (store.user?.nickname || '吃').charAt(0));
const settings = reactive({
  reminderTime: '21:30',
  mealReminderEnabled: true,
  buddyReminderEnabled: true,
});

onShow(async () => {
  await store.bootstrap();
  Object.assign(settings, {
    reminderTime: store.user?.profile?.reminderTime || '21:30',
    mealReminderEnabled: store.user?.profile?.mealReminderEnabled ?? true,
    buddyReminderEnabled: store.user?.profile?.buddyReminderEnabled ?? true,
  });
});

function editProfile() {
  uni.navigateTo({ url: '/pages/onboarding/index' });
}

function goAgreement() {
  uni.navigateTo({ url: '/pages/agreement/index' });
}

async function deleteData() {
  await api.auth.deleteData();
  await store.refreshProfile();
  uni.showToast({ title: '数据已删除' });
}

async function saveReminders() {
  await api.auth.updateReminders(settings);
  await store.refreshProfile();
  uni.showToast({ title: '提醒已保存' });
}
</script>

<style scoped lang="scss">
.profile-page {
  padding-top: 20rpx;
}

.profile-hero {
  min-height: 214rpx;
  padding: 28rpx;
  display: flex;
  gap: 22rpx;
  align-items: center;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #fffdf8 0%, #fff0dc 48%, #bff3d4 100%);
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.14);
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  flex: 0 0 110rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #1f2420;
  border-radius: 18rpx;
  background: #1f2420;
  color: #fffdf8;
  font-size: 48rpx;
  font-weight: 900;
}

.profile-main {
  flex: 1;
  min-width: 0;
}

.eyebrow,
.name,
.subtitle {
  display: block;
}

.eyebrow {
  color: #cf422a;
  font-size: 23rpx;
  font-weight: 900;
}

.name {
  margin-top: 8rpx;
  color: #1f2420;
  font-size: 42rpx;
  line-height: 1.18;
  font-weight: 900;
}

.subtitle {
  margin-top: 10rpx;
  color: #626d65;
  font-size: 24rpx;
  line-height: 1.45;
  font-weight: 800;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 22rpx;

  view {
    min-height: 122rpx;
    padding: 22rpx;
    border: 2rpx solid rgba(31, 36, 32, 0.16);
    border-radius: 16rpx;
    background: #fffdf8;
  }

  text {
    display: block;

    &:first-child {
      color: #626d65;
      font-size: 23rpx;
      font-weight: 900;
    }

    &:last-child {
      margin-top: 10rpx;
      color: #1f2420;
      font-size: 30rpx;
      line-height: 1.25;
      font-weight: 900;
    }
  }
}

.reminder-card {
  margin-top: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.reminder-picker {
  justify-content: space-between;

  text {
    font-weight: 900;

    &:first-child {
      color: #626d65;
    }
  }
}

label {
  min-height: 92rpx;
  padding: 18rpx 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18rpx;
  border-top: 2rpx solid rgba(31, 36, 32, 0.08);

  view {
    flex: 1;
    min-width: 0;
  }

  text {
    display: block;

    &:first-child {
      color: #1f2420;
      font-size: 27rpx;
      font-weight: 900;
    }

    &:last-child {
      margin-top: 8rpx;
      color: #626d65;
      font-size: 23rpx;
      line-height: 1.35;
      font-weight: 700;
    }
  }
}

.tool-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  margin-top: 22rpx;
}

.tool-item {
  min-height: 112rpx;
  padding: 20rpx 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 16rpx;
  background: #fffdf8;
  color: #1f2420;
  text-align: left;

  view {
    flex: 1;
    min-width: 0;
  }

  > text {
    width: 56rpx;
    height: 56rpx;
    flex: 0 0 56rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14rpx;
    background: #eef5e6;
    color: #1f2420;
    font-size: 24rpx;
    font-weight: 900;
    text-align: center;
  }

  view text {
    display: block;

    &:first-child {
      font-size: 28rpx;
      font-weight: 900;
    }

    &:last-child {
      margin-top: 8rpx;
      color: #626d65;
      font-size: 23rpx;
      line-height: 1.35;
      font-weight: 700;
    }
  }

  &.danger {
    background: #fff1eb;

    > text {
      background: #ffe1d7;
      color: #cf422a;
    }
  }
}
</style>
