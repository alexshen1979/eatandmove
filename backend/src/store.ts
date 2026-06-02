import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { nanoid } from 'nanoid';
import { config } from './config.js';
import type { AppConfig, DatabaseState, RescueTemplate, TaskTemplate } from './types.js';

const dataFile = resolve(process.cwd(), config.dataFile);

const mouthTemplates: TaskTemplate[] = [
  {
    id: 'mouth_milk_tea_half',
    type: 'mouth',
    title: '奶茶降糖',
    content: '今天奶茶改小杯或半糖，少喝一杯也算赢。',
    scene: 'milk_tea',
    intensity: 'easy',
    enabled: true,
    sort: 10,
  },
  {
    id: 'mouth_takeout_fried',
    type: 'mouth',
    title: '外卖少一个炸物',
    content: '点外卖时少点一个炸物，换成蛋、肉或豆制品。',
    scene: 'takeout',
    intensity: 'easy',
    enabled: true,
    sort: 20,
  },
  {
    id: 'mouth_dinner_not_full',
    type: 'mouth',
    title: '晚饭不吃撑',
    content: '晚饭吃到不撑就停，留一点轻松感。',
    scene: 'dinner',
    intensity: 'normal',
    enabled: true,
    sort: 30,
  },
  {
    id: 'mouth_late_night_delay',
    type: 'mouth',
    title: '夜宵延后 15 分钟',
    content: '想吃夜宵时先延后 15 分钟，再决定要不要吃。',
    scene: 'late_night',
    intensity: 'easy',
    enabled: true,
    sort: 40,
  },
  {
    id: 'mouth_staple_protein',
    type: 'mouth',
    title: '主食少一点',
    content: '主食少一点，优先加蛋、肉、豆制品或蔬菜。',
    scene: 'meal',
    intensity: 'normal',
    enabled: true,
    sort: 50,
  },
];

const legTemplates: TaskTemplate[] = [
  {
    id: 'leg_walk_8',
    type: 'leg',
    title: '饭后走 8 分钟',
    content: '晚饭后走 8 分钟，不用快走，出门或屋里走都行。',
    intensity: 'normal',
    enabled: true,
    sort: 10,
  },
  {
    id: 'leg_300_steps',
    type: 'leg',
    title: '走 300 步',
    content: '站起来走 300 步，办公室、楼道、家里都可以。',
    intensity: 'easy',
    enabled: true,
    sort: 20,
  },
  {
    id: 'leg_home_6',
    type: 'leg',
    title: '6 分钟居家动作',
    content: '做 6 分钟低冲击动作，原地踏步或靠墙俯卧撑都算。',
    intensity: 'normal',
    enabled: true,
    sort: 30,
  },
  {
    id: 'leg_stairs_2',
    type: 'leg',
    title: '爬 2 层楼',
    content: '今天找个时间爬 2 层楼，慢一点也可以。',
    intensity: 'easy',
    enabled: true,
    sort: 40,
  },
  {
    id: 'leg_chair_squat',
    type: 'leg',
    title: '5 次椅子深蹲',
    content: '睡前做 5 次椅子深蹲，扶着椅子也没问题。',
    intensity: 'easy',
    enabled: true,
    sort: 50,
  },
];

const rescueTemplates: RescueTemplate[] = [
  {
    id: 'rescue_ate_too_much',
    triggerType: 'ate_too_much',
    label: '吃多了',
    nextMealAdvice: '下一餐清淡一点，优先蛋白质和蔬菜，主食少一点。',
    movementAdvice: '现在走 8 分钟，不需要猛练。',
    reassuranceText: '下一顿回来，比今天完美更重要。',
    enabled: true,
  },
  {
    id: 'rescue_milk_tea',
    triggerType: 'milk_tea',
    label: '喝奶茶了',
    nextMealAdvice: '下一餐别叠加甜饮，正常吃饭，少一点油炸就好。',
    movementAdvice: '站起来走 300 步，把身体从躺平里叫回来。',
    reassuranceText: '一杯奶茶不决定结果，连续回来才决定。',
    enabled: true,
  },
  {
    id: 'rescue_late_night',
    triggerType: 'late_night',
    label: '吃夜宵了',
    nextMealAdvice: '明早正常吃，不用空腹硬扛，午餐少油一点。',
    movementAdvice: '睡前慢走 5 分钟，别做剧烈动作影响睡眠。',
    reassuranceText: '明天体重波动多半是水和盐，不代表失败。',
    enabled: true,
  },
  {
    id: 'rescue_hotpot',
    triggerType: 'hotpot_bbq_fried',
    label: '火锅/烧烤/炸鸡',
    nextMealAdvice: '下一餐清爽一点，多喝水，主食减半但不要不吃。',
    movementAdvice: '饭后散步 8 分钟，先把节奏接回来。',
    reassuranceText: '别补偿式猛练，轻一点才容易继续。',
    enabled: true,
  },
  {
    id: 'rescue_no_movement',
    triggerType: 'no_movement',
    label: '今天没动',
    nextMealAdvice: '饮食不用惩罚自己，下一顿照常但别吃撑。',
    movementAdvice: '现在做 3 分钟补救：原地踏步、伸展或椅子深蹲。',
    reassuranceText: '今天动 3 分钟，也比直接放弃强。',
    enabled: true,
  },
  {
    id: 'rescue_other',
    triggerType: 'other',
    label: '其他',
    nextMealAdvice: '下一餐回到正常节奏，别跳过一整餐。',
    movementAdvice: '选一个最低动作：走 300 步或站 5 分钟。',
    reassuranceText: '回来就算赢，这不是考试。',
    enabled: true,
  },
];

const defaultConfig: AppConfig = {
  defaultReminderTime: '21:30',
  buddyDelayMinutes: 15,
  maxMouthSwaps: 3,
  supportCards: ['回来就行', '走 8 分钟算完成', '下一顿救回来', '今天别躺', '我也在，打个卡'],
  membershipPlans: [
    {
      id: 'plan_7day_8',
      name: '7 天搭子监督',
      priceCents: 800,
      description: '解锁绑定搭子、7 天监督和未打卡提醒搭子。',
      durationDays: 7,
      enabled: true,
    },
    {
      id: 'plan_month_12',
      name: '月度监督',
      priceCents: 1200,
      description: '包含搭子监督、救回来方案、7 天复盘和自定义提醒。',
      durationDays: 30,
      enabled: true,
    },
  ],
  privacyVersion: '2026-06-02',
  termsVersion: '2026-06-02',
};

export function createInitialState(): DatabaseState {
  return {
    users: [],
    taskTemplates: [...mouthTemplates, ...legTemplates],
    dailyTasks: [],
    rescueTemplates: [...rescueTemplates],
    rescuePlans: [],
    buddyRelations: [],
    buddyNudges: [],
    buddyReports: [],
    reminderEvents: [],
    orders: [],
    config: defaultConfig,
  };
}

class JsonStore {
  private state?: DatabaseState;

  async load() {
    if (this.state) return this.state;
    try {
      const raw = await readFile(dataFile, 'utf8');
      this.state = mergeState(JSON.parse(raw));
    } catch {
      this.state = createInitialState();
      await this.save();
    }
    return this.state;
  }

  async save() {
    if (!this.state) return;
    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, JSON.stringify(this.state, null, 2), 'utf8');
  }

  async resetForTest(nextState = createInitialState()) {
    this.state = nextState;
    await this.save();
  }
}

function mergeState(input: Partial<DatabaseState>): DatabaseState {
  const initial = createInitialState();
  return {
    users: input.users || [],
    taskTemplates: input.taskTemplates?.length ? input.taskTemplates : initial.taskTemplates,
    dailyTasks: input.dailyTasks || [],
    rescueTemplates: input.rescueTemplates?.length ? input.rescueTemplates : initial.rescueTemplates,
    rescuePlans: input.rescuePlans || [],
    buddyRelations: input.buddyRelations || [],
    buddyNudges: input.buddyNudges || [],
    buddyReports: input.buddyReports || [],
    reminderEvents: input.reminderEvents || [],
    orders: input.orders || [],
    config: { ...initial.config, ...(input.config || {}) },
  };
}

export function id(prefix: string) {
  return `${prefix}_${nanoid(12)}`;
}

export const store = new JsonStore();
