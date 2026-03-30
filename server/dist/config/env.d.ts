/**
 * Environment Configuration
 * Single Responsibility: Only handles environment variables
 */
export declare const env: {
    readonly nodeEnv: string;
    readonly port: number;
    readonly isProduction: boolean;
    readonly isDevelopment: boolean;
    readonly databaseUrl: string;
    readonly jwt: {
        readonly accessSecret: string;
        readonly refreshSecret: string;
        readonly accessExpiresIn: string;
        readonly refreshExpiresIn: string;
    };
    readonly bcryptSaltRounds: number;
    readonly rateLimit: {
        readonly windowMs: number;
        readonly maxRequests: number;
    };
    readonly corsOrigin: string[];
    readonly logLevel: string;
};
/**
 * Validate required environment variables
 */
export declare function validateEnv(): void;
//# sourceMappingURL=env.d.ts.map