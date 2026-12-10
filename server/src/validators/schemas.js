import { z } from 'zod';

export const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
export const donationLocations = ['Main Blood Bank', 'City Hospital', 'Community Center'];

const passwordSchema = z.string()
  .min(10, 'Use at least 10 characters.')
  .max(72, 'Use no more than 72 characters.')
  .regex(/[a-z]/, 'Include a lowercase letter.')
  .regex(/[A-Z]/, 'Include an uppercase letter.')
  .regex(/\d/, 'Include a number.')
  .regex(/[^A-Za-z0-9]/, 'Include a symbol.');

const requiredText = (label, maximum) => z.string()
  .trim()
  .min(2, `${label} must have at least 2 characters.`)
  .max(maximum, `${label} is too long.`);

const optionalSearchText = z.string().trim().max(100).optional().default('');

export const registerSchema = z.object({
  email: z.string().email('Enter a valid email address.').max(255).transform((value) => value.toLowerCase().trim()),
  password: passwordSchema,
  confirmPassword: z.string()
}).strict().refine((value) => value.password === value.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.').max(255).transform((value) => value.toLowerCase().trim()),
  password: z.string().min(1).max(72)
}).strict();

export const donorSchema = z.object({
  name: requiredText('Name', 255),
  age: z.coerce.number().int().min(18).max(65),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{8,20}$/, 'Enter a valid phone number.'),
  gender: z.enum(['female', 'male', 'non_binary', 'prefer_not_to_say']),
  bloodGroup: z.enum(bloodGroups),
  state: requiredText('State', 100),
  city: requiredText('City', 100),
  isActive: z.boolean().optional()
}).strict();

export const donorSearchSchema = z.object({
  bloodGroup: z.enum(bloodGroups).optional().or(z.literal('')).default(''),
  state: optionalSearchText,
  city: optionalSearchText
}).strict();

export const appointmentSchema = z.object({
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  location: z.enum(donationLocations),
  notes: z.string().trim().max(1000).optional()
}).strict();

export const timeSlotsQuerySchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict();
export const inventorySchema = z.object({ bloodType: z.enum(bloodGroups), unitsAvailable: z.coerce.number().int().min(0).max(100000) }).strict();
export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() }).strict();
export const availabilitySchema = z.object({ isActive: z.boolean() }).strict();
export const appointmentStatusSchema = z.object({ status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'no_show']) }).strict();
