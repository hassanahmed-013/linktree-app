import { z } from 'zod';

const USERNAME_REGEX = /^[a-z0-9_-]+$/;

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(USERNAME_REGEX, 'Username may only contain letters, numbers, and hyphens');

export const uuidSchema = z.string().uuid('Invalid ID format');

export const fingerprintSchema = z
  .string()
  .max(256, 'Fingerprint too long')
  .optional()
  .default('');

export const visitorIdSchema = z
  .string()
  .max(64, 'Visitor id too long')
  .optional()
  .default('');

export const trackViewSchema = z.object({
  username: usernameSchema,
  fingerprint: fingerprintSchema,
  visitorId: visitorIdSchema,
});

export const trackClickSchema = z.object({
  linkId: uuidSchema,
  fingerprint: fingerprintSchema,
  referrer: z.string().max(2048).optional().default(''),
});

export const applyTemplateSchema = z.object({
  theme: z
    .string()
    .trim()
    .min(1, 'theme is required')
    .max(120, 'theme name too long')
    .regex(/^[\w\-{}./]+$/, 'Invalid theme identifier'),
});

export const registerSchema = z
  .object({
    email: z.string().trim().email('Invalid email address').max(254),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
    confirmPassword: z.string().min(6).max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

export const checkUsernameQuerySchema = z.object({
  username: usernameSchema,
});

export const reportProfileSchema = z.object({
  reported_username: usernameSchema,
  reason: z.enum(['Spam', 'Harassment', 'Inappropriate Content', 'Impersonation', 'Other']),
  details: z.string().trim().max(2000).optional().default(''),
});

export const subscriptionStatusSchema = z.enum([
  'trialing',
  'active',
  'past_due',
  'canceled',
  'expired',
]);

export const analyticsEventTypeSchema = z.enum(['view', 'click']);
