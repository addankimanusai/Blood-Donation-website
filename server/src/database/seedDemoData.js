import { query } from '../config/database.js';

const demoPasswordHash = '$2a$12$QCoCrtIcqxV6KnkoHLWS3u8Q7XgkvG17V8oCmKDH1tnSgW1aPrE5S';

const sampleDonors = [
  // Clearly labelled demonstration records. They are idempotent, so a deploy
  // never duplicates a donor that is already in the database.
  { name: 'Demo Ananya Rao', age: 27, phone: '+91 98765 43210', gender: 'female', bloodGroup: 'O+', state: 'Tamil Nadu', city: 'Chennai', email: 'demo.donor@bloodbond.test' },
  { name: 'Demo Karthik Reddy', age: 30, phone: '+91 98765 43213', gender: 'male', bloodGroup: 'O+', state: 'Andhra Pradesh', city: 'Guntur', email: 'karthik.reddy@bloodbond.test' },
  { name: 'Demo Arjun Mehta', age: 31, phone: '+91 98765 43211', gender: 'male', bloodGroup: 'A+', state: 'Karnataka', city: 'Bengaluru', email: 'arjun.mehta@bloodbond.test' },
  { name: 'Demo Priya Sharma', age: 26, phone: '+91 98765 43214', gender: 'female', bloodGroup: 'A+', state: 'Telangana', city: 'Hyderabad', email: 'priya.sharma@bloodbond.test' },
  { name: 'Demo Neeraj Kumar', age: 29, phone: '+91 98765 43215', gender: 'male', bloodGroup: 'A-', state: 'Andhra Pradesh', city: 'Tirupati', email: 'neeraj.kumar@bloodbond.test' },
  { name: 'Demo Riya Nair', age: 28, phone: '+91 98765 43216', gender: 'female', bloodGroup: 'A-', state: 'Kerala', city: 'Kochi', email: 'riya.nair@bloodbond.test' },
  { name: 'Demo Vikram Singh', age: 33, phone: '+91 98765 43217', gender: 'male', bloodGroup: 'B+', state: 'Maharashtra', city: 'Pune', email: 'vikram.singh@bloodbond.test' },
  { name: 'Demo Farah Ali', age: 25, phone: '+91 98765 43218', gender: 'female', bloodGroup: 'B+', state: 'Telangana', city: 'Hyderabad', email: 'farah.ali@bloodbond.test' },
  { name: 'Demo Sana Khan', age: 29, phone: '+91 98765 43212', gender: 'non_binary', bloodGroup: 'B-', state: 'Telangana', city: 'Hyderabad', email: 'sana.khan@bloodbond.test' },
  { name: 'Demo Mohan Das', age: 34, phone: '+91 98765 43219', gender: 'male', bloodGroup: 'B-', state: 'West Bengal', city: 'Kolkata', email: 'mohan.das@bloodbond.test' },
  { name: 'Demo Sneha Iyer', age: 32, phone: '+91 98765 43220', gender: 'female', bloodGroup: 'AB+', state: 'Andhra Pradesh', city: 'Tirupati', email: 'sneha.iyer@bloodbond.test' },
  { name: 'Demo Rahul Verma', age: 27, phone: '+91 98765 43221', gender: 'male', bloodGroup: 'AB+', state: 'Delhi', city: 'New Delhi', email: 'rahul.verma@bloodbond.test' },
  { name: 'Demo Kavya Patel', age: 24, phone: '+91 98765 43222', gender: 'female', bloodGroup: 'AB-', state: 'Gujarat', city: 'Ahmedabad', email: 'kavya.patel@bloodbond.test' },
  { name: 'Demo Deepak Roy', age: 35, phone: '+91 98765 43223', gender: 'male', bloodGroup: 'AB-', state: 'Telangana', city: 'Hyderabad', email: 'deepak.roy@bloodbond.test' },
  { name: 'Demo Lakshmi Devi', age: 30, phone: '+91 98765 43224', gender: 'female', bloodGroup: 'O-', state: 'Andhra Pradesh', city: 'Guntur', email: 'lakshmi.devi@bloodbond.test' },
  { name: 'Demo Amit Joshi', age: 36, phone: '+91 98765 43225', gender: 'male', bloodGroup: 'O-', state: 'Rajasthan', city: 'Jaipur', email: 'amit.joshi@bloodbond.test' }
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
