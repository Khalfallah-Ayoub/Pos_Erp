import { AppException } from './AppException';
import { HTTP_STATUS, ERROR_CODES } from '../../config/constants';

/**
 * Not Found Exception
 * Thrown when a resource is not found
 */
export class NotFoundException extends AppException {
  constructor(resource: string = 'المورد', id?: string) {
    const message = id ? `${resource} غير موجود: ${id}` : `${resource} غير موجود`;
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND_ERROR);
  }
}
