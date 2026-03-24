import bcrypt from 'bcryptjs';
import { IPasswordService } from '../interfaces';
import { env } from '../../../config';

/**
 * Password Service
 * Single Responsibility: Handles all password operations
 */
export class PasswordService implements IPasswordService {
  private readonly saltRounds: number;

  constructor() {
    this.saltRounds = env.bcryptSaltRounds;
  }

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  validate(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('يجب أن تحتوي على حرف كبير واحد على الأقل');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('يجب أن تحتوي على حرف صغير واحد على الأقل');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('يجب أن تحتوي على رقم واحد على الأقل');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
