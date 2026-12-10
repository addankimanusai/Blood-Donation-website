import { Router } from 'express';
import { createAppointment, listAppointments, timeSlots, updateAppointmentStatus } from '../controllers/appointmentController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { appointmentSchema, appointmentStatusSchema, idParamsSchema, timeSlotsQuerySchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const appointmentRouter = Router();
appointmentRouter.get('/time-slots', validateQuery(timeSlotsQuerySchema), asyncHandler(timeSlots));
appointmentRouter.get('/', requireAuth, asyncHandler(listAppointments));
appointmentRouter.post('/', requireAuth, requireRole('donor', 'admin'), validate(appointmentSchema), asyncHandler(createAppointment));
appointmentRouter.patch('/:id/status', requireAuth, requireRole('admin'), validateParams(idParamsSchema), validate(appointmentStatusSchema), asyncHandler(updateAppointmentStatus));
