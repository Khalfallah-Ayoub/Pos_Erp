import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';
import { IValidationError } from '../interfaces';

/**
 * Validation Exception
 * Thrown when input validation fails
 */
export class ValidationException extends AppException {
  constructor(errors: IValidationError[] | string) {
    const message = typeof errors === 'string' ? errors : 'بيانات غير صالحة';
    const details = typeof errors === 'string' ? undefined : errors;

    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR, details);
  }
}
