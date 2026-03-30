/**
 * Firebase Service Layer
 * Handles all Firebase Cloud Messaging operations
 */
export declare class FirebaseService {
    private messaging;
    private readonly MAX_BATCH_SIZE;
    constructor();
    /**
     * Send notification to a single device via FCM
     * @param fcmToken - Firebase Cloud Messaging token
     * @param title - Notification title
     * @param body - Notification body
     * @param data - Optional data payload
     * @returns Success status and message ID
     */
    sendNotification(fcmToken: string, title: string, body: string, data?: Record<string, string>): Promise<{
        success: boolean;
        messageId?: string;
        error?: string;
    }>;
    /**
     * Send notification to multiple devices (batch)
     * @param fcmTokens - Array of Firebase Cloud Messaging tokens
     * @param notification - Notification payload
     * @returns Multicast result with success and failure counts
     */
    sendMulticast(fcmTokens: string[], notification: {
        title: string;
        body: string;
        data?: Record<string, string>;
    }): Promise<{
        successCount: number;
        failureCount: number;
        errors: Array<{
            token: string;
            error: string;
        }>;
        messageIds: string[];
    }>;
    /**
     * Subscribe token to topic
     * Useful for broadcast notifications
     */
    subscribeToTopic(tokens: string[], topic: string): Promise<void>;
    /**
     * Unsubscribe token from topic
     */
    unsubscribeFromTopic(tokens: string[], topic: string): Promise<void>;
    /**
     * Send to topic
     * Useful for broadcast notifications to all users
     */
    sendToTopic(topic: string, payload: {
        title: string;
        body: string;
        data?: Record<string, string>;
    }): Promise<string>;
    /**
     * Get Firebase error categorization
     * Returns whether to retry based on error type
     */
    shouldRetry(error: any): boolean;
    /**
     * Check if error indicates invalid token
     */
    isInvalidToken(error: any): boolean;
    /**
     * Validate and clean tokens
     * Removes invalid tokens from array
     */
    filterValidTokens(tokens: string[]): string[];
    /**
     * Helper: Split array into chunks
     */
    private chunkArray;
}
export declare const firebaseService: FirebaseService;
//# sourceMappingURL=FirebaseService.d.ts.map