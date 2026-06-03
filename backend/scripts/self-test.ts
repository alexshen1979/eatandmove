import { createApp } from '../src/app.js';
import { createInitialState, store } from '../src/store.js';

const port = 4097;
const base = `http://127.0.0.1:${port}/api/v1`;

type CallOptions = {
  method?: string;
  token?: string;
  body?: unknown;
  expect?: number;
};

async function call<T = any>(path: string, options: CallOptions = {}) {
  const response = await fetch(`${base}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const json = (await response.json()) as { success: boolean; data?: T; message?: string };
  const expected = options.expect || 200;
  if (response.status !== expected) {
    throw new Error(`${path} expected ${expected}, got ${response.status}: ${JSON.stringify(json)}`);
  }
  return json.data as T;
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

async function login(openId: string, nickname: string) {
  const data = await call<{ token: string; user: any }>('/auth/miniprogram-login', {
    method: 'POST',
    body: { openId, userInfo: { nickname } },
  });
  return data.token;
}

async function saveProfile(token: string, nickname: string) {
  return call<any>('/profile', {
    method: 'POST',
    token,
    body: {
      nickname,
      ageRange: '30-39',
      gender: '不填',
      height: 170,
      weight: 80,
      waist: 90,
      activityLevel: '久坐',
      eatingRiskScene: 'milk_tea',
      dailyMovementMinutes: 8,
      goal: '先坚持 7 天',
      reminderTime: '21:30',
      buddyReminderEnabled: true,
      mealReminderEnabled: true,
    },
  });
}

async function main() {
  await store.resetForTest(createInitialState());
  const app = createApp();
  const server = app.listen(port);
  try {
    const ownerToken = await login('self_owner', '自测主人');
    const buddyToken = await login('self_buddy', '自测搭子');
    await saveProfile(ownerToken, '自测主人');
    await saveProfile(buddyToken, '自测搭子');

    const task = await call<any>('/tasks/today', { token: ownerToken });
    assert(task.mouthTask.includes('奶茶'), 'mouth task should match risk scene');

    await call('/tasks/today/swap-mouth', { method: 'POST', token: ownerToken });
    await call('/tasks/today/downgrade-leg', { method: 'POST', token: ownerToken });

    const rescue = await call<any>('/rescue/plans', {
      method: 'POST',
      token: ownerToken,
      body: { triggerType: 'milk_tea', mark: 'mouth' },
    });
    assert(!/失败|惩罚|赎罪/.test(rescue.reassuranceText), 'rescue copy should avoid shame words');
    await call(`/rescue/plans/${rescue.id}/complete`, { method: 'POST', token: ownerToken });
    await call('/checkins', { method: 'POST', token: ownerToken, body: { legStatus: 'moved' } });

    await call('/buddies/invite', { method: 'POST', token: ownerToken, expect: 402 });
    const plans = await call<any[]>('/membership/plans');
    const order = await call<any>('/orders', { method: 'POST', token: ownerToken, body: { planId: plans[0].id } });
    await call(`/orders/${order.orderNo}/mock-pay`, { method: 'POST', token: ownerToken });

    const invite = await call<any>('/buddies/invite', { method: 'POST', token: ownerToken });
    const relation = await call<any>('/buddies/accept', {
      method: 'POST',
      token: buddyToken,
      body: { inviteCode: invite.inviteCode },
    });
    await call('/buddies/cards', {
      method: 'POST',
      token: buddyToken,
      body: { toUserId: relation.userId, cardType: '回来就行' },
    });

    await call('/profile/reminders', {
      method: 'PUT',
      token: ownerToken,
      body: { reminderTime: '20:45', mealReminderEnabled: false, buddyReminderEnabled: true },
    });
    await call('/buddies/report', {
      method: 'POST',
      token: ownerToken,
      body: { reason: '自测举报' },
    });

    const admin = await call<{ token: string }>('/admin/admins/login', {
      method: 'POST',
      body: { username: 'admin', password: 'eatandmove2026' },
    });
    const dashboard = await call<any>('/admin/dashboard', { token: admin.token });
    const reports = await call<any[]>('/admin/buddy-reports', { token: admin.token });
    const orders = await call<any[]>('/admin/orders', { token: admin.token });
    assert(dashboard.users >= 2, 'dashboard should include test users');
    assert(reports.length === 1, 'admin should see buddy report');
    assert(orders.some((item) => item.status === 'paid'), 'admin should see paid order');

    console.log(
      JSON.stringify(
        {
          ok: true,
          checks: [
            'profile',
            'daily-task',
            'rescue',
            'checkin',
            'membership',
            'buddy',
            'reminders',
            'report',
            'admin-dashboard',
          ],
        },
        null,
        2,
      ),
    );
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
