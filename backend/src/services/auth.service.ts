import bcrypt from 'bcryptjs';
import * as userModel from '../db/user.model';
import { signToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { RegisterInput, LoginInput } from '../utils/validators/auth.validator';

const SALT_ROUNDS = 10;

export const registerUser = async (input: RegisterInput) => {
  const existingUser = userModel.findUserByEmail(input.email);
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = userModel.createUser({
    email: input.email,
    password: hashedPassword,
    role: input.role ?? 'USER'
  });

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  return {
    token,
    user: { id: user.id, email: user.email, role: user.role }
  };
};

export const loginUser = async (input: LoginInput) => {
  const user = userModel.findUserByEmail(input.email);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  return {
    token,
    user: { id: user.id, email: user.email, role: user.role }
  };
};
