<template>
  <view class="page">
    <view class="profile-head">
      <view class="avatar">{{ initial }}</view>
      <view>
        <text class="name">{{ store.user?.nickname || '吃了别躺用户' }}</text>
        <text class="muted">{{ store.isProfiled ? '已完成建档' : '未建档' }}</text>
      </view>
    </view>

    <view class="card info" v-if="store.user?.profile">
      <view><text>身高</text><text>{{ store.user.profile.height }} cm</text></view>
      <view><text>体重</text><text>{{ store.user.profile.weight }} kg</text></view>
      <view><text>提醒</text><text>{{ store.user.profile.reminderTime }}</text></view>
      <view><text>目标</text><text>{{ store.user.profile.goal }}</text></view>
    </view>

    <view class="card reminder-card" v-if="store.user?.profile">
      <text class="section-title">提醒设置</text>
      <picker mode="time" :value="settings.reminderTime" @change="settings.reminderTime = $event.detail.value">
        <view class="picker">晚间打卡 {{ settings.reminderTime }}</view>
      </picker>
      <label>
        <switch :checked="settings.mealReminderEnabled" @change="settings.mealReminderEnabled = $event.detail.value" />
        <text>饭前快速提醒</text>
      </label>
      <label>
        <switch :checked="settings.buddyReminderEnabled" @change="settings.buddyReminderEnabled = $event.detail.value" />
        <text>未打卡通知搭子</text>
      </label>
      <button class="primary-btn" @click="saveReminders">保存提醒</button>
    </view>

    <view class="actions">
      <button class="plain-btn" @click="editProfile">重新建档</button>
      <button class="plain-btn" @click="goAgreement">隐私、协议与免责声明</button>
      <button class="danger-btn" @click="deleteData">删除我的数据</button>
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
.profile-head {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.avatar {
  width: 96rpx;
  height: 96rpx;
  display: grid;
  place-items: center;
  border-radius: 16rpx;
  background: #245c37;
  color: #fff;
  font-size: 42rpx;
  font-weight: 900;
}

.name {
  display: block;
  margin-bottom: 8rpx;
  font-size: 38rpx;
  font-weight: 900;
  color: #18361f;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 18rpx;

  view {
    display: flex;
    justify-content: space-between;
    font-size: 28rpx;
  }

  text:first-child {
    color: #6d7b70;
  }

  text:last-child {
    color: #1f3324;
    font-weight: 800;
  }
}

.actions {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.reminder-card {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;

  .picker {
    min-height: 82rpx;
    padding: 0 22rpx;
    display: flex;
    align-items: center;
    border: 2rpx solid #dfe8dd;
    border-radius: 12rpx;
    background: #f9fbf7;
    font-size: 28rpx;
  }

  label {
    min-height: 72rpx;
    display: flex;
    align-items: center;
    gap: 14rpx;
    color: #3c4f40;
    font-size: 27rpx;
  }
}
</style>
