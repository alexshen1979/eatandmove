<template>
  <view class="page buddy-page">
    <view class="buddy-hero">
      <view>
        <text class="eyebrow">搭子模式</text>
        <text class="title">找个人把你从“躺”里拉一下。</text>
        <text class="subtitle">TA 看不到体重，只能发固定支持卡。轻一点，才不会烦。</text>
      </view>
      <view class="avatar-pair">
        <text>我</text>
        <text>TA</text>
      </view>
    </view>

    <view class="card relation-card" v-if="info">
      <template v-if="info.relation">
        <view class="relation-head">
          <view>
            <text class="section-kicker">{{ info.relation.status === 'active' ? '已组队' : '待加入' }}</text>
            <text class="section-title">{{ info.relation.status === 'active' ? '搭子已经就位。' : '邀请已经生成。' }}</text>
          </view>
          <text :class="['relation-status', info.relation.status === 'active' ? 'active' : '']">
            {{ info.relation.status === 'active' ? '在线拉回' : '等 TA 输入' }}
          </text>
        </view>

        <view class="invite-box">
          <text class="invite-label">邀请码</text>
          <text class="invite-code">{{ info.relation.inviteCode }}</text>
          <text class="muted">发给朋友，TA 在下面输入就能成为你的搭子。</text>
        </view>

        <view class="grid-two actions">
          <button class="secondary-btn" @click="copyInvite">复制邀请码</button>
          <button class="plain-btn" @click="unbind">解绑搭子</button>
        </view>
        <button class="danger-btn report-btn" @click="report">举报并拉黑</button>
      </template>

      <template v-else>
        <text class="section-kicker">开一个 7 天局</text>
        <text class="section-title">让朋友每天只推你一下。</text>
        <text class="muted card-copy">不是监督你变完美，只是在你吃完想躺时，把你叫回来。</text>

        <view v-if="!hasMembership" class="plans">
          <button
            v-for="plan in plans"
            :key="plan.id"
            class="plan"
            @click="buy(plan.id)"
          >
            <view>
              <text class="plan-name">{{ plan.name }}</text>
              <text class="plan-desc">{{ plan.description }}</text>
            </view>
            <text class="plan-price">￥{{ (plan.priceCents / 100).toFixed(0) }}</text>
          </button>
        </view>
        <button class="primary-btn actions" @click="invite">生成搭子邀请码</button>
      </template>
    </view>

    <view class="card accept-card">
      <text class="section-kicker">我来拉朋友</text>
      <text class="section-title">输入 TA 的邀请码</text>
      <input class="field-input" v-model="inviteCode" placeholder="比如 EAT123" />
      <button class="secondary-btn" @click="accept">确认成为搭子</button>
    </view>

    <view class="card support-panel" v-if="info?.relation?.status === 'active'">
      <text class="section-kicker">支持卡</text>
      <text class="section-title">不用组织语言，点一下就发。</text>
      <view class="cards">
        <button v-for="card in info.supportCards" :key="card" class="support-card" @click="sendCard(card)">
          {{ card }}
        </button>
      </view>
    </view>

    <view class="soft-card rules-card">
      <text class="rules-title">搭子边界</text>
      <text class="muted">不展示体重，不开放自由聊天，不做羞辱式监督。只允许固定支持卡和未打卡提醒。</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { computed, ref } from 'vue';
import { api } from '../../utils/api';
import { useUserStore } from '../../utils/user';

const store = useUserStore();
const info = ref<any>();
const inviteCode = ref('');
const plans = ref<any[]>([]);
const hasMembership = computed(() => {
  const expiresAt = store.user?.membership?.expiresAt;
  return expiresAt ? new Date(expiresAt).getTime() > Date.now() : false;
});

onShow(load);

async function load() {
  await store.bootstrap();
  const [res, planRes]: any[] = await Promise.all([api.buddies.me(), api.membership.plans()]);
  info.value = res.data;
  plans.value = planRes.data;
}

async function invite() {
  try {
    const res: any = await api.buddies.invite();
    info.value = { ...(info.value || {}), relation: res.data };
    copyInvite();
  } catch (err: any) {
    uni.showToast({ title: err.message || '请先开通监督权益', icon: 'none' });
  }
}

async function buy(planId: string) {
  try {
    const orderRes: any = await api.membership.createOrder(planId);
    await api.membership.mockPay(orderRes.data.orderNo);
    await store.refreshProfile();
    uni.showToast({ title: '已开通监督' });
  } catch (err: any) {
    uni.showToast({ title: err.message || '开通失败', icon: 'none' });
  }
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
  inviteCode.value = '';
  await load();
}

async function unbind() {
  await api.buddies.unbind();
  uni.showToast({ title: '已解绑' });
  await load();
}

async function report() {
  await api.buddies.report('固定支持卡仍造成不适或骚扰');
  uni.showToast({ title: '已举报并拉黑' });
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
.buddy-page {
  padding-top: 20rpx;
}

.buddy-hero {
  min-height: 292rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  gap: 22rpx;
  border: 3rpx solid #1f2420;
  border-radius: 18rpx;
  background:
    linear-gradient(135deg, #bff3d4 0%, #fffdf8 58%, #ffe06a 100%);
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
  font-size: 42rpx;
  line-height: 1.2;
  font-weight: 900;
}

.subtitle {
  margin-top: 14rpx;
  color: #344039;
  font-size: 25rpx;
  line-height: 1.45;
  font-weight: 700;
}

.avatar-pair {
  width: 112rpx;
  flex: 0 0 112rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  justify-content: center;

  text {
    width: 84rpx;
    height: 84rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #1f2420;
    border-radius: 16rpx;
    background: #fffdf8;
    color: #1f2420;
    font-size: 26rpx;
    font-weight: 900;

    &:last-child {
      align-self: flex-end;
      background: #ffe1d7;
    }
  }
}

.relation-card,
.accept-card,
.support-panel,
.rules-card {
  margin-top: 22rpx;
}

.relation-head {
  display: flex;
  justify-content: space-between;
  gap: 18rpx;
  align-items: flex-start;
}

.relation-status {
  min-height: 48rpx;
  padding: 0 16rpx;
  display: flex;
  align-items: center;
  border-radius: 999rpx;
  background: #ffe1d7;
  color: #cf422a;
  font-size: 22rpx;
  font-weight: 900;

  &.active {
    background: #bff3d4;
    color: #1f2420;
  }
}

.invite-box {
  margin-top: 22rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  border: 2rpx dashed rgba(31, 36, 32, 0.32);
  background: #fff8ef;
}

.invite-label,
.invite-code {
  display: block;
}

.invite-label {
  color: #626d65;
  font-size: 23rpx;
  font-weight: 900;
}

.invite-code {
  margin: 8rpx 0 10rpx;
  color: #1f2420;
  font-size: 48rpx;
  line-height: 1.1;
  font-weight: 900;
}

.actions {
  margin-top: 22rpx;
}

.report-btn {
  margin-top: 14rpx;
}

.card-copy {
  display: block;
  margin-top: 12rpx;
}

.plans {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  margin-top: 22rpx;
}

.plan {
  min-height: 118rpx;
  padding: 18rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  border: 2rpx solid rgba(31, 36, 32, 0.16);
  border-radius: 16rpx;
  background: #fff8ef;
  color: #1f2420;
  text-align: left;
}

.plan-name,
.plan-desc,
.plan-price {
  display: block;
}

.plan-name {
  font-size: 28rpx;
  font-weight: 900;
}

.plan-desc {
  margin-top: 8rpx;
  color: #626d65;
  font-size: 22rpx;
  line-height: 1.35;
  font-weight: 700;
}

.plan-price {
  flex: 0 0 86rpx;
  color: #f05a3b;
  font-size: 34rpx;
  font-weight: 900;
  text-align: right;
}

.accept-card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 20rpx;
}

.support-card {
  min-height: 76rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #1f2420;
  border-radius: 999rpx;
  background: #fffdf8;
  color: #1f2420;
  font-size: 25rpx;
  font-weight: 900;
}

.rules-title {
  display: block;
  margin-bottom: 8rpx;
  color: #1f2420;
  font-size: 28rpx;
  font-weight: 900;
}
</style>
