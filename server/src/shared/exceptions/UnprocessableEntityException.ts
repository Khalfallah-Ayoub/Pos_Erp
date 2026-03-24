import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';
import { IValidationError } from '../interfaces';

/**
 * Unprocessable Entity Exception
 * Thrown when a business logic validation fails (422 Unprocessable Entity)
 * Used for semantic/business rule violations (e.g., price validation)
 */
export class UnprocessableEntityException extends AppException {
  constructor(errors: IValidationError[] | string) {
    const message = typeof errors === 'string' ? errors : 'بيانات غير قابلة للمعالجة';
    const details = typeof errors === 'string' ? undefined : errors;

    super(message, HTTP_STATUS.UNPROCESSABLE_ENTITY, ERROR_CODES.VALIDATION_ERROR, details);
  }
}
