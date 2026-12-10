import { Router } from 'express';
import { listDonors, saveMyDonorProfile, searchDonors, setDonorAvailability } from '../controllers/donorController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { availabilitySchema, donorSchema, donorSearchSchema, idParamsSchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const donorRouter = Router();
donorRouter.get('/search', validateQuery(donorSearchSchema), asyncHandler(searchDonors));
donorRouter.get('/', requireAuth, requireRole('admin'), asyncHandler(listDonors));
donorRouter.put('/me', requireAuth, requireRole('donor', 'admin'), validate(donorSchema), asyncHandler(saveMyDonorProfile));
donorRouter.patch('/:id/availability', requireAuth, requireRole('admin'), validateParams(idParamsSchema), validate(availabilitySchema), asyncHandler(setDonorAvailability));
