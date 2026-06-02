export type MouthStatus = 'pending' | 'steady' | 'rescued';
export type LegStatus = 'pending' | 'moved' | 'rescued';
export type RescueTrigger =
  | 'ate_too_much'
  | 'milk_tea'
  | 'late_night'
  | 'hotpot_bbq_fried'
  | 'no_movement'
  | 'other';

export interface UserProfile {
  nickname: string;
  ageRange?: string;
  gender?: string;
  height: number;
  weight: number;
  waist?: number;
  activityLevel?: string;
  eatingRiskScene?: string;
  dailyMovementMinutes?: number;
  goal?: string;
  reminderTime: string;
  buddyReminderEnabled: boolean;
  mealReminderEnabled: boolean;
}

export interface User {
  id: string;
  openId?: string;
  nickname: string;
  profileCompleted: boolean;
  profile?: UserProfile;
  buddyId?: string;
  membership?: UserMembership;
  blockedBuddyIds: string[];
  buddyReports: BuddyReport[];
  dataDeletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserMembership {
  planId: string;
  planName: string;
  startedAt: string;
  expiresAt: string;
}

export interface TaskTemplate {
  id: string;
  type: 'mouth' | 'leg';
  title: string;
  content: string;
  scene?: string;
  intensity?: 'easy' | 'normal';
  enabled: boolean;
  sort: number;
}

export interface DailyTask {
  id: string;
  userId: string;
  date: string;
  mouthTask: string;
  legTask: string;
  mouthTemplateId?: string;
  legTemplateId?: string;
  mouthStatus: MouthStatus;
  legStatus: LegStatus;
  mouthSwapCount: number;
  legDowngraded: boolean;
  rescueUsed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RescueTemplate {
  id: string;
  triggerType: RescueTrigger;
  label: string;
  nextMealAdvice: string;
  movementAdvice: string;
  reassuranceText: string;
  enabled: boolean;
}

export interface RescuePlan {
  id: string;
  userId: string;
  dailyTaskId: string;
  date: string;
  triggerType: RescueTrigger;
  nextMealAdvice: string;
  movementAdvice: string;
  reassuranceText: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface BuddyRelation {
  id: string;
  userId: string;
  buddyUserId: string;
  status: 'pending' | 'active' | 'blocked' | 'ended';
  visibleFields: string[];
  reminderEnabled: boolean;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface BuddyNudge {
  id: string;
  relationId: string;
  fromUserId: string;
  toUserId: string;
  date: string;
  cardType: string;
  sentAt: string;
  clickedAt?: string;
}

export interface BuddyReport {
  id: string;
  buddyUserId: string;
  reason: string;
  createdAt: string;
}

export interface ReminderEvent {
  id: string;
  userId: string;
  type: 'meal' | 'move' | 'checkin' | 'buddy';
  status: 'queued' | 'sent' | 'skipped';
  message: string;
  date: string;
  createdAt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  priceCents: number;
  description: string;
  durationDays: number;
  enabled: boolean;
}

export interface Order {
  id: string;
  orderNo: string;
  userId: string;
  planId: string;
  planName: string;
  amountCents: number;
  status: 'pending' | 'paid' | 'closed';
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppConfig {
  defaultReminderTime: string;
  buddyDelayMinutes: number;
  maxMouthSwaps: number;
  supportCards: string[];
  membershipPlans: MembershipPlan[];
  privacyVersion: string;
  termsVersion: string;
}

export interface DatabaseState {
  users: User[];
  taskTemplates: TaskTemplate[];
  dailyTasks: DailyTask[];
  rescueTemplates: RescueTemplate[];
  rescuePlans: RescuePlan[];
  buddyRelations: BuddyRelation[];
  buddyNudges: BuddyNudge[];
  buddyReports: Array<BuddyReport & { userId: string; relationId?: string }>;
  reminderEvents: ReminderEvent[];
  orders: Order[];
  config: AppConfig;
}
