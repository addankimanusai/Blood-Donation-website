import { db, query } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

const defaultSlots = ['09:00:00', '11:00:00', '13:00:00', '15:00:00'];

export async function timeSlots(req, res) {
  const { date } = req.validatedQuery;
  if (date < new Date().toISOString().slice(0, 10)) throw new AppError('Choose a valid future date.', 400);
  for (const time of defaultSlots) {
    await query('INSERT IGNORE INTO time_slots (slot_date, slot_time, max_donations, location) VALUES (:date, :time, 10, \'Main Blood Bank\')', { date, time });
  }
  const slots = await query(
    `SELECT id, slot_time AS time, location, max_donations AS capacity, current_bookings AS bookings,
     GREATEST(max_donations - current_bookings, 0) AS available
     FROM time_slots WHERE slot_date = :date AND is_available = TRUE ORDER BY slot_time`, { date }
  );
  res.json({ success: true, data: slots });
}

export async function createAppointment(req, res) {
  if (!req.user.donor_id) throw new AppError('Complete your donor profile before booking an appointment.', 400);
  const { appointmentDate, appointmentTime, location, notes } = req.body;
  if (appointmentDate < new Date().toISOString().slice(0, 10)) throw new AppError('Choose a valid future date.', 400);
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [slots] = await connection.execute(
      `SELECT id, max_donations, current_bookings FROM time_slots
       WHERE slot_date = ? AND slot_time = ? FOR UPDATE`, [appointmentDate, appointmentTime]
    );
    const slot = slots[0];
    if (!slot || slot.current_bookings >= slot.max_donations) throw new AppError('That time slot is no longer available.', 409);
    const [existing] = await connection.execute(
      `SELECT id FROM appointments WHERE donor_id = ? AND appointment_date = ? AND appointment_time = ?
       AND status IN ('pending', 'confirmed') LIMIT 1`, [req.user.donor_id, appointmentDate, appointmentTime]
    );
    if (existing.length) throw new AppError('You already have an active appointment at this time.', 409);
    const [created] = await connection.execute(
      `INSERT INTO appointments (donor_id, time_slot_id, appointment_date, appointment_time, location, status, notes)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`, [req.user.donor_id, slot.id, appointmentDate, appointmentTime, location, notes || null]
    );
    await connection.execute('UPDATE time_slots SET current_bookings = current_bookings + 1 WHERE id = ?', [slot.id]);
    await connection.commit();
    res.status(201).json({ success: true, data: { id: created.insertId }, message: 'Your appointment request is pending review.' });
  } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
}

export async function listAppointments(req, res) {
  const isAdmin = req.user.role === 'admin';
  const rows = await query(
    `SELECT a.id, a.appointment_date AS appointmentDate, TIME_FORMAT(a.appointment_time, '%H:%i') AS appointmentTime,
     a.location, a.status, a.notes, a.created_at AS createdAt, d.name AS donorName, d.blood_group AS bloodGroup, d.phone
     FROM appointments a JOIN donors d ON d.id = a.donor_id ${isAdmin ? '' : 'WHERE a.donor_id = :donorId'}
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`, isAdmin ? {} : { donorId: req.user.donor_id }
  );
  res.json({ success: true, data: rows });
}

export async function updateAppointmentStatus(req, res) {
  const result = await query('UPDATE appointments SET status = :status WHERE id = :id', { id: req.validatedParams.id, status: req.body.status });
  if (!result.affectedRows) throw new AppError('Appointment not found.', 404);
  res.json({ success: true, message: 'Appointment updated.' });
}
