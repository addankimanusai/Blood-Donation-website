import { query } from '../config/database.js';

const demoPasswordHash = '$2a$12$QCoCrtIcqxV6KnkoHLWS3u8Q7XgkvG17V8oCmKDH1tnSgW1aPrE5S';

const sampleDonors = [
  { name: 'Demo Ananya Rao', age: 27, phone: '+91 98765 43210', gender: 'female', bloodGroup: 'O+', state: 'Tamil Nadu', city: 'Chennai', email: 'demo.donor@bloodbond.test' },
  { name: 'Demo Arjun Mehta', age: 31, phone: '+91 98765 43211', gender: 'male', bloodGroup: 'A+', state: 'Karnataka', city: 'Bengaluru', email: 'arjun.donor@bloodbond.test' },
  { name: 'Demo Sana Khan', age: 29, phone: '+91 98765 43212', gender: 'non_binary', bloodGroup: 'B-', state: 'Telangana', city: 'Hyderabad', email: 'sana.donor@bloodbond.test' }
];

async function ensureDonor(donor) {
  const existing = await query('SELECT id FROM donors WHERE email = :email LIMIT 1', { email: donor.email });
  if (existing.length) return existing[0].id;

  const result = await query(
    `INSERT INTO donors (name, age, phone, gender, blood_group, state, city, email, is_active)
     VALUES (:name, :age, :phone, :gender, :bloodGroup, :state, :city, :email, TRUE)`,
    donor
  );
  return result.insertId;
}

export async function seedDemoData() {
  const donorIds = [];
  for (const donor of sampleDonors) donorIds.push(await ensureDonor(donor));

  const primaryDonor = sampleDonors[0];
  const primaryId = donorIds[0];
  const existingUser = await query('SELECT id, donor_id FROM users WHERE email = :email LIMIT 1', { email: primaryDonor.email });
  if (!existingUser.length) {
    await query(
      `INSERT INTO users (donor_id, email, password_hash, role, is_active)
       VALUES (:donorId, :email, :passwordHash, 'donor', TRUE)`,
      { donorId: primaryId, email: primaryDonor.email, passwordHash: demoPasswordHash }
    );
  } else if (existingUser[0].donor_id !== primaryId) {
    await query('UPDATE users SET donor_id = :donorId WHERE id = :id', { donorId: primaryId, id: existingUser[0].id });
  }
}
