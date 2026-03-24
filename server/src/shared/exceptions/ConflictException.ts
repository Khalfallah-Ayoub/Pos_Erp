import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';

/**
 * Conflict Exception
 * Thrown when there's a conflict (e.g., duplicate entry)
 */
export class ConflictException extends AppException {
  constructor(message: string = 'تعارض في البيانات') {
    super(message, HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT_ERROR);
  }
}
