import { z } from 'zod';

export const profileSchema = z.object({
  nickname: z.string().trim().min(1).max(24),
  ageRange: z.string().optional(),
  gender: z.string().optional(),
  height: z.number().min(80).max(240),
  weight: z.number().min(25).max(300),
  waist: z.number().min(40).max(200).optional(),
  activityLevel: z.string().optional(),
  eatingRiskScene: z.string().optional(),
  dailyMovementMinutes: z.number().min(3).max(60).optional(),
  goal: z.string().optional(),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/).default('21:30'),
  buddyReminderEnabled: z.boolean().default(true),
  mealReminderEnabled: z.boolean().default(true),
});

export const rescueTriggerSchema = z.enum([
  'ate_too_much',
  'milk_tea',
  'late_night',
  'hotpot_bbq_fried',
  'no_movement',
  'other',
]);

export const taskTemplateSchema = z.object({
  type: z.enum(['mouth', 'leg']),
  title: z.string().trim().min(1).max(40),
  content: z.string().trim().min(1).max(120),
  scene: z.string().optional(),
  intensity: z.enum(['easy', 'normal']).optional(),
  enabled: z.boolean().default(true),
  sort: z.number().int().default(100),
});

export const rescueTemplateSchema = z.object({
  triggerType: rescueTriggerSchema,
  label: z.string().trim().min(1).max(40),
  nextMealAdvice: z.string().trim().min(1).max(160),
  movementAdvice: z.string().trim().min(1).max(160),
  reassuranceText: z.string().trim().min(1).max(160),
  enabled: z.boolean().default(true),
});
