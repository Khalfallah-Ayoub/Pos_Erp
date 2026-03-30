const { PrismaClient } = require('@prisma/client');
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

async function initFirebase() {
  const credPath = process.env.FIREBASE_CREDENTIALS_PATH || 
    path.join(__dirname, 'serviceAccountKey.json');
  
  if (!fs.existsSync(credPath)) {
    throw new Error(`Firebase credentials not found at ${credPath}`);
  }
  
  const credentials = require(credPath);
  
  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(credentials),
    });
  }
  
  return admin.messaging();
}

async function processQueue() {
  try {
    const messaging = await initFirebase();
    
    console.log('🔥 Processing notification queue...\n');
    
    // Get pending items
    const pending = await prisma.notificationQueue.findMany({
      where: { status: 'PENDING' },
      take: 10
    });
    
    console.log(`Found ${pending.length} pending notification(s)\n`);
    
    for (const item of pending) {
      try {
        console.log(`📢 Processing: ${item.title}`);
        
        // Get user's devices
        const devices = await prisma.device.findMany({
          where: {
            fcmToken: { not: null },
            isOnline: true
          }
        });
        
        console.log(`   Found ${devices.length} online device(s)`);
        
        if (devices.length === 0) {
          console.log(`   ⚠️  No online devices`);
          continue;
        }
        
        const tokens = devices
          .map(d => d.fcmToken)
          .filter(t => t !== null);
        
        // Send multicast
        console.log(`   🚀 Sending to Firebase...`);
        const response = await messaging.sendMulticast({
          tokens: tokens,
          notification: {
            title: item.title,
            body: item.body,
          },
          data: item.data || {},
        });
        
        console.log(`   ✅ Firebase sent: ${response.successCount} success, ${response.failureCount} failed`);
        
        // Update queue status
        if (response.successCount > 0) {
          console.log(`   ✅ Marking as SENT`);
          await prisma.notificationQueue.update({
            where: { id: item.id },
            data: { status: 'SENT' }
          });
          
          // Update notification
          if (item.notificationId) {
            await prisma.notification.update({
              where: { id: item.notificationId },
              data: {
                fcmSent: true,
                fcmSentAt: new Date()
              }
            });
          }
        }
        
      } catch (error) {
        console.error(`   ❌ Error:`, error.message);
        await prisma.notificationQueue.update({
          where: { id: item.id },
          data: {
            attempts: { increment: 1 },
            fcmError: error.message
          }
        });
      }
      
      console.log('');
    }
    
    console.log('✅ Queue processing complete!');
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

processQueue();
