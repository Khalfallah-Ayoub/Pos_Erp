import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';
import { env } from './env';

/**
 * Firebase Admin SDK Configuration
 * Singleton Pattern: Single Firebase app instance
 */
class Firebase {
  private static instance: admin.app.App | null = null;
  private static messaging: admin.messaging.Messaging | null = null;

  private constructor() {}

  /**
   * Initialize Firebase Admin SDK
   * Supports two methods:
   * 1. JSON credentials file path (FIREBASE_CREDENTIALS_PATH)
   * 2. Individual environment variables (FIREBASE_PROJECT_ID, etc.)
   */
  public static getInstance(): admin.app.App {
    if (!Firebase.instance) {
      Firebase.initializeFirebase();
    }
    return Firebase.instance as admin.app.App;
  }

  /**
   * Get Firebase Messaging instance
   */
  public static getMessaging(): admin.messaging.Messaging {
    if (!Firebase.messaging) {
      Firebase.messaging = admin.messaging(Firebase.getInstance());
      console.log('✅ Firebase Messaging initialized');
    }
    return Firebase.messaging;
  }

  /**
   * Initialize Firebase with credentials
   */
  private static initializeFirebase(): void {
    try {
      const credentialsPath = process.env.FIREBASE_CREDENTIALS_PATH;

      let serviceAccount: any;

      if (credentialsPath && fs.existsSync(credentialsPath)) {
        // Method 1: Load from JSON file
        console.log(`📁 Loading Firebase credentials from: ${credentialsPath}`);
        serviceAccount = JSON.parse(fs.readFileSync(credentialsPath, 'utf-8'));
      } else if (
        process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_PRIVATE_KEY &&
        process.env.FIREBASE_CLIENT_EMAIL
      ) {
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
      } else {
        // Development mode: Use emulator or stub
        if (env.isDevelopment) {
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
        } else {
          throw new Error(
            'Firebase credentials not configured. Set FIREBASE_CREDENTIALS_PATH or environment variables.',
          );
        }
      }

      // Initialize Firebase Admin
      Firebase.instance = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });

      console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
      if (error instanceof Error) {
        console.error('❌ Firebase initialization error:', error.message);
        if (env.isProduction) {
          throw error; // Fail hard in production
        } else {
          console.warn('⚠️  Firebase disabled - continuing in development mode');
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Check if Firebase is properly initialized
   */
  public static isInitialized(): boolean {
    return Firebase.instance !== null;
  }

  /**
   * Validate FCM token format
   */
  public static validateFcmToken(token: string): boolean {
    // FCM tokens are typically base64url strings
    // Basic validation: at least 50 characters, only alphanumeric + - _
    const fcmTokenRegex = /^[a-zA-Z0-9_-]{50,}$/;
    return fcmTokenRegex.test(token);
  }

  /**
   * Categorize Firebase error and determine if retryable
   */
  public static categorizeError(error: any): {
    code: string;
    message: string;
    shouldRetry: boolean;
    isInvalidToken: boolean;
  } {
    const errorCode = error?.code || 'UNKNOWN_ERROR';
    const errorMessage = error?.message || 'Unknown Firebase error';

    let shouldRetry = true;
    let isInvalidToken = false;

    if (
      errorCode.includes('InvalidArgument') ||
      errorCode.includes('mismatched_credential') ||
      errorCode.includes('INVALID_ARGUMENT')
    ) {
      // Invalid token or credential - don't retry
      shouldRetry = false;
      isInvalidToken = true;
    } else if (
      errorCode.includes('Unavailable') ||
      errorCode.includes('UNAVAILABLE') ||
      errorCode.includes('DEADLINE_EXCEEDED')
    ) {
      // Temporary service error - retry
      shouldRetry = true;
    } else if (
      errorCode.includes('Internal') ||
      errorCode.includes('INTERNAL') ||
      error?.code === 'messaging/internal-error'
    ) {
      // Internal error - retry
      shouldRetry = true;
    } else if (
      errorCode.includes('NotFound') ||
      errorCode.includes('NOT_FOUND')
    ) {
      // Resource not found - don't retry
      shouldRetry = false;
    } else if (
      errorCode.includes('PermissionDenied') ||
      errorCode.includes('PERMISSION_DENIED')
    ) {
      // Permission issue - don't retry
      shouldRetry = false;
    } else if (error?.code === 'messaging/third-party-auth-error') {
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

// Export singleton instance and functions
export const firebase = Firebase.getInstance();
export const firebaseMessaging = Firebase.getMessaging;
export const validateFcmToken = Firebase.validateFcmToken.bind(Firebase);
export const categorizeFirebaseError = Firebase.categorizeError.bind(Firebase);
export const isFirebaseInitialized = Firebase.isInitialized.bind(Firebase);

export { Firebase };
