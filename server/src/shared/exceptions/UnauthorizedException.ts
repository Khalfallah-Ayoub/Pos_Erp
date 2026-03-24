import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';

/**
 * Unauthorized Exception
 * Thrown when authentication fails
 */
export class UnauthorizedException extends AppException {
  constructor(message: string = 'غير مصرح - يرجى تسجيل الدخول') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
}
