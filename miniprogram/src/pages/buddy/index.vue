<template>
  <view class="page">
    <view class="head">
      <text class="title">找个人盯你一下</text>
      <text class="muted">TA 看不到你的体重，只知道你今天有没有回来。</text>
    </view>

    <view class="card" v-if="info">
      <template v-if="info.relation">
        <text class="section-title">{{ info.relation.status === 'active' ? '搭子已绑定' : '邀请待接受' }}</text>
        <text class="muted code">邀请码：{{ info.relation.inviteCode }}</text>
        <view class="grid-two actions">
          <button class="plain-btn" @click="copyInvite">复制邀请</button>
          <button class="danger-btn" @click="unbind">解绑搭子</button>
        </view>
      </template>
      <template v-else>
        <text class="section-title">7 天挑战需要一个拉你回来的人</text>
        <text class="muted">搭子不能自由输入，只能发送固定支持卡。</text>
        <button class="primary-btn actions" @click="invite">邀请搭子</button>
      </template>
    </view>

    <view class="card accept-card">
      <text class="section-title">接受邀请</text>
      <input v-model="inviteCode" placeholder="输入搭子邀请码" />
      <button class="secondary-btn" @click="accept">确认成为搭子</button>
    </view>

    <view class="card" v-if="info?.relation?.status === 'active'">
      <text class="section-title">支持卡</text>
      <view class="cards">
        <button v-for="card in info.supportCards" :key="card" class="plain-btn" @click="sendCard(card)">
          {{ card }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const info = ref<any>();
const inviteCode = ref('');

onShow(load);

async function load() {
  await store.bootstrap();
  const res: any = await api.buddies.me();
  info.value = res.data;
}

async function invite() {
  const res: any = await api.buddies.invite();
  info.value = { ...(info.value || {}), relation: res.data };
  copyInvite();
}

function copyInvite() {
  const code = info.value?.relation?.inviteCode;
  if (!code) return;
  uni.setClipboardData({ data: code });
}

async function accept() {
  if (!inviteCode.value) {
    uni.showToast({ title: '请输入邀请码', icon: 'none' });
    return;
  }
  await api.buddies.accept(inviteCode.value);
  uni.showToast({ title: '已成为搭子' });
  await load();
}

async function unbind() {
  await api.buddies.unbind();
  uni.showToast({ title: '已解绑' });
  await load();
}

async function sendCard(card: string) {
  const relation = info.value?.relation;
  const me = store.user?.id;
  const toUserId = relation.userId === me ? relation.buddyUserId : relation.userId;
  await api.buddies.card(toUserId, card);
  uni.showToast({ title: '已发送' });
}
</script>

<style scoped lang="scss">
.head {
  margin-bottom: 22rpx;
}

.title {
  display: block;
  margin-bottom: 10rpx;
  font-size: 46rpx;
  font-weight: 900;
  color: #18361f;
}

.actions {
  margin-top: 22rpx;
}

.code {
  display: block;
  margin-top: 16rpx;
}

.accept-card {
  margin-top: 20rpx;

  input {
    min-height: 82rpx;
    padding: 0 22rpx;
    margin: 20rpx 0;
    border: 2rpx solid #dfe8dd;
    border-radius: 12rpx;
    background: #f9fbf7;
    font-size: 28rpx;
  }
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  margin-top: 20rpx;
}
</style>
