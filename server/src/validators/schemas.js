import { z } from 'zod';

export const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
export const registerSchema = z.object({
  email: z.string().email('Enter a valid email address.').max(255).transform((value) => value.toLowerCase().trim()),
  password: z.string().min(8, 'Use at least 8 characters.').max(72),
  confirmPassword: z.string()
}).refine((value) => value.password === value.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });
export const loginSchema = z.object({ email: z.string().email().transform((value) => value.toLowerCase().trim()), password: z.string().min(1) });
export const donorSchema = z.object({
  name: z.string().min(2).max(255), age: z.coerce.number().int().min(18).max(65),
  phone: z.string().min(8).max(20), gender: z.enum(['female', 'male', 'non_binary', 'prefer_not_to_say']),
  bloodGroup: z.enum(bloodGroups), state: z.string().min(2).max(100), city: z.string().min(2).max(100),
  isActive: z.boolean().optional()
});
export const appointmentSchema = z.object({
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), appointmentTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  location: z.string().min(2).max(255), notes: z.string().max(1000).optional()
});
export const inventorySchema = z.object({ bloodType: z.enum(bloodGroups), unitsAvailable: z.coerce.number().int().min(0).max(100000) });
