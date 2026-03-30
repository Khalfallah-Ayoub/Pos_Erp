// Use the compiled JavaScript
const Firebase = require('./dist/config/firebase').default;
const FirebaseService = require('./dist/modules/notifications/service/FirebaseService').FirebaseService;
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

(async () => {
  try {
    console.log('🔥 Firebase Real Send Test\n');
    console.log('=============================\n');
    
    // Initialize Firebase
    const firebaseService = new FirebaseService();
    
    // Get online devices
    const devices = await prisma.device.findMany({
      where: {
        fcmToken: { not: null },
        isOnline: true
      }
    });
    
    console.log(`✅ Found ${devices.length} online device(s)\n`);
    
    if (devices.length === 0) {
      console.log('❌ No online devices to send to');
      process.exit(1);
    }
    
    const tokens = devices
      .map(d => d.fcmToken)
      .filter(t => t !== null);
    
    console.log(`📢 Sending test notification via Firebase...\n`);
    
    // Send actual Firebase notification
    const response = await firebaseService.sendMulticast(tokens, {
      title: '🚀 Firebase Integration Test',
      body: 'This is a real Firebase Cloud Messaging notification!',
      data: {
        test: 'true',
        timestamp: new Date().toISOString()
      }
    });
    
    console.log(`📤 Firebase Response:`);
    console.log(`   Success: ${response.successCount}`);
    console.log(`   Failed:  ${response.failureCount}`);
    console.log(`   Message IDs: ${response.messageIds.length}\n`);
    
    if (response.messageIds.length > 0) {
      console.log(`🎉 SUCCESS! Notification sent to Firebase!\n`);
      console.log(`Message IDs:`);
      response.messageIds.forEach((id, idx) => {
        console.log(`  ${idx + 1}. ${id}`);
      });
    }
    
    if (response.errors.length > 0) {
      console.log(`\n⚠️  Errors:`);
      response.errors.forEach(err => {
        console.log(`  ${err.token.substring(0, 20)}... → ${err.error}`);
      });
    }
    
    await prisma.$disconnect();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
})();
