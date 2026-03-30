import * as admin from 'firebase-admin';
/**
 * Firebase Admin SDK Configuration
 * Singleton Pattern: Single Firebase app instance
 */
declare class Firebase {
    private static instance;
    private static messaging;
    private constructor();
    /**
     * Initialize Firebase Admin SDK
     * Supports two methods:
     * 1. JSON credentials file path (FIREBASE_CREDENTIALS_PATH)
     * 2. Individual environment variables (FIREBASE_PROJECT_ID, etc.)
     */
    static getInstance(): admin.app.App;
    /**
     * Get Firebase Messaging instance
     */
    static getMessaging(): admin.messaging.Messaging;
    /**
     * Initialize Firebase with credentials
     */
    private static initializeFirebase;
    /**
     * Check if Firebase is properly initialized
     */
    static isInitialized(): boolean;
    /**
     * Validate FCM token format
     */
    static validateFcmToken(token: string): boolean;
    /**
     * Categorize Firebase error and determine if retryable
     */
    static categorizeError(error: any): {
        code: string;
        message: string;
        shouldRetry: boolean;
        isInvalidToken: boolean;
    };
}
export declare const firebase: admin.app.App;
export declare const firebaseMessaging: typeof Firebase.getMessaging;
export declare const validateFcmToken: typeof Firebase.validateFcmToken;
export declare const categorizeFirebaseError: typeof Firebase.categorizeError;
export declare const isFirebaseInitialized: typeof Firebase.isInitialized;
export { Firebase };
//# sourceMappingURL=firebase.d.ts.map