import { AppException } from './AppException';
import { IValidationError } from '../interfaces';
/**
 * Validation Exception
 * Thrown when input validation fails
 */
export declare class ValidationException extends AppException {
    constructor(errors: IValidationError[] | string);
}
//# sourceMappingURL=ValidationException.d.ts.map