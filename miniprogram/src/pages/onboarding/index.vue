<template>
  <view class="page onboarding">
    <view class="hero">
      <text class="title">管不住嘴没关系，吃了别躺。</text>
      <text class="muted">不用健身房，不算卡路里。每天只管两件事：吃别失控，吃了别躺。</text>
    </view>

    <view class="card form">
      <label>昵称</label>
      <input v-model="form.nickname" placeholder="给自己起个名字" />

      <label>身高 / 体重</label>
      <view class="grid-two">
        <input v-model.number="form.height" type="number" placeholder="身高 cm" />
        <input v-model.number="form.weight" type="number" placeholder="体重 kg" />
      </view>

      <label>腰围，可跳过</label>
      <input v-model.number="form.waist" type="number" placeholder="腰围 cm" />

      <label>年龄段</label>
      <picker :range="ageRanges" @change="form.ageRange = ageRanges[$event.detail.value]">
        <view class="picker">{{ form.ageRange || '请选择' }}</view>
      </picker>

      <label>性别</label>
      <view class="chips">
        <button v-for="item in genders" :key="item" :class="{ active: form.gender === item }" @click="form.gender = item">
          {{ item }}
        </button>
      </view>

      <label>每天可接受运动时间</label>
      <view class="chips">
        <button v-for="item in minutes" :key="item" :class="{ active: form.dailyMovementMinutes === item }" @click="form.dailyMovementMinutes = item">
          {{ item }} 分钟
        </button>
      </view>

      <label>最容易失控的场景</label>
      <view class="chips">
        <button v-for="item in scenes" :key="item.value" :class="{ active: form.eatingRiskScene === item.value }" @click="form.eatingRiskScene = item.value">
          {{ item.label }}
        </button>
      </view>

      <label>目标</label>
      <view class="chips vertical">
        <button v-for="item in goals" :key="item" :class="{ active: form.goal === item }" @click="form.goal = item">
          {{ item }}
        </button>
      </view>

      <label>提醒时间</label>
      <picker mode="time" :value="form.reminderTime" @change="form.reminderTime = $event.detail.value">
        <view class="picker">{{ form.reminderTime }}</view>
      </picker>

      <button class="primary-btn submit" :loading="loading" @click="submit">生成今日任务</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const loading = ref(false);
const ageRanges = ['18-24', '25-29', '30-39', '40-49', '50+'];
const genders = ['女', '男', '不填'];
const minutes = [3, 5, 8, 15];
const scenes = [
  { label: '奶茶', value: 'milk_tea' },
  { label: '外卖', value: 'takeout' },
  { label: '夜宵', value: 'late_night' },
  { label: '火锅烧烤', value: 'hotpot_bbq_fried' },
];
const goals = ['先坚持 7 天', '先少吃夜宵', '先减少奶茶', '先饭后走路'];

const form = reactive<any>({
  nickname: store.user?.nickname || '吃了别躺用户',
  height: undefined,
  weight: undefined,
  waist: undefined,
  ageRange: '30-39',
  gender: '不填',
  activityLevel: '久坐',
  eatingRiskScene: 'milk_tea',
  dailyMovementMinutes: 8,
  goal: '先坚持 7 天',
  reminderTime: '21:30',
  buddyReminderEnabled: true,
  mealReminderEnabled: true,
});

async function submit() {
  if (!form.height || !form.weight) {
    uni.showToast({ title: '请填写身高体重', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    await api.auth.saveProfile(form);
    await store.refreshProfile();
    uni.switchTab({ url: '/pages/index/index' });
  } catch (err: any) {
    uni.showToast({ title: err.message || '建档失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped lang="scss">
.hero {
  padding: 20rpx 4rpx 26rpx;
}

.title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 46rpx;
  line-height: 1.18;
  font-weight: 900;
  color: #18361f;
}

.form {
  label {
    display: block;
    margin: 24rpx 0 12rpx;
    font-size: 25rpx;
    color: #475849;
    font-weight: 700;
  }

  input,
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
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;

  button {
    min-height: 72rpx;
    padding: 0 22rpx;
    border: 2rpx solid #dfe8dd;
    border-radius: 12rpx;
    background: #fff;
    color: #435446;
    font-size: 26rpx;

    &.active {
      border-color: #245c37;
      background: #e8f1e8;
      color: #245c37;
      font-weight: 800;
    }
  }
}

.vertical button {
  width: 100%;
  justify-content: flex-start;
}

.submit {
  margin-top: 30rpx;
}
</style>
