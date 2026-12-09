import { Router } from 'express';
import { getInventory, updateInventory } from '../controllers/inventoryController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { inventorySchema } from '../validators/schemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const inventoryRouter = Router();
inventoryRouter.get('/', asyncHandler(getInventory));
inventoryRouter.put('/', requireAuth, requireRole('admin'), validate(inventorySchema), asyncHandler(updateInventory));
