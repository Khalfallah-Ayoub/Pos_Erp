const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('📱 Marking device as online...\n');
    
    // Get the device
    const device = await prisma.device.findFirst({
      take: 1,
      orderBy: { createdAt: 'desc' }
    });
    
    if (!device) {
      console.error('❌ No device found');
      process.exit(1);
    }
    
    console.log(`Device: ${device.deviceName}`);
    console.log(`Current status: isOnline = ${device.isOnline}`);
    console.log('');
    
    // Update device
    const updated = await prisma.device.update({
      where: { id: device.id },
      data: {
        isOnline: true,
        lastSyncAt: new Date()
      }
    });
    
    console.log(`✅ Updated! isOnline = ${updated.isOnline}`);
    console.log(`   Last sync: ${updated.lastSyncAt}`);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
