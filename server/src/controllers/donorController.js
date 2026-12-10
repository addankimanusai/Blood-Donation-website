import { query } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

export async function searchDonors(req, res) {
  const { bloodGroup = '', state = '', city = '' } = req.validatedQuery;
  const clauses = ['is_active = TRUE'];
  const params = {};
  if (bloodGroup) { clauses.push('blood_group = :bloodGroup'); params.bloodGroup = bloodGroup; }
  if (state) { clauses.push('LOWER(state) = LOWER(:state)'); params.state = state; }
  if (city) { clauses.push('LOWER(city) = LOWER(:city)'); params.city = city; }
  const donors = await query(
    `SELECT id, name, age, blood_group AS bloodGroup, state, city, phone, last_donation_date AS lastDonationDate
     FROM donors WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC LIMIT 100`, params
  );
  res.json({ success: true, data: donors });
}

export async function saveMyDonorProfile(req, res) {
  const payload = req.body;
  let donorId = req.user.donor_id;
  if (donorId) {
    await query(
      `UPDATE donors SET name=:name, age=:age, phone=:phone, gender=:gender, blood_group=:bloodGroup,
       state=:state, city=:city, is_active=:isActive, email=:email WHERE id=:id`,
      { ...payload, isActive: payload.isActive ?? true, email: req.user.email, id: donorId }
    );
  } else {
    const result = await query(
      `INSERT INTO donors (name, age, phone, gender, blood_group, state, city, email, is_active)
       VALUES (:name,:age,:phone,:gender,:bloodGroup,:state,:city,:email,:isActive)`,
      { ...payload, isActive: payload.isActive ?? true, email: req.user.email }
    );
    donorId = result.insertId;
    await query('UPDATE users SET donor_id = :donorId WHERE id = :userId', { donorId, userId: req.user.id });
  }
  const donors = await query('SELECT id, name, age, phone, gender, blood_group AS bloodGroup, state, city, is_active AS isActive, last_donation_date AS lastDonationDate, next_eligible_date AS nextEligibleDate FROM donors WHERE id = :id', { id: donorId });
  res.json({ success: true, data: donors[0], message: 'Your donor profile has been saved.' });
}

export async function listDonors(req, res) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const size = Math.min(Math.max(Number(req.query.size || 20), 1), 100);
  const [count] = await query('SELECT COUNT(*) AS total FROM donors');
  const donors = await query(
    `SELECT id, name, age, phone, gender, blood_group AS bloodGroup, state, city, email, is_active AS isActive,
     last_donation_date AS lastDonationDate, next_eligible_date AS nextEligibleDate, created_at AS createdAt
     FROM donors ORDER BY created_at DESC LIMIT :size OFFSET :offset`, { size, offset: (page - 1) * size }
  );
  res.json({ success: true, data: { donors, pagination: { page, size, total: count.total } } });
}

export async function setDonorAvailability(req, res) {
  const active = req.body.isActive;
  const result = await query('UPDATE donors SET is_active = :active WHERE id = :id', { id: req.validatedParams.id, active });
  if (!result.affectedRows) throw new AppError('Donor not found.', 404);
  res.json({ success: true, message: 'Donor availability updated.' });
}
