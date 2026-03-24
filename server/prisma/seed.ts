import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Seed Database
 * Creates initial admin user with all permissions
 */
async function main() {
  console.log('🌱 Seeding database...');

  // Check if admin already exists
  const existingAdmin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
  });

  if (existingAdmin) {
    console.log('✅ Admin user already exists. Skipping seed.');
    return;
  }

  // Create admin user
  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@howchat.com',
      passwordHash,
      fullName: 'مدير النظام',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  console.log(`✅ Admin user created: ${admin.username}`);

  // Create all permissions for admin
  const features = [
    'INSTANT_SALE',
    'INVENTORY',
    'CUSTOMERS',
    'REPORTS',
    'EMPLOYEES',
    'TASKS',
    'SETTINGS',
    'DELIVERY',
    'PRODUCTS',
    'DEBTS',
  ] as const;

  for (const feature of features) {
    await prisma.userPermission.create({
      data: {
        userId: admin.id,
        feature,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
      },
    });
  }

  console.log('✅ Admin permissions created');

  // Create default system settings
  const settings = [
    { key: 'store_name', value: 'متجري', description: 'اسم المتجر' },
    { key: 'currency', value: 'DZD', description: 'العملة' },
    { key: 'tax_rate', value: '0', description: 'نسبة الضريبة' },
    { key: 'invoice_prefix', value: 'INV-', description: 'بادئة رقم الفاتورة' },
    { key: 'low_stock_threshold', value: '10', description: 'حد التنبيه للمخزون المنخفض' },
  ];

  for (const setting of settings) {
    await prisma.systemSettings.upsert({
      where: { key: setting.key },
      create: setting,
      update: setting,
    });
  }

  console.log('✅ System settings created');
  console.log('🎉 Seed completed successfully!');
  console.log('\n📝 Default Admin Credentials:');
  console.log('   Username: admin');
  console.log('   Password: Admin@123');
  console.log('\n⚠️  Please change the password after first login!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
