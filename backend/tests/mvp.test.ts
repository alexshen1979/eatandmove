import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createInitialState, store } from '../src/store.js';

const app = createApp().callback();

async function login(openId: string, nickname = '测试用户') {
  const res = await request(app).post('/api/v1/auth/miniprogram-login').send({ openId, userInfo: { nickname } });
  expect(res.status).toBe(200);
  return res.body.data.token as string;
}

async function profile(token: string, nickname = '测试用户') {
  const res = await request(app)
    .post('/api/v1/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({
      nickname,
      ageRange: '30-39',
      gender: 'unknown',
      height: 172,
      weight: 82,
      waist: 92,
      activityLevel: '久坐',
      eatingRiskScene: 'milk_tea',
      dailyMovementMinutes: 8,
      goal: '先坚持 7 天',
      reminderTime: '21:30',
      buddyReminderEnabled: true,
      mealReminderEnabled: true,
    });
  expect(res.status).toBe(200);
  return res.body.data;
}

beforeEach(async () => {
  await store.resetForTest(createInitialState());
});

describe('吃完就躺 MVP API', () => {
  it('完成建档后立即生成今日任务', async () => {
    const token = await login('u_profile');
    const res = await profile(token);
    expect(res.user.profileCompleted).toBe(true);
    expect(res.task.mouthTask).toContain('奶茶');
    expect(res.task.legTask.length).toBeGreaterThan(0);
  });

  it('支持换嘴任务、降级腿任务和晚间打卡', async () => {
    const token = await login('u_checkin');
    await profile(token);

    const swapped = await request(app)
      .post('/api/v1/tasks/today/swap-mouth')
      .set('Authorization', `Bearer ${token}`)
      .send();
    expect(swapped.status).toBe(200);
    expect(swapped.body.data.mouthSwapCount).toBe(1);

    const downgraded = await request(app)
      .post('/api/v1/tasks/today/downgrade-leg')
      .set('Authorization', `Bearer ${token}`)
      .send();
    expect(downgraded.status).toBe(200);
    expect(downgraded.body.data.legDowngraded).toBe(true);

    const checkin = await request(app)
      .post('/api/v1/checkins')
      .set('Authorization', `Bearer ${token}`)
      .send({ mouthStatus: 'steady', legStatus: 'moved' });
    expect(checkin.status).toBe(200);
    expect(checkin.body.data.completedAt).toBeTruthy();
  });

  it('吃多了可以生成并完成救回来方案', async () => {
    const token = await login('u_rescue');
    await profile(token);

    const plan = await request(app)
      .post('/api/v1/rescue/plans')
      .set('Authorization', `Bearer ${token}`)
      .send({ triggerType: 'hotpot_bbq_fried', mark: 'both' });
    expect(plan.status).toBe(200);
    expect(plan.body.data.reassuranceText).not.toMatch(/失败|惩罚|赎罪/);

    const done = await request(app)
      .post(`/api/v1/rescue/plans/${plan.body.data.id}/complete`)
      .set('Authorization', `Bearer ${token}`)
      .send();
    expect(done.status).toBe(200);
    expect(done.body.data.completed).toBe(true);
  });

  it('搭子邀请、绑定、固定支持卡和提醒检查可用', async () => {
    const userToken = await login('owner', '主人');
    const buddyToken = await login('buddy', '搭子');
    await profile(userToken, '主人');
    await profile(buddyToken, '搭子');

    const rejectedInvite = await request(app).post('/api/v1/buddies/invite').set('Authorization', `Bearer ${userToken}`).send();
    expect(rejectedInvite.status).toBe(402);

    const plans = await request(app).get('/api/v1/membership/plans');
    expect(plans.status).toBe(200);
    const order = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ planId: plans.body.data[0].id });
    expect(order.status).toBe(200);
    const paid = await request(app)
      .post(`/api/v1/orders/${order.body.data.orderNo}/mock-pay`)
      .set('Authorization', `Bearer ${userToken}`)
      .send();
    expect(paid.status).toBe(200);
    expect(paid.body.data.status).toBe('paid');

    const invite = await request(app).post('/api/v1/buddies/invite').set('Authorization', `Bearer ${userToken}`).send();
    expect(invite.status).toBe(200);

    const accept = await request(app)
      .post('/api/v1/buddies/accept')
      .set('Authorization', `Bearer ${buddyToken}`)
      .send({ inviteCode: invite.body.data.inviteCode });
    expect(accept.status).toBe(200);
    expect(accept.body.data.status).toBe('active');

    const nudge = await request(app)
      .post('/api/v1/buddies/cards')
      .set('Authorization', `Bearer ${buddyToken}`)
      .send({ toUserId: accept.body.data.userId, cardType: '回来就行' });
    expect(nudge.status).toBe(200);

    const remindersSetting = await request(app)
      .put('/api/v1/profile/reminders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ reminderTime: '20:45', mealReminderEnabled: false, buddyReminderEnabled: true });
    expect(remindersSetting.status).toBe(200);
    expect(remindersSetting.body.data.profile.reminderTime).toBe('20:45');

    const report = await request(app)
      .post('/api/v1/buddies/report')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ reason: '固定支持卡仍造成不适' });
    expect(report.status).toBe(200);

    const blockedNudge = await request(app)
      .post('/api/v1/buddies/cards')
      .set('Authorization', `Bearer ${buddyToken}`)
      .send({ toUserId: accept.body.data.userId, cardType: '回来就行' });
    expect(blockedNudge.status).toBe(403);

    const admin = await request(app)
      .post('/api/v1/admin/admins/login')
      .send({ username: 'admin', password: 'eatandmove2026' });
    const reminders = await request(app)
      .post('/api/v1/admin/reminders/run-check')
      .set('Authorization', `Bearer ${admin.body.data.token}`)
      .send();
    expect(reminders.status).toBe(200);
    expect(reminders.body.data.length).toBeGreaterThan(0);

    const adminOrders = await request(app)
      .get('/api/v1/admin/orders')
      .set('Authorization', `Bearer ${admin.body.data.token}`);
    expect(adminOrders.status).toBe(200);
    expect(adminOrders.body.data[0].status).toBe('paid');

    const reports = await request(app)
      .get('/api/v1/admin/buddy-reports')
      .set('Authorization', `Bearer ${admin.body.data.token}`);
    expect(reports.status).toBe(200);
    expect(reports.body.data[0].reason).toContain('不适');
  });

  it('管理后台大盘和 7 天复盘返回关键指标', async () => {
    const token = await login('u_review');
    await profile(token);
    await request(app)
      .post('/api/v1/checkins')
      .set('Authorization', `Bearer ${token}`)
      .send({ mouthStatus: 'steady', legStatus: 'moved' });

    const review = await request(app).get('/api/v1/review/7-days').set('Authorization', `Bearer ${token}`);
    expect(review.status).toBe(200);
    expect(review.body.data.summary).toContain('吃完没躺');

    const admin = await request(app)
      .post('/api/v1/admin/admins/login')
      .send({ username: 'admin', password: 'eatandmove2026' });
    const dashboard = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${admin.body.data.token}`);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.users).toBe(1);
  });

  it('管理后台可维护任务模板、救回模板和商业配置', async () => {
    const admin = await request(app)
      .post('/api/v1/admin/admins/login')
      .send({ username: 'admin', password: 'eatandmove2026' });
    const token = admin.body.data.token;

    const created = await request(app)
      .post('/api/v1/admin/task-templates')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'mouth',
        title: '晚饭七分饱',
        content: '晚饭吃到不撑就停，别追求完美。',
        scene: 'dinner',
        intensity: 'easy',
        enabled: true,
        sort: 99,
      });
    expect(created.status).toBe(200);
    const newTemplate = created.body.data.find((item: any) => item.title === '晚饭七分饱');
    expect(newTemplate).toBeTruthy();

    const updated = await request(app)
      .put(`/api/v1/admin/task-templates/${newTemplate.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'mouth', title: '晚饭不吃撑', content: newTemplate.content, enabled: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.find((item: any) => item.id === newTemplate.id).enabled).toBe(false);

    const rescueList = await request(app).get('/api/v1/admin/rescue-templates').set('Authorization', `Bearer ${token}`);
    const rescue = rescueList.body.data[0];
    const rescueUpdated = await request(app)
      .put(`/api/v1/admin/rescue-templates/${rescue.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ reassuranceText: '回来就算赢，别把一顿饭当考试。' });
    expect(rescueUpdated.status).toBe(200);
    expect(rescueUpdated.body.data.reassuranceText).toContain('回来就算赢');

    const config = await request(app)
      .put('/api/v1/admin/config')
      .set('Authorization', `Bearer ${token}`)
      .send({ defaultReminderTime: '20:45', maxMouthSwaps: 2 });
    expect(config.status).toBe(200);
    expect(config.body.data.defaultReminderTime).toBe('20:45');

    const removed = await request(app)
      .delete(`/api/v1/admin/task-templates/${newTemplate.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(removed.status).toBe(200);
  });
});
