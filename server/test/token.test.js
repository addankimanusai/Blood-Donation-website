import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.JWT_ISSUER = 'blood-bond-test';
process.env.JWT_AUDIENCE = 'blood-bond-test-web';

const { createToken } = await import('../src/utils/token.js');

test('session tokens use the expected issuer, audience, and algorithm', () => {
  const token = createToken({ id: 42, email: 'donor@example.com', role: 'donor' });
  const payload = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
    audience: 'blood-bond-test-web',
    issuer: 'blood-bond-test'
  });
  assert.equal(payload.sub, 42);
  assert.equal(payload.email, undefined);
  assert.equal(payload.role, undefined);
});
