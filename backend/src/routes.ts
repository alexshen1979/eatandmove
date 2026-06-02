import Router from '@koa/router';
import { z } from 'zod';
import { requireAdmin, requireUser, signAdminToken, signUserToken } from './auth.js';
import { config } from './config.js';
import { AppError } from './errors.js';
import {
  acceptBuddyInvite,
  adminDashboard,
  adminDeleteTaskTemplate,
  adminListBuddyReports,
  adminListOrders,
  adminListUsers,
  adminState,
  adminUpsertTaskTemplate,
  checkIn,
  completeRescuePlan,
  createBuddyInvite,
  createOrder,
  createRescuePlan,
  deleteUserData,
  downgradeLegTask,
  ensureTodayTask,
  getUser,
  listBuddyInfo,
  listMembershipPlans,
  listUserOrders,
  loginOrCreateUser,
  payOrder,
  reportBuddy,
  review7Days,
  runReminderCheck,
  sendSupportCard,
  swapMouthTask,
  unbindBuddy,
  updateReminderSettings,
  upsertProfile,
} from './services.js';
import { profileSchema, rescueTemplateSchema, rescueTriggerSchema, taskTemplateSchema } from './schemas.js';
import { store } from './store.js';

export const router = new Router({ prefix: '/api/v1' });

router.get('/health', (ctx) => {
  ctx.body = { success: true, data: { status: 'ok', timestamp: Date.now() } };
});

router.post('/auth/miniprogram-login', async (ctx) => {
  const body = z
    .object({
      code: z.string().optional(),
      openId: z.string().optional(),
      userInfo: z.object({ nickname: z.string().optional() }).optional(),
    })
    .parse(ctx.request.body);
  const user = await loginOrCreateUser({
    openId: body.openId || body.code,
    nickname: body.userInfo?.nickname,
  });
  ctx.body = { success: true, data: { token: signUserToken(user.id), user } };
});

router.get('/auth/profile', requireUser, async (ctx) => {
  const user = await getUser(ctx.state.auth!.id);
  ctx.body = { success: true, data: user };
});

router.put('/auth/profile', requireUser, async (ctx) => {
  const profile = profileSchema.parse(ctx.request.body);
  const data = await upsertProfile(ctx.state.auth!.id, profile);
  ctx.body = { success: true, data };
});

router.post('/profile', requireUser, async (ctx) => {
  const profile = profileSchema.parse(ctx.request.body);
  const data = await upsertProfile(ctx.state.auth!.id, profile);
  ctx.body = { success: true, data };
});

router.delete('/profile/data', requireUser, async (ctx) => {
  const user = await deleteUserData(ctx.state.auth!.id);
  ctx.body = { success: true, data: user };
});

router.put('/profile/reminders', requireUser, async (ctx) => {
  const body = z
    .object({
      reminderTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
      buddyReminderEnabled: z.boolean().optional(),
      mealReminderEnabled: z.boolean().optional(),
    })
    .parse(ctx.request.body);
  const user = await updateReminderSettings(ctx.state.auth!.id, body);
  ctx.body = { success: true, data: user };
});

router.get('/tasks/today', requireUser, async (ctx) => {
  const date = typeof ctx.query.date === 'string' && ctx.query.date ? ctx.query.date : undefined;
  const task = await ensureTodayTask(ctx.state.auth!.id, date);
  ctx.body = { success: true, data: task };
});

router.post('/tasks/today/swap-mouth', requireUser, async (ctx) => {
  const task = await swapMouthTask(ctx.state.auth!.id);
  ctx.body = { success: true, data: task };
});

router.post('/tasks/today/downgrade-leg', requireUser, async (ctx) => {
  const task = await downgradeLegTask(ctx.state.auth!.id);
  ctx.body = { success: true, data: task };
});

router.post('/checkins', requireUser, async (ctx) => {
  const payload = z
    .object({
      mouthStatus: z.enum(['steady', 'rescued']).optional(),
      legStatus: z.enum(['moved', 'rescued']).optional(),
      date: z.string().optional(),
    })
    .parse(ctx.request.body);
  const task = await checkIn(ctx.state.auth!.id, payload);
  ctx.body = { success: true, data: task };
});

router.get('/rescue/templates', async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.rescueTemplates.filter((item) => item.enabled) };
});

router.post('/rescue/plans', requireUser, async (ctx) => {
  const payload = z
    .object({
      triggerType: rescueTriggerSchema,
      date: z.string().optional(),
      mark: z.enum(['mouth', 'leg', 'both']).optional(),
    })
    .parse(ctx.request.body);
  const plan = await createRescuePlan(ctx.state.auth!.id, payload);
  ctx.body = { success: true, data: plan };
});

router.post('/rescue/plans/:id/complete', requireUser, async (ctx) => {
  const plan = await completeRescuePlan(ctx.state.auth!.id, ctx.params.id);
  ctx.body = { success: true, data: plan };
});

router.get('/buddies/me', requireUser, async (ctx) => {
  const data = await listBuddyInfo(ctx.state.auth!.id);
  ctx.body = { success: true, data };
});

router.post('/buddies/invite', requireUser, async (ctx) => {
  const relation = await createBuddyInvite(ctx.state.auth!.id);
  ctx.body = { success: true, data: relation };
});

router.post('/buddies/accept', requireUser, async (ctx) => {
  const body = z.object({ inviteCode: z.string() }).parse(ctx.request.body);
  const relation = await acceptBuddyInvite(body.inviteCode, ctx.state.auth!.id);
  ctx.body = { success: true, data: relation };
});

router.delete('/buddies/me', requireUser, async (ctx) => {
  const relations = await unbindBuddy(ctx.state.auth!.id);
  ctx.body = { success: true, data: relations };
});

router.post('/buddies/report', requireUser, async (ctx) => {
  const body = z.object({ reason: z.string().trim().min(1).max(120) }).parse(ctx.request.body);
  const report = await reportBuddy(ctx.state.auth!.id, body.reason);
  ctx.body = { success: true, data: report };
});

router.post('/buddies/cards', requireUser, async (ctx) => {
  const body = z.object({ toUserId: z.string(), cardType: z.string() }).parse(ctx.request.body);
  const nudge = await sendSupportCard(ctx.state.auth!.id, body.toUserId, body.cardType);
  ctx.body = { success: true, data: nudge };
});

router.get('/review/7-days', requireUser, async (ctx) => {
  const endDate = typeof ctx.query.endDate === 'string' && ctx.query.endDate ? ctx.query.endDate : undefined;
  const data = await review7Days(ctx.state.auth!.id, endDate);
  ctx.body = { success: true, data };
});

router.get('/public-config', async (ctx) => {
  const db = await store.load();
  ctx.body = {
    success: true,
    data: {
      defaultReminderTime: db.config.defaultReminderTime,
      buddyDelayMinutes: db.config.buddyDelayMinutes,
      maxMouthSwaps: db.config.maxMouthSwaps,
      supportCards: db.config.supportCards,
      membershipPlans: db.config.membershipPlans.filter((item) => item.enabled),
      privacyVersion: db.config.privacyVersion,
      termsVersion: db.config.termsVersion,
    },
  };
});

router.get('/membership/plans', async (ctx) => {
  ctx.body = { success: true, data: await listMembershipPlans() };
});

router.post('/orders', requireUser, async (ctx) => {
  const body = z.object({ planId: z.string() }).parse(ctx.request.body);
  const order = await createOrder(ctx.state.auth!.id, body.planId);
  ctx.body = { success: true, data: order };
});

router.post('/orders/:orderNo/mock-pay', requireUser, async (ctx) => {
  const order = await payOrder(ctx.state.auth!.id, ctx.params.orderNo);
  ctx.body = { success: true, data: order };
});

router.get('/orders', requireUser, async (ctx) => {
  ctx.body = { success: true, data: await listUserOrders(ctx.state.auth!.id) };
});

router.post('/admin/admins/login', async (ctx) => {
  const body = z.object({ username: z.string(), password: z.string() }).parse(ctx.request.body);
  if (body.username !== config.adminUsername || body.password !== config.adminPassword) {
    throw new AppError('账号或密码不正确', 401);
  }
  ctx.body = {
    success: true,
    data: {
      token: signAdminToken(body.username),
      admin: { username: body.username, role: 'admin' },
    },
  };
});

router.get('/admin/dashboard', requireAdmin, async (ctx) => {
  ctx.body = { success: true, data: await adminDashboard() };
});

router.get('/admin/users', requireAdmin, async (ctx) => {
  ctx.body = { success: true, data: await adminListUsers() };
});

router.get('/admin/orders', requireAdmin, async (ctx) => {
  ctx.body = { success: true, data: await adminListOrders() };
});

router.get('/admin/tasks', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.dailyTasks };
});

router.get('/admin/task-templates', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.taskTemplates };
});

router.post('/admin/task-templates', requireAdmin, async (ctx) => {
  const body = taskTemplateSchema.parse(ctx.request.body);
  await adminUpsertTaskTemplate(body);
  const db = await store.load();
  ctx.body = { success: true, data: db.taskTemplates };
});

router.put('/admin/task-templates/:id', requireAdmin, async (ctx) => {
  const body = taskTemplateSchema.partial().parse(ctx.request.body);
  await adminUpsertTaskTemplate({ ...body, id: ctx.params.id } as any);
  const db = await store.load();
  ctx.body = { success: true, data: db.taskTemplates };
});

router.delete('/admin/task-templates/:id', requireAdmin, async (ctx) => {
  await adminDeleteTaskTemplate(ctx.params.id);
  ctx.body = { success: true, data: true };
});

router.get('/admin/rescue-templates', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.rescueTemplates };
});

router.put('/admin/rescue-templates/:id', requireAdmin, async (ctx) => {
  const body = rescueTemplateSchema.partial().parse(ctx.request.body);
  const db = await store.load();
  const item = db.rescueTemplates.find((template) => template.id === ctx.params.id);
  if (!item) throw new AppError('救回来模板不存在', 404);
  Object.assign(item, body);
  await store.save();
  ctx.body = { success: true, data: item };
});

router.get('/admin/buddies', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.buddyRelations };
});

router.get('/admin/nudges', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.buddyNudges };
});

router.get('/admin/buddy-reports', requireAdmin, async (ctx) => {
  ctx.body = { success: true, data: await adminListBuddyReports() };
});

router.get('/admin/checkins', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.dailyTasks };
});

router.get('/admin/reminders', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.reminderEvents };
});

router.post('/admin/reminders/run-check', requireAdmin, async (ctx) => {
  const body = z.object({ date: z.string().optional() }).parse(ctx.request.body || {});
  const data = await runReminderCheck(body.date);
  ctx.body = { success: true, data };
});

router.get('/admin/config', requireAdmin, async (ctx) => {
  const db = await store.load();
  ctx.body = { success: true, data: db.config };
});

router.put('/admin/config', requireAdmin, async (ctx) => {
  const db = await store.load();
  db.config = { ...db.config, ...(ctx.request.body as any) };
  await store.save();
  ctx.body = { success: true, data: db.config };
});

router.get('/admin/state', requireAdmin, async (ctx) => {
  ctx.body = { success: true, data: await adminState() };
});
