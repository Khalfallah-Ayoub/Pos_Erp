import { ITokenService, IAuthPayload, ITokenPair } from '../interfaces';
/**
 * Token Service
 * Single Responsibility: Handles JWT token operations
 */
export declare class TokenService implements ITokenService {
    private readonly accessSecret;
    private readonly refreshSecret;
    private readonly accessExpiresIn;
    private readonly refreshExpiresIn;
    constructor();
    generateAccessToken(payload: IAuthPayload): string;
    generateRefreshToken(payload: IAuthPayload): string;
    generateTokenPair(payload: IAuthPayload): ITokenPair;
    verifyAccessToken(token: string): IAuthPayload;
    verifyRefreshToken(token: string): IAuthPayload;
}
//# sourceMappingURL=TokenService.d.ts.map