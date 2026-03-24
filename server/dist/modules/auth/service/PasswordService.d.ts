import { IPasswordService } from '../interfaces';
/**
 * Password Service
 * Single Responsibility: Handles all password operations
 */
export declare class PasswordService implements IPasswordService {
    private readonly saltRounds;
    constructor();
    hash(password: string): Promise<string>;
    compare(password: string, hash: string): Promise<boolean>;
    validate(password: string): {
        isValid: boolean;
        errors: string[];
    };
}
//# sourceMappingURL=PasswordService.d.ts.map