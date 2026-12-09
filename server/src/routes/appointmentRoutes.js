import { Router } from 'express';
import { createAppointment, listAppointments, timeSlots, updateAppointmentStatus } from '../controllers/appointmentController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { appointmentSchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const appointmentRouter = Router();
appointmentRouter.get('/time-slots', asyncHandler(timeSlots));
appointmentRouter.get('/', requireAuth, asyncHandler(listAppointments));
appointmentRouter.post('/', requireAuth, requireRole('donor', 'admin'), validate(appointmentSchema), asyncHandler(createAppointment));
appointmentRouter.patch('/:id/status', requireAuth, requireRole('admin'), asyncHandler(updateAppointmentStatus));
