import { IAuthService, IUserRepository, ITokenService, IPasswordService, ILoginResult, ITokenPair, IAuthPayload } from '../interfaces';
/**
 * Auth Service
 * Single Responsibility: Handles authentication operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
export declare class AuthService implements IAuthService {
    private readonly userRepository;
    private readonly tokenService;
    private readonly passwordService;
    constructor(userRepository: IUserRepository, tokenService: ITokenService, passwordService: IPasswordService);
    login(username: string, password: string): Promise<ILoginResult>;
    logout(userId: string): Promise<void>;
    refreshTokens(refreshToken: string): Promise<ITokenPair>;
    validateAccessToken(token: string): Promise<IAuthPayload>;
    changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void>;
    private toSafeUser;
}
//# sourceMappingURL=AuthService.d.ts.map