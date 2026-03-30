"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Firebase = exports.isFirebaseInitialized = exports.categorizeFirebaseError = exports.validateFcmToken = exports.firebaseMessaging = exports.firebase = void 0;
const admin = __importStar(require("firebase-admin"));
const fs = __importStar(require("fs"));
const env_1 = require("./env");
/**
 * Firebase Admin SDK Configuration
 * Singleton Pattern: Single Firebase app instance
 */
class Firebase {
    static instance = null;
    static messaging = null;
    constructor() { }
    /**
     * Initialize Firebase Admin SDK
     * Supports two methods:
     * 1. JSON credentials file path (FIREBASE_CREDENTIALS_PATH)
     * 2. Individual environment variables (FIREBASE_PROJECT_ID, etc.)
     */
    static getInstance() {
        if (!Firebase.instance) {
            Firebase.initializeFirebase();
        }
        return Firebase.instance;
    }
    /**
     * Get Firebase Messaging instance
     */
    static getMessaging() {
        if (!Firebase.messaging) {
            Firebase.messaging = admin.messaging(Firebase.getInstance());
            console.log('✅ Firebase Messaging initialized');
        }
        return Firebase.messaging;
    }
    /**
     * Initialize Firebase with credentials
     */
    static initializeFirebase() {
        try {
            const credentialsPath = process.env.FIREBASE_CREDENTIALS_PATH;
            let serviceAccount;
            if (credentialsPath && fs.existsSync(credentialsPath)) {
                // Method 1: Load from JSON file
                console.log(`📁 Loading Firebase credentials from: ${credentialsPath}`);
                serviceAccount = JSON.parse(fs.readFileSync(credentialsPath, 'utf-8'));
            }
            else if (process.env.FIREBASE_PROJECT_ID &&
                process.env.FIREBASE_PRIVATE_KEY &&
                process.env.FIREBASE_CLIENT_EMAIL) {
                // Method 2: Use environment variables
                console.log('🔐 Loading Firebase credentials from environment variables');
                serviceAccount = {
                    type: 'service_account',
                    project_id: process.env.FIREBASE_PROJECT_ID,
                    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || '',
                    private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    client_email: process.env.FIREBASE_CLIENT_EMAIL,
                    client_id: process.env.FIREBASE_CLIENT_ID || '',
                    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
                    token_uri: 'https://oauth2.googleapis.com/token',
                    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
                };
            }
            else {
                // Development mode: Use emulator or stub
                if (env_1.env.isDevelopment) {
                    console.log('⚠️  Firebase credentials not found. Using emulator mode.');
                    // In development with emulator
                    if (process.env.FIREBASE_EMULATOR_HOST) {
                        console.log(`🔗 Connecting to Firebase Emulator at ${process.env.FIREBASE_EMULATOR_HOST}`);
                    }
                    // Create a stub service account for development
                    serviceAccount = {
                        type: 'service_account',
                        project_id: 'howchat-dev',
                        private_key_id: '',
                        private_key: '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDU8YncKz3bnHcJ\nqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJ\nqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJ\nqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJqz3bnHcJ\n-----END PRIVATE KEY-----\n',
                        client_email: 'firebase-adminsdk-stub@howchat-dev.iam.gserviceaccount.com',
                        client_id: '',
                        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
                        token_uri: 'https://oauth2.googleapis.com/token',
                        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
                    };
                }
                else {
                    throw new Error('Firebase credentials not configured. Set FIREBASE_CREDENTIALS_PATH or environment variables.');
                }
            }
            // Initialize Firebase Admin
            Firebase.instance = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: serviceAccount.project_id,
            });
            console.log('✅ Firebase Admin initialized successfully');
        }
        catch (error) {
            if (error instanceof Error) {
                console.error('❌ Firebase initialization error:', error.message);
                if (env_1.env.isProduction) {
                    throw error; // Fail hard in production
                }
                else {
                    console.warn('⚠️  Firebase disabled - continuing in development mode');
                }
            }
            else {
                throw error;
            }
        }
    }
    /**
     * Check if Firebase is properly initialized
     */
    static isInitialized() {
        return Firebase.instance !== null;
    }
    /**
     * Validate FCM token format
     */
    static validateFcmToken(token) {
        // FCM tokens are typically base64url strings
        // Basic validation: at least 50 characters, only alphanumeric + - _
        const fcmTokenRegex = /^[a-zA-Z0-9_-]{50,}$/;
        return fcmTokenRegex.test(token);
    }
    /**
     * Categorize Firebase error and determine if retryable
     */
    static categorizeError(error) {
        const errorCode = error?.code || 'UNKNOWN_ERROR';
        const errorMessage = error?.message || 'Unknown Firebase error';
        let shouldRetry = true;
        let isInvalidToken = false;
        if (errorCode.includes('InvalidArgument') ||
            errorCode.includes('mismatched_credential') ||
            errorCode.includes('INVALID_ARGUMENT')) {
            // Invalid token or credential - don't retry
            shouldRetry = false;
            isInvalidToken = true;
        }
        else if (errorCode.includes('Unavailable') ||
            errorCode.includes('UNAVAILABLE') ||
            errorCode.includes('DEADLINE_EXCEEDED')) {
            // Temporary service error - retry
            shouldRetry = true;
        }
        else if (errorCode.includes('Internal') ||
            errorCode.includes('INTERNAL') ||
            error?.code === 'messaging/internal-error') {
            // Internal error - retry
            shouldRetry = true;
        }
        else if (errorCode.includes('NotFound') ||
            errorCode.includes('NOT_FOUND')) {
            // Resource not found - don't retry
            shouldRetry = false;
        }
        else if (errorCode.includes('PermissionDenied') ||
            errorCode.includes('PERMISSION_DENIED')) {
            // Permission issue - don't retry
            shouldRetry = false;
        }
        else if (error?.code === 'messaging/third-party-auth-error') {
            // Authentication issue - don't retry
            shouldRetry = false;
        }
        return {
            code: errorCode,
            message: errorMessage,
            shouldRetry,
            isInvalidToken,
        };
    }
}
exports.Firebase = Firebase;
// Export singleton instance and functions
exports.firebase = Firebase.getInstance();
exports.firebaseMessaging = Firebase.getMessaging;
exports.validateFcmToken = Firebase.validateFcmToken.bind(Firebase);
exports.categorizeFirebaseError = Firebase.categorizeError.bind(Firebase);
exports.isFirebaseInitialized = Firebase.isInitialized.bind(Firebase);
//# sourceMappingURL=firebase.js.map