import 'dotenv/config';
import { db } from '../db/database';

// Ensure required env vars exist even if .env is missing in CI
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret-key';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1h';

beforeEach(() => {
  // Clean slate before every test to keep tests independent/deterministic
  db.exec('DELETE FROM vehicles');
  db.exec('DELETE FROM users');
});

afterAll(() => {
  db.close();
});
