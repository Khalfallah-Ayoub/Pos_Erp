import { AppException } from './AppException';
import { IValidationError } from '../interfaces';
/**
 * Unprocessable Entity Exception
 * Thrown when a business logic validation fails (422 Unprocessable Entity)
 * Used for semantic/business rule violations (e.g., price validation)
 */
export declare class UnprocessableEntityException extends AppException {
    constructor(errors: IValidationError[] | string);
}
//# sourceMappingURL=UnprocessableEntityException.d.ts.map