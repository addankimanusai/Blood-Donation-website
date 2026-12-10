import test from 'node:test';
import assert from 'node:assert/strict';
import { appointmentSchema, donorSchema, registerSchema } from '../src/validators/schemas.js';

test('registration requires matching secure passwords', () => {
  const valid = { email: 'donor@example.com', password: 'SafePass123!', confirmPassword: 'SafePass123!' };
  assert.equal(registerSchema.safeParse(valid).success, true);
  assert.equal(registerSchema.safeParse({ ...valid, password: 'SafePass123', confirmPassword: 'SafePass123' }).success, false);
  assert.equal(registerSchema.safeParse({ ...valid, confirmPassword: 'different' }).success, false);
  assert.equal(registerSchema.safeParse({ ...valid, extra: 'not allowed' }).success, false);
});

test('donor profile rejects ineligible ages and invalid groups', () => {
  const valid = { name: 'Riya Sharma', age: 25, phone: '9876543210', gender: 'female', bloodGroup: 'O+', state: 'Telangana', city: 'Hyderabad' };
  assert.equal(donorSchema.safeParse(valid).success, true);
  assert.equal(donorSchema.safeParse({ ...valid, age: 17 }).success, false);
  assert.equal(donorSchema.safeParse({ ...valid, bloodGroup: 'X+' }).success, false);
});

test('appointment dates and times follow the expected format', () => {
  assert.equal(appointmentSchema.safeParse({ appointmentDate: '2026-12-15', appointmentTime: '09:00', location: 'Main Blood Bank' }).success, true);
  assert.equal(appointmentSchema.safeParse({ appointmentDate: '15/12/2026', appointmentTime: 'morning', location: '' }).success, false);
});
