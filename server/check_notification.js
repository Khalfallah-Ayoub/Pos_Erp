const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    const notif = await prisma.notification.findFirst({
      orderBy: { createdAt: 'desc' },
      take: 1
    });
    
    if (!notif) {
      console.log('No notification found');
      process.exit(1);
    }
    
    console.log('Notification Status:');
    console.log(`  Title: ${notif.title}`);
    console.log(`  fcmSent: ${notif.fcmSent}`);
    console.log(`  fcmSentAt: ${notif.fcmSentAt}`);
    console.log(`  fcmError: ${notif.fcmError || 'None'}`);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
