import * as admin from 'firebase-admin';
import { firebase, categorizeFirebaseError, validateFcmToken } from '../../../config/firebase';
import { logger } from '../../../config/logger';

/**
 * Firebase Service Layer
 * Handles all Firebase Cloud Messaging operations
 */
export class FirebaseService {
  private messaging: admin.messaging.Messaging;
  private readonly MAX_BATCH_SIZE = 500; // FCM limit for multicast

  constructor() {
    this.messaging = firebase.messaging();
  }

  /**
   * Send notification to a single device via FCM
   * @param fcmToken - Firebase Cloud Messaging token
   * @param title - Notification title
   * @param body - Notification body
   * @param data - Optional data payload
   * @returns Success status and message ID
   */
  async sendNotification(
    fcmToken: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Validate token format
      if (!validateFcmToken(fcmToken)) {
        logger.warn(`Invalid FCM token format: ${fcmToken.substring(0, 20)}...`);
        return {
          success: false,
          error: 'Invalid FCM token format',
        };
      }

      // Build notification message
      const message: admin.messaging.Message = {
        notification: {
          title,
          body,
        },
        data: data || {},
        token: fcmToken,
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            clickAction: 'FLUTTER_NOTIFICATION_CLICK',
          },
        },
        apns: {
          headers: {
            'apns-priority': '10',
          },
        },
        webpush: {
          fcmOptions: {
            link: 'https://howchat.local',
          },
        },
      };

      // Send via Firebase Admin SDK
      const messageId = await this.messaging.send(message);

      logger.info(`Notification sent successfully: ${messageId}`);

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      const categorized = categorizeFirebaseError(error);

      logger.error(
        `Failed to send notification: ${categorized.code} - ${categorized.message}`,
      );

      return {
        success: false,
        error: categorized.message,
      };
    }
  }

  /**
   * Send notification to multiple devices (batch)
   * @param fcmTokens - Array of Firebase Cloud Messaging tokens
   * @param notification - Notification payload
   * @returns Multicast result with success and failure counts
   */
  async sendMulticast(
    fcmTokens: string[],
    notification: {
      title: string;
      body: string;
      data?: Record<string, string>;
    },
  ): Promise<{
    successCount: number;
    failureCount: number;
    errors: Array<{ token: string; error: string }>;
    messageIds: string[];
  }> {
    const results = {
      successCount: 0,
      failureCount: 0,
      errors: [] as Array<{ token: string; error: string }>,
      messageIds: [] as string[],
    };

    try {
      // Filter valid tokens
      const validTokens = fcmTokens.filter((token) => validateFcmToken(token));

      if (validTokens.length === 0) {
        logger.warn('No valid FCM tokens provided for multicast');
        results.failureCount = fcmTokens.length;
        return results;
      }

      // Process in batches (FCM limit: 500 per multicast message)
      const batches = this.chunkArray(validTokens, this.MAX_BATCH_SIZE);

      for (const batch of batches) {
        const multicastMessage: admin.messaging.MulticastMessage = {
          notification: {
            title: notification.title,
            body: notification.body,
          },
          data: notification.data || {},
          tokens: batch,
          android: {
            priority: 'high',
            notification: {
              sound: 'default',
              clickAction: 'FLUTTER_NOTIFICATION_CLICK',
            },
          },
          apns: {
            headers: {
              'apns-priority': '10',
            },
          },
          webpush: {
            fcmOptions: {
              link: 'https://howchat.local',
            },
          },
        };

        try {
          // Use sendEachForMulticast - correct Firebase Admin SDK method
          const response = await this.messaging.sendEachForMulticast(multicastMessage);

          results.successCount += response.successCount;
          results.failureCount += response.failureCount;

          // Collect successful message IDs
          response.responses.forEach((resp: any, index: number) => {
            if (resp.success) {
              results.messageIds.push(resp.messageId || '');
            } else {
              results.errors.push({
                token: batch[index],
                error: resp.error?.message || 'Unknown error',
              });
            }
          });

          logger.info(
            `Batch sent: ${response.successCount}/${batch.length} success, ` +
              `${response.failureCount} failed`,
          );
        } catch (batchError) {
          const categorized = categorizeFirebaseError(batchError);
          results.failureCount += batch.length;

          batch.forEach((token) => {
            results.errors.push({
              token,
              error: categorized.message,
            });
          });

          logger.error(
            `Batch multicast error: ${categorized.code} - ${categorized.message}`,
          );
        }
      }

      return results;
    } catch (error) {
      logger.error('Multicast error:', error);
      results.failureCount = fcmTokens.length;
      return results;
    }
  }

  /**
   * Subscribe token to topic
   * Useful for broadcast notifications
   */
  async subscribeToTopic(tokens: string[], topic: string): Promise<void> {
    try {
      // Filter valid tokens
      const validTokens = tokens.filter((token) => validateFcmToken(token));

      if (validTokens.length === 0) {
        logger.warn(`No valid tokens to subscribe to topic: ${topic}`);
        return;
      }

      // Process in batches
      const batches = this.chunkArray(validTokens, 1000); // Topic subscribe limit: 1000

      for (const batch of batches) {
        await this.messaging.subscribeToTopic(batch, topic);
      }

      logger.info(`Subscribed ${validTokens.length} tokens to topic: ${topic}`);
    } catch (error) {
      const categorized = categorizeFirebaseError(error);
      logger.error(`Failed to subscribe to topic: ${categorized.code} - ${categorized.message}`);
      throw error;
    }
  }

  /**
   * Unsubscribe token from topic
   */
  async unsubscribeFromTopic(tokens: string[], topic: string): Promise<void> {
    try {
      const validTokens = tokens.filter((token) => validateFcmToken(token));

      if (validTokens.length === 0) {
        return;
      }

      const batches = this.chunkArray(validTokens, 1000);

      for (const batch of batches) {
        await this.messaging.unsubscribeFromTopic(batch, topic);
      }

      logger.info(`Unsubscribed ${validTokens.length} tokens from topic: ${topic}`);
    } catch (error) {
      const categorized = categorizeFirebaseError(error);
      logger.error(
        `Failed to unsubscribe from topic: ${categorized.code} - ${categorized.message}`,
      );
      throw error;
    }
  }

  /**
   * Send to topic
   * Useful for broadcast notifications to all users
   */
  async sendToTopic(
    topic: string,
    payload: {
      title: string;
      body: string;
      data?: Record<string, string>;
    },
  ): Promise<string> {
    try {
      const message: admin.messaging.Message = {
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data || {},
        topic,
      };

      const messageId = await this.messaging.send(message);
      logger.info(`Message sent to topic ${topic}: ${messageId}`);
      return messageId;
    } catch (error) {
      const categorized = categorizeFirebaseError(error);
      logger.error(`Failed to send to topic: ${categorized.code} - ${categorized.message}`);
      throw error;
    }
  }

  /**
   * Get Firebase error categorization
   * Returns whether to retry based on error type
   */
  shouldRetry(error: any): boolean {
    const categorized = categorizeFirebaseError(error);
    return categorized.shouldRetry;
  }

  /**
   * Check if error indicates invalid token
   */
  isInvalidToken(error: any): boolean {
    const categorized = categorizeFirebaseError(error);
    return categorized.isInvalidToken;
  }

  /**
   * Validate and clean tokens
   * Removes invalid tokens from array
   */
  filterValidTokens(tokens: string[]): string[] {
    return tokens.filter((token) => {
      const isValid = validateFcmToken(token);
      if (!isValid) {
        logger.warn(`Filtering out invalid token: ${token.substring(0, 20)}...`);
      }
      return isValid;
    });
  }

  /**
   * Helper: Split array into chunks
   */
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

// Export singleton instance
export const firebaseService = new FirebaseService();
