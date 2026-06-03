import { id, store } from './store.js';
import { addDays, nowIso, todayKey } from './time.js';
import type {
  BuddyNudge,
  BuddyRelation,
  DailyTask,
  DatabaseState,
  Order,
  RescuePlan,
  RescueTrigger,
  TaskTemplate,
  User,
  UserProfile,
} from './types.js';
import { AppError } from './errors.js';

const PUBLIC_USER_FIELDS = ['checkin_status', 'needs_nudge'];

export async function loginOrCreateUser(payload: { openId?: string; nickname?: string }) {
  const db = await store.load();
  const openId = payload.openId || `dev_${payload.nickname || 'user'}`;
  let user = db.users.find((item) => item.openId === openId);
  if (!user) {
    const now = nowIso();
    user = {
      id: id('user'),
      openId,
      nickname: payload.nickname || '吃完就躺用户',
      profileCompleted: false,
      buddyReports: [],
      blockedBuddyIds: [],
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    await store.save();
  }
  return user;
}

export async function getUser(userId: string) {
  const db = await store.load();
  const user = db.users.find((item) => item.id === userId);
  if (!user) throw new AppError('用户不存在', 404);
  return user;
}

export async function upsertProfile(userId: string, profile: UserProfile) {
  const db = await store.load();
  const user = findUser(db, userId);
  user.nickname = profile.nickname;
  user.profile = profile;
  user.profileCompleted = true;
  user.updatedAt = nowIso();
  const task = await ensureTodayTaskForUser(db, user);
  await store.save();
  return { user, task };
}

export async function updateReminderSettings(
  userId: string,
  payload: Partial<Pick<UserProfile, 'reminderTime' | 'buddyReminderEnabled' | 'mealReminderEnabled'>>,
) {
  const db = await store.load();
  const user = findUser(db, userId);
  if (!user.profile) throw new AppError('请先完成建档');
  user.profile = { ...user.profile, ...payload };
  user.updatedAt = nowIso();
  await store.save();
  return user;
}

export async function ensureTodayTask(userId: string, date = todayKey()) {
  const db = await store.load();
  const user = findUser(db, userId);
  const task = await ensureTodayTaskForUser(db, user, date);
  await store.save();
  return task;
}

export async function swapMouthTask(userId: string, date = todayKey()) {
  const db = await store.load();
  const user = findUser(db, userId);
  const task = await ensureTodayTaskForUser(db, user, date);
  if (task.mouthSwapCount >= db.config.maxMouthSwaps) {
    throw new AppError(`今天最多换 ${db.config.maxMouthSwaps} 次嘴任务`);
  }
  const templates = enabledTemplates(db, 'mouth');
  const currentIndex = Math.max(0, templates.findIndex((item) => item.id === task.mouthTemplateId));
  const next = templates[(currentIndex + task.mouthSwapCount + 1) % templates.length];
  task.mouthTemplateId = next.id;
  task.mouthTask = next.content;
  task.mouthSwapCount += 1;
  task.updatedAt = nowIso();
  await store.save();
  return task;
}

export async function downgradeLegTask(userId: string, date = todayKey()) {
  const db = await store.load();
  const user = findUser(db, userId);
  const task = await ensureTodayTaskForUser(db, user, date);
  const easy = enabledTemplates(db, 'leg').find((item) => item.intensity === 'easy');
  if (easy) {
    task.legTemplateId = easy.id;
    task.legTask = easy.content;
  } else {
    task.legTask = '今天太累就走 300 步，先从躺着切回来。';
  }
  task.legDowngraded = true;
  task.updatedAt = nowIso();
  await store.save();
  return task;
}

export async function checkIn(
  userId: string,
  payload: { mouthStatus?: 'steady' | 'rescued'; legStatus?: 'moved' | 'rescued'; date?: string },
) {
  const db = await store.load();
  const user = findUser(db, userId);
  const task = await ensureTodayTaskForUser(db, user, payload.date || todayKey());
  if (payload.mouthStatus) task.mouthStatus = payload.mouthStatus;
  if (payload.legStatus) task.legStatus = payload.legStatus;
  if (task.mouthStatus !== 'pending' && task.legStatus !== 'pending') {
    task.completedAt = nowIso();
  }
  task.updatedAt = nowIso();
  await store.save();
  return task;
}

export async function createRescuePlan(
  userId: string,
  payload: { triggerType: RescueTrigger; date?: string; mark?: 'mouth' | 'leg' | 'both' },
) {
  const db = await store.load();
  const user = findUser(db, userId);
  const date = payload.date || todayKey();
  const task = await ensureTodayTaskForUser(db, user, date);
  const template =
    db.rescueTemplates.find((item) => item.triggerType === payload.triggerType && item.enabled) ||
    db.rescueTemplates.find((item) => item.triggerType === 'other');
  if (!template) throw new AppError('暂时没有可用的救回来方案');
  const plan: RescuePlan = {
    id: id('rescue'),
    userId,
    dailyTaskId: task.id,
    date,
    triggerType: payload.triggerType,
    nextMealAdvice: template.nextMealAdvice,
    movementAdvice: template.movementAdvice,
    reassuranceText: template.reassuranceText,
    completed: false,
    createdAt: nowIso(),
  };
  db.rescuePlans.push(plan);
  task.rescueUsed = true;
  if (payload.mark === 'mouth' || payload.mark === 'both') task.mouthStatus = 'rescued';
  if (payload.mark === 'leg' || payload.mark === 'both') task.legStatus = 'rescued';
  task.updatedAt = nowIso();
  await store.save();
  return plan;
}

export async function completeRescuePlan(userId: string, planId: string) {
  const db = await store.load();
  const plan = db.rescuePlans.find((item) => item.id === planId && item.userId === userId);
  if (!plan) throw new AppError('救回来方案不存在', 404);
  plan.completed = true;
  plan.completedAt = nowIso();
  const task = db.dailyTasks.find((item) => item.id === plan.dailyTaskId);
  if (task && task.mouthStatus !== 'pending' && task.legStatus !== 'pending') {
    task.completedAt = task.completedAt || nowIso();
    task.updatedAt = nowIso();
  }
  await store.save();
  return plan;
}

export async function createBuddyInvite(userId: string) {
  const db = await store.load();
  const user = findUser(db, userId);
  if (!hasActiveMembership(user)) {
    throw new AppError('绑定搭子需要先开通 7 天监督权益', 402);
  }
  let relation = db.buddyRelations.find(
    (item) => item.userId === userId && ['pending', 'active'].includes(item.status),
  );
  if (!relation) {
    const now = nowIso();
    relation = {
      id: id('buddy'),
      userId,
      buddyUserId: '',
      status: 'pending',
      visibleFields: PUBLIC_USER_FIELDS,
      reminderEnabled: true,
      inviteCode: id('invite'),
      createdAt: now,
      updatedAt: now,
    };
    db.buddyRelations.push(relation);
  }
  await store.save();
  return relation;
}

export async function acceptBuddyInvite(inviteCode: string, buddyUserId: string) {
  const db = await store.load();
  const relation = db.buddyRelations.find((item) => item.inviteCode === inviteCode && item.status === 'pending');
  if (!relation) throw new AppError('邀请不存在或已失效', 404);
  if (relation.userId === buddyUserId) throw new AppError('不能绑定自己为搭子');
  const owner = findUser(db, relation.userId);
  findUser(db, buddyUserId);
  relation.buddyUserId = buddyUserId;
  relation.status = 'active';
  relation.updatedAt = nowIso();
  owner.buddyId = buddyUserId;
  owner.updatedAt = nowIso();
  await store.save();
  return relation;
}

export async function unbindBuddy(userId: string) {
  const db = await store.load();
  const user = findUser(db, userId);
  const relations = db.buddyRelations.filter(
    (item) => item.userId === userId && ['pending', 'active'].includes(item.status),
  );
  for (const relation of relations) {
    relation.status = 'ended';
    relation.reminderEnabled = false;
    relation.updatedAt = nowIso();
  }
  user.buddyId = undefined;
  user.updatedAt = nowIso();
  await store.save();
  return relations;
}

export async function reportBuddy(userId: string, reason: string) {
  const db = await store.load();
  const user = findUser(db, userId);
  const relation = db.buddyRelations.find(
    (item) => item.status === 'active' && (item.userId === userId || item.buddyUserId === userId),
  );
  if (!relation) throw new AppError('当前没有可举报的搭子关系', 404);
  const buddyUserId = relation.userId === userId ? relation.buddyUserId : relation.userId;
  const report = {
    id: id('report'),
    userId,
    relationId: relation.id,
    buddyUserId,
    reason,
    createdAt: nowIso(),
  };
  user.buddyReports = user.buddyReports || [];
  user.buddyReports.push({
    id: report.id,
    buddyUserId,
    reason,
    createdAt: report.createdAt,
  });
  user.blockedBuddyIds = Array.from(new Set([...(user.blockedBuddyIds || []), buddyUserId]));
  relation.status = 'blocked';
  relation.reminderEnabled = false;
  relation.updatedAt = nowIso();
  if (relation.userId === userId) user.buddyId = undefined;
  db.buddyReports.push(report);
  await store.save();
  return report;
}

export async function sendSupportCard(fromUserId: string, toUserId: string, cardType: string) {
  const db = await store.load();
  findUser(db, fromUserId);
  findUser(db, toUserId);
  if (!db.config.supportCards.includes(cardType)) {
    throw new AppError('只允许发送固定支持卡');
  }
  const relation = db.buddyRelations.find(
    (item) =>
      item.status === 'active' &&
      ((item.userId === toUserId && item.buddyUserId === fromUserId) ||
        (item.userId === fromUserId && item.buddyUserId === toUserId)),
  );
  if (!relation) throw new AppError('你们还不是搭子关系', 403);
  const nudge: BuddyNudge = {
    id: id('nudge'),
    relationId: relation.id,
    fromUserId,
    toUserId,
    date: todayKey(),
    cardType,
    sentAt: nowIso(),
  };
  db.buddyNudges.push(nudge);
  await store.save();
  return nudge;
}

export async function listMembershipPlans() {
  const db = await store.load();
  return db.config.membershipPlans.filter((item) => item.enabled);
}

export async function createOrder(userId: string, planId: string) {
  const db = await store.load();
  findUser(db, userId);
  const plan = db.config.membershipPlans.find((item) => item.id === planId && item.enabled);
  if (!plan) throw new AppError('会员方案不存在或已下架', 404);
  const now = nowIso();
  const order: Order = {
    id: id('order'),
    orderNo: `EM${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    userId,
    planId: plan.id,
    planName: plan.name,
    amountCents: plan.priceCents,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  db.orders.push(order);
  await store.save();
  return order;
}

export async function payOrder(userId: string, orderNo: string) {
  const db = await store.load();
  const user = findUser(db, userId);
  const order = db.orders.find((item) => item.orderNo === orderNo && item.userId === userId);
  if (!order) throw new AppError('订单不存在', 404);
  if (order.status === 'paid') return order;
  const plan = db.config.membershipPlans.find((item) => item.id === order.planId);
  if (!plan) throw new AppError('会员方案不存在', 404);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  order.status = 'paid';
  order.paidAt = now.toISOString();
  order.updatedAt = nowIso();
  user.membership = {
    planId: plan.id,
    planName: plan.name,
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };
  user.updatedAt = nowIso();
  await store.save();
  return order;
}

export async function listUserOrders(userId: string) {
  const db = await store.load();
  findUser(db, userId);
  return db.orders.filter((item) => item.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listBuddyInfo(userId: string) {
  const db = await store.load();
  const relation = db.buddyRelations.find(
    (item) => ['pending', 'active'].includes(item.status) && (item.userId === userId || item.buddyUserId === userId),
  );
  if (!relation) return { relation: null, supportCards: db.config.supportCards, nudges: [] };
  const nudges = db.buddyNudges.filter((item) => item.relationId === relation.id).slice(-20);
  const buddyUser = relation.buddyUserId ? db.users.find((item) => item.id === relation.buddyUserId) : undefined;
  const owner = db.users.find((item) => item.id === relation.userId);
  return {
    relation,
    owner: owner ? publicUser(owner) : null,
    buddy: buddyUser ? publicUser(buddyUser) : null,
    supportCards: db.config.supportCards,
    nudges,
  };
}

export async function review7Days(userId: string, endDate = todayKey()) {
  const db = await store.load();
  findUser(db, userId);
  const startDate = addDays(endDate, -6);
  const tasks = db.dailyTasks
    .filter((item) => item.userId === userId && item.date >= startDate && item.date <= endDate)
    .sort((a, b) => a.date.localeCompare(b.date));
  const mouthSteadyDays = tasks.filter((item) => item.mouthStatus === 'steady').length;
  const noLyingDays = tasks.filter((item) => item.legStatus === 'moved').length;
  const rescuedCount = tasks.filter((item) => item.rescueUsed || item.mouthStatus === 'rescued' || item.legStatus === 'rescued').length;
  const relationIds = db.buddyRelations
    .filter((item) => item.userId === userId || item.buddyUserId === userId)
    .map((item) => item.id);
  const buddyPulls = db.buddyNudges.filter((item) => relationIds.includes(item.relationId) && item.toUserId === userId).length;
  return {
    range: { startDate, endDate },
    mouthSteadyDays,
    noLyingDays,
    rescuedCount,
    buddyPulls,
    days: tasks,
    summary: buildReviewCopy(mouthSteadyDays, noLyingDays, rescuedCount),
    nextWeekAdvice: '下周先不加难度，把饭后 8 分钟稳住。',
  };
}

export async function runReminderCheck(date = todayKey(), reminderTime?: string) {
  const db = await store.load();
  const created = [];
  for (const user of db.users.filter((item) => item.profileCompleted && !item.dataDeletedAt)) {
    if (reminderTime && (user.profile?.reminderTime || db.config.defaultReminderTime) !== reminderTime) continue;
    const task = await ensureTodayTaskForUser(db, user, date);
    if (task.mouthStatus === 'pending' || task.legStatus === 'pending') {
      const userEvent = {
        id: id('reminder'),
        userId: user.id,
        type: 'checkin' as const,
        status: 'sent' as const,
        message: '今天嘴稳住了吗？没稳住也能救。',
        date,
        createdAt: nowIso(),
      };
      db.reminderEvents.push(userEvent);
      created.push(userEvent);
      const relation = db.buddyRelations.find(
        (item) => item.userId === user.id && item.status === 'active' && item.reminderEnabled,
      );
      if (relation && user.profile?.buddyReminderEnabled) {
        const buddyEvent = {
          id: id('reminder'),
          userId: relation.buddyUserId,
          type: 'buddy' as const,
          status: 'sent' as const,
          message: 'TA 还没打卡，要不要发张支持卡拉一把？',
          date,
          createdAt: nowIso(),
        };
        db.reminderEvents.push(buddyEvent);
        created.push(buddyEvent);
      }
    }
  }
  await store.save();
  return created;
}

export async function deleteUserData(userId: string) {
  const db = await store.load();
  const user = findUser(db, userId);
  user.profile = undefined;
  user.profileCompleted = false;
  user.buddyId = undefined;
  user.dataDeletedAt = nowIso();
  user.updatedAt = nowIso();
  db.dailyTasks = db.dailyTasks.filter((item) => item.userId !== userId);
  db.rescuePlans = db.rescuePlans.filter((item) => item.userId !== userId);
  db.buddyRelations = db.buddyRelations.filter((item) => item.userId !== userId && item.buddyUserId !== userId);
  db.buddyNudges = db.buddyNudges.filter((item) => item.fromUserId !== userId && item.toUserId !== userId);
  await store.save();
  return user;
}

export async function adminDashboard() {
  const db = await store.load();
  const today = todayKey();
  const todayTasks = db.dailyTasks.filter((item) => item.date === today);
  const completed = todayTasks.filter((item) => item.mouthStatus !== 'pending' && item.legStatus !== 'pending');
  return {
    users: db.users.length,
    profiledUsers: db.users.filter((item) => item.profileCompleted).length,
    todayTasks: todayTasks.length,
    todayCheckinRate: todayTasks.length ? Math.round((completed.length / todayTasks.length) * 100) : 0,
    rescuedToday: todayTasks.filter((item) => item.rescueUsed).length,
    activeBuddyRelations: db.buddyRelations.filter((item) => item.status === 'active').length,
    remindersSent: db.reminderEvents.filter((item) => item.date === today && item.status === 'sent').length,
    d7RetentionProxy: calculateD7Proxy(db),
  };
}

export async function adminListUsers() {
  const db = await store.load();
  return db.users.map((user) => {
    const tasks = db.dailyTasks.filter((item) => item.userId === user.id);
    return {
      ...user,
      taskCount: tasks.length,
      checkinCount: tasks.filter((item) => item.mouthStatus !== 'pending' && item.legStatus !== 'pending').length,
      rescueCount: tasks.filter((item) => item.rescueUsed).length,
    };
  });
}

export async function adminListOrders() {
  const db = await store.load();
  return db.orders
    .map((order) => ({
      ...order,
      user: publicUser(findUser(db, order.userId)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function adminState() {
  return store.load();
}

export async function adminListBuddyReports() {
  const db = await store.load();
  return db.buddyReports
    .map((report) => ({
      ...report,
      user: publicUser(findUser(db, report.userId)),
      buddy: publicUser(findUser(db, report.buddyUserId)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function adminUpsertTaskTemplate(template: Partial<TaskTemplate> & Pick<TaskTemplate, 'type' | 'title' | 'content'>) {
  const db = await store.load();
  const now = nowIso();
  if (template.id) {
    const existing = db.taskTemplates.find((item) => item.id === template.id);
    if (!existing) throw new AppError('任务模板不存在', 404);
    Object.assign(existing, template);
  } else {
    db.taskTemplates.push({
      id: id('task_tpl'),
      type: template.type,
      title: template.title,
      content: template.content,
      scene: template.scene,
      intensity: template.intensity || 'easy',
      enabled: template.enabled ?? true,
      sort: template.sort ?? 100,
    });
  }
  await store.save();
  return { updatedAt: now };
}

export async function adminDeleteTaskTemplate(templateId: string) {
  const db = await store.load();
  db.taskTemplates = db.taskTemplates.filter((item) => item.id !== templateId);
  await store.save();
}

function findUser(db: DatabaseState, userId: string) {
  const user = db.users.find((item) => item.id === userId);
  if (!user) throw new AppError('用户不存在', 404);
  user.blockedBuddyIds = user.blockedBuddyIds || [];
  user.buddyReports = user.buddyReports || [];
  return user;
}

async function ensureTodayTaskForUser(db: DatabaseState, user: User, date = todayKey()) {
  let task = db.dailyTasks.find((item) => item.userId === user.id && item.date === date);
  if (!task) {
    const mouth = pickTemplate(db, user, 'mouth', date);
    const leg = pickTemplate(db, user, 'leg', date);
    const now = nowIso();
    task = {
      id: id('daily'),
      userId: user.id,
      date,
      mouthTask: mouth.content,
      legTask: leg.content,
      mouthTemplateId: mouth.id,
      legTemplateId: leg.id,
      mouthStatus: 'pending',
      legStatus: 'pending',
      mouthSwapCount: 0,
      legDowngraded: false,
      rescueUsed: false,
      createdAt: now,
      updatedAt: now,
    };
    db.dailyTasks.push(task);
  }
  return task;
}

function pickTemplate(db: DatabaseState, user: User, type: 'mouth' | 'leg', date: string) {
  const templates = enabledTemplates(db, type);
  if (!templates.length) throw new AppError(`${type} 任务模板为空`);
  const scene = user.profile?.eatingRiskScene;
  const preferred =
    type === 'mouth' && scene
      ? templates.filter((item) => item.scene === scene || item.content.includes(scene))
      : templates;
  const pool = preferred.length ? preferred : templates;
  const seed = hash(`${user.id}_${date}_${type}`);
  return pool[seed % pool.length];
}

function enabledTemplates(db: DatabaseState, type: 'mouth' | 'leg') {
  return db.taskTemplates.filter((item) => item.type === type && item.enabled).sort((a, b) => a.sort - b.sort);
}

function hash(input: string) {
  let value = 0;
  for (let i = 0; i < input.length; i += 1) {
    value = (value * 31 + input.charCodeAt(i)) >>> 0;
  }
  return value;
}

function publicUser(user: User) {
  return {
    id: user.id,
    nickname: user.nickname,
    profileCompleted: user.profileCompleted,
  };
}

function hasActiveMembership(user: User) {
  if (!user.membership?.expiresAt) return false;
  return new Date(user.membership.expiresAt).getTime() > Date.now();
}

function buildReviewCopy(mouthSteadyDays: number, noLyingDays: number, rescuedCount: number) {
  if (noLyingDays > 0) return `这周你有 ${noLyingDays} 天吃完没躺，比从零开始强。`;
  if (rescuedCount > 0) return `你救回来 ${rescuedCount} 次，这比直接放弃重要。`;
  return '这周先把一次打卡做回来，回来就算赢。';
}

function calculateD7Proxy(db: DatabaseState) {
  const usersWithWeek = db.users.filter((user) => {
    const created = new Date(user.createdAt).getTime();
    return Date.now() - created >= 6 * 24 * 60 * 60 * 1000;
  });
  if (!usersWithWeek.length) return 0;
  const retained = usersWithWeek.filter((user) => {
    const taskDates = new Set(db.dailyTasks.filter((task) => task.userId === user.id).map((task) => task.date));
    return taskDates.size >= 2;
  });
  return Math.round((retained.length / usersWithWeek.length) * 100);
}
