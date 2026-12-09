import { query } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

export async function getInventory(_req, res) {
  const rows = await query('SELECT id, blood_type AS bloodType, units_available AS unitsAvailable, last_updated AS lastUpdated FROM blood_inventory ORDER BY blood_type');
  res.json({ success: true, data: rows });
}

export async function updateInventory(req, res) {
  const { bloodType, unitsAvailable } = req.body;
  const result = await query('UPDATE blood_inventory SET units_available = :unitsAvailable WHERE blood_type = :bloodType', { bloodType, unitsAvailable });
  if (!result.affectedRows) throw new AppError('Blood group not found.', 404);
  res.json({ success: true, message: 'Inventory updated.' });
}
