const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('📋 Queue Status:\n');
    
    // Get pending queue items
    const pending = await prisma.notificationQueue.findMany({
      where: { status: 'PENDING' },
      take: 10
    });
    
    console.log(`✅ Found ${pending.length} pending notifications:\n`);
    pending.forEach((item, idx) => {
      console.log(`${idx + 1}. ID: ${item.id.substring(0, 8)}...`);
      console.log(`   Title: ${item.title}`);
      console.log(`   Status: ${item.status}`);
      console.log(`   Attempts: ${item.attempts}/5`);
      console.log('');
    });
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
