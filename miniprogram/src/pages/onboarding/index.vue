<template>
  <view class="page onboarding">
    <view class="join-hero">
      <text class="eyebrow">7 天别躺局</text>
      <text class="title">吃完就躺</text>
      <text class="subtitle">饭后 10 分钟，先别躺，走两步。</text>
      <view class="hero-points">
        <text>嘴别冲</text>
        <text>腿别躺</text>
        <text>搭子拉回</text>
      </view>
    </view>

    <view class="setup-card">
      <view class="step-head">
        <text class="step-index">01</text>
        <view>
          <text class="section-title">先认领一个身份</text>
          <text class="muted">昵称会出现在打卡和搭子邀请里。</text>
        </view>
      </view>

      <label>昵称</label>
      <input class="field-input" v-model="form.nickname" placeholder="比如：饭后观察员" />

      <label>基础数据</label>
      <view class="grid-two">
        <input class="field-input" v-model.number="form.height" type="number" placeholder="身高 cm" />
        <input class="field-input" v-model.number="form.weight" type="number" placeholder="体重 kg" />
      </view>
      <input class="field-input optional-input" v-model.number="form.waist" type="number" placeholder="腰围 cm，可不填" />

      <view class="grid-two profile-pickers">
        <view>
          <label>年龄段</label>
          <picker :range="ageRanges" @change="form.ageRange = ageRanges[$event.detail.value]">
            <view class="field-picker">{{ form.ageRange || '请选择' }}</view>
          </picker>
        </view>
        <view>
          <label>性别</label>
          <view class="gender-row">
            <button v-for="item in genders" :key="item" :class="['gender-btn', form.gender === item ? 'active' : '']" @click="form.gender = item">
              {{ item }}
            </button>
          </view>
        </view>
      </view>
    </view>

    <view class="setup-card">
      <view class="step-head">
        <text class="step-index">02</text>
        <view>
          <text class="section-title">选你的饭后难点</text>
          <text class="muted">任务会从这里开始变得更像你。</text>
        </view>
      </view>

      <label>最容易失控的场景</label>
      <view class="scene-grid">
        <button
          v-for="item in scenes"
          :key="item.value"
          :class="['scene-card', form.eatingRiskScene === item.value ? 'active' : '']"
          @click="form.eatingRiskScene = item.value"
        >
          <text class="scene-name">{{ item.label }}</text>
          <text class="scene-copy">{{ item.copy }}</text>
        </button>
      </view>

      <label>每天能接受动多久</label>
      <view class="minute-row">
        <button
          v-for="item in minutes"
          :key="item"
          :class="['minute-btn', form.dailyMovementMinutes === item ? 'active' : '']"
          @click="form.dailyMovementMinutes = item"
        >
          <text>{{ item }}</text>
          <text>分钟</text>
        </button>
      </view>
    </view>

    <view class="setup-card">
      <view class="step-head">
        <text class="step-index">03</text>
        <view>
          <text class="section-title">给这局定个小目标</text>
          <text class="muted">目标越小，越容易每天回来。</text>
        </view>
      </view>

      <view class="goal-list">
        <button v-for="item in goals" :key="item" :class="['goal-card', form.goal === item ? 'active' : '']" @click="form.goal = item">
          {{ item }}
        </button>
      </view>

      <label>提醒时间</label>
      <picker mode="time" :value="form.reminderTime" @change="form.reminderTime = $event.detail.value">
        <view class="field-picker reminder-picker">
          <text>晚间收工</text>
          <text>{{ form.reminderTime }}</text>
        </view>
      </picker>

      <button class="primary-btn submit" :loading="loading" @click="submit">生成今日别躺任务</button>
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
  { label: '奶茶', value: 'milk_tea', copy: '下单前先卡一下' },
  { label: '外卖', value: 'takeout', copy: '别被满减带跑' },
  { label: '夜宵', value: 'late_night', copy: '越晚越要轻一点' },
  { label: '火锅烧烤', value: 'hotpot_bbq_fried', copy: '快乐可以不加倍' },
];
const goals = ['先坚持 7 天', '先少吃夜宵', '先减少奶茶', '先饭后走路'];

const form = reactive<any>({
  nickname: store.user?.nickname || '吃完就躺用户',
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
    uni.showToast({ title: '先填身高体重', icon: 'none' });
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
.onboarding {
  padding-top: 20rpx;
}

.join-hero {
  min-height: 310rpx;
  padding: 30rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #1f2420 0%, #26342d 54%, #f05a3b 100%);
  color: #fffdf8;
  box-shadow: 0 10rpx 0 rgba(31, 36, 32, 0.16);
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
  font-size: 58rpx;
  line-height: 1.08;
  font-weight: 900;
}

.subtitle {
  margin-top: 14rpx;
  color: rgba(255, 253, 248, 0.84);
  font-size: 27rpx;
  line-height: 1.45;
  font-weight: 800;
}

.hero-points {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 28rpx;

  text {
    min-height: 52rpx;
    padding: 0 18rpx;
    display: flex;
    align-items: center;
    border-radius: 999rpx;
    background: rgba(255, 253, 248, 0.14);
    color: #fffdf8;
    font-size: 23rpx;
    font-weight: 900;
  }
}

.setup-card {
  margin-top: 22rpx;
  padding: 28rpx;
  border: 2rpx solid #1f2420;
  border-radius: 18rpx;
  background: #fffdf8;
  box-shadow: 0 8rpx 0 rgba(31, 36, 32, 0.08);
}

.step-head {
  display: flex;
  gap: 18rpx;
  align-items: flex-start;
  margin-bottom: 22rpx;
}

.step-index {
  width: 62rpx;
  height: 62rpx;
  flex: 0 0 62rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14rpx;
  background: #ffe06a;
  color: #1f2420;
  font-size: 24rpx;
  font-weight: 900;
}

label {
  display: block;
  margin: 22rpx 0 12rpx;
  color: #344039;
  font-size: 25rpx;
  font-weight: 900;
}

.optional-input {
  margin-top: 14rpx;
}

.profile-pickers {
  margin-top: 4rpx;
}

.gender-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8rpx;
}

.gender-btn {
  min-height: 86rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.18);
  border-radius: 14rpx;
  background: #fffdf8;
  color: #344039;
  font-size: 24rpx;
  font-weight: 900;

  &.active {
    border-color: #1f2420;
    background: #bff3d4;
    color: #1f2420;
  }
}

.scene-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
}

.scene-card {
  min-height: 146rpx;
  padding: 18rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 16rpx;
  background: #fff8ef;
  text-align: left;

  &.active {
    border-color: #1f2420;
    background: #ffe1d7;
    box-shadow: 0 6rpx 0 rgba(31, 36, 32, 0.12);
  }
}

.scene-name,
.scene-copy {
  display: block;
}

.scene-name {
  color: #1f2420;
  font-size: 31rpx;
  font-weight: 900;
}

.scene-copy {
  margin-top: 10rpx;
  color: #626d65;
  font-size: 23rpx;
  line-height: 1.35;
  font-weight: 700;
}

.minute-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12rpx;
}

.minute-btn {
  min-height: 112rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 16rpx;
  background: #f5faed;
  color: #1f2420;

  text {
    display: block;

    &:first-child {
      font-size: 34rpx;
      font-weight: 900;
    }

    &:last-child {
      margin-top: 4rpx;
      color: #626d65;
      font-size: 21rpx;
      font-weight: 800;
    }
  }

  &.active {
    border-color: #1f2420;
    background: #bff3d4;
    box-shadow: 0 6rpx 0 rgba(31, 36, 32, 0.12);
  }
}

.goal-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.goal-card {
  min-height: 82rpx;
  padding: 0 22rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 14rpx;
  background: #fffdf8;
  color: #344039;
  font-size: 27rpx;
  font-weight: 900;
  text-align: left;

  &.active {
    border-color: #1f2420;
    background: #ffe06a;
    color: #1f2420;
  }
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

.submit {
  margin-top: 28rpx;
}
</style>
