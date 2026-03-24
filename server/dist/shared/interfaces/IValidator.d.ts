/**
 * Validator Interface
 * Single Responsibility: Only handles validation
 */
export interface IValidationError {
    field: string;
    message: string;
}
export interface IValidationResult {
    isValid: boolean;
    errors: IValidationError[];
}
export interface IValidator<T> {
    validate(data: T): IValidationResult;
}
//# sourceMappingURL=IValidator.d.ts.map