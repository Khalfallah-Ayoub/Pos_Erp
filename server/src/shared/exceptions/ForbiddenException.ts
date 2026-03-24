import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';

/**
 * Forbidden Exception
 * Thrown when user doesn't have permission
 */
export class ForbiddenException extends AppException {
  constructor(message: string = 'ليس لديك صلاحية للوصول لهذا المورد') {
    super(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
  }
}
