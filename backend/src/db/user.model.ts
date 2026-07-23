import { v4 as uuidv4 } from 'uuid';
import { db } from './database';

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  password: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export const findUserByEmail = (email: string): User | undefined => {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
};

export const findUserById = (id: string): User | undefined => {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
};

export interface CreateUserInput {
  email: string;
  password: string;
  role?: Role;
}

export const createUser = (input: CreateUserInput): User => {
  const id = uuidv4();
  const now = new Date().toISOString();
  const role = input.role ?? 'USER';

  db.prepare(
    `INSERT INTO users (id, email, password, role, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, input.email, input.password, role, now, now);

  return findUserById(id) as User;
};
