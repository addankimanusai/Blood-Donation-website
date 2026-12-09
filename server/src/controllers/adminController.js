import { query } from '../config/database.js';

export async function metrics(_req, res) {
  const [donors] = await query('SELECT COUNT(*) AS count FROM donors WHERE is_active = TRUE');
  const [appointments] = await query("SELECT COUNT(*) AS count FROM appointments WHERE status IN ('pending', 'confirmed')");
  const [lowStock] = await query('SELECT COUNT(*) AS count FROM blood_inventory WHERE units_available < 10');
  res.json({ success: true, data: { activeDonors: donors.count, upcomingAppointments: appointments.count, lowStockGroups: lowStock.count } });
}
