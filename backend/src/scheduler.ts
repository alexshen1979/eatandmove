import { runReminderCheck } from './services.js';
import { store } from './store.js';
import { todayKey } from './time.js';

let timer: NodeJS.Timeout | undefined;
let lastRunKey = '';

export function startScheduler() {
  if (timer || process.env.NODE_ENV === 'test') return;
  timer = setInterval(tick, 60 * 1000);
  void tick();
}

export function stopScheduler() {
  if (!timer) return;
  clearInterval(timer);
  timer = undefined;
}

async function tick() {
  const db = await store.load();
  const now = new Date();
  const hh = `${now.getHours()}`.padStart(2, '0');
  const mm = `${now.getMinutes()}`.padStart(2, '0');
  const current = `${hh}:${mm}`;
  const date = todayKey(now);
  const key = `${date}_${current}`;
  const hasUsersAtCurrentTime = db.users.some(
    (user) => user.profileCompleted && !user.dataDeletedAt && (user.profile?.reminderTime || db.config.defaultReminderTime) === current,
  );
  if (!hasUsersAtCurrentTime || key === lastRunKey) return;
  lastRunKey = key;
  await runReminderCheck(date, current);
}
