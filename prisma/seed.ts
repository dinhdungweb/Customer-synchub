// Seed script để tạo demo data
import { PrismaClient, MappingType, SyncStatus, SyncType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Xóa dữ liệu cũ (optional)
  await prisma.syncLog.deleteMany();
  await prisma.customerMapping.deleteMany();
  await prisma.webhookEvent.deleteMany();

  // Tạo demo mappings
  const mappings = await Promise.all([
    prisma.customerMapping.create({
      data: {
        nhanhCustomerId: '123456',
        shopifyCustomerId: 'gid://shopify/Customer/1001',
        nhanhName: 'Nguyễn Văn A',
        nhanhPhone: '0901234567',
        nhanhEmail: 'nguyenvana@example.com',
        shopifyEmail: 'nguyenvana@example.com',
        shopifyPhone: '0901234567',
        shopifyName: 'Nguyen Van A',
        mappingType: MappingType.AUTO,
        lastSyncedAt: new Date(),
      },
    }),
    prisma.customerMapping.create({
      data: {
        nhanhCustomerId: '123457',
        shopifyCustomerId: 'gid://shopify/Customer/1002',
        nhanhName: 'Trần Thị B',
        nhanhPhone: '0912345678',
        nhanhEmail: 'tranthib@example.com',
        shopifyEmail: 'tranthib@example.com',
        shopifyPhone: '0912345678',
        shopifyName: 'Tran Thi B',
        mappingType: MappingType.MANUAL,
        mappedBy: 'admin',
        lastSyncedAt: new Date(),
      },
    }),
    prisma.customerMapping.create({
      data: {
        nhanhCustomerId: '123458',
        shopifyCustomerId: 'gid://shopify/Customer/1003',
        nhanhName: 'Lê Văn C',
        nhanhPhone: '0923456789',
        nhanhEmail: 'levanc@example.com',
        shopifyEmail: 'levanc@example.com',
        shopifyPhone: '0923456789',
        shopifyName: 'Le Van C',
        mappingType: MappingType.AUTO,
        lastSyncedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      },
    }),
  ]);

  console.log(`✅ Created ${mappings.length} customer mappings`);

  // Tạo demo sync logs
  const syncLogs = await Promise.all([
    prisma.syncLog.create({
      data: {
        mappingId: mappings[0].id,
        nhanhCustomerId: '123456',
        shopifyCustomerId: 'gid://shopify/Customer/1001',
        totalSpent: 5000000,
        orderCount: 10,
        status: SyncStatus.SUCCESS,
        syncType: SyncType.AUTO,
        triggeredBy: 'system',
        completedAt: new Date(),
      },
    }),
    prisma.syncLog.create({
      data: {
        mappingId: mappings[1].id,
        nhanhCustomerId: '123457',
        shopifyCustomerId: 'gid://shopify/Customer/1002',
        totalSpent: 3500000,
        orderCount: 7,
        status: SyncStatus.SUCCESS,
        syncType: SyncType.MANUAL,
        triggeredBy: 'admin',
        completedAt: new Date(),
      },
    }),
    prisma.syncLog.create({
      data: {
        nhanhCustomerId: '123459',
        totalSpent: 0,
        status: SyncStatus.FAILED,
        syncType: SyncType.AUTO,
        errorMessage: 'Không tìm thấy khách hàng trên Shopify',
        triggeredBy: 'system',
      },
    }),
  ]);

  console.log(`✅ Created ${syncLogs.length} sync logs`);

  // Tạo demo webhook events
  const webhookEvents = await Promise.all([
    prisma.webhookEvent.create({
      data: {
        event: 'order.created',
        source: 'nhanh',
        payload: {
          orderId: '789012',
          customerId: '123456',
          totalPrice: 500000,
        },
        processed: true,
        processedAt: new Date(),
      },
    }),
    prisma.webhookEvent.create({
      data: {
        event: 'customer.updated',
        source: 'nhanh',
        payload: {
          customerId: '123457',
          name: 'Trần Thị B',
          phone: '0912345678',
        },
        processed: true,
        processedAt: new Date(),
      },
    }),
    prisma.webhookEvent.create({
      data: {
        event: 'order.updated',
        source: 'nhanh',
        payload: {
          orderId: '789013',
          customerId: '123458',
          status: 'completed',
        },
        processed: false,
      },
    }),
  ]);

  console.log(`✅ Created ${webhookEvents.length} webhook events`);

  // Tạo system config
  const configs = await Promise.all([
    prisma.systemConfig.create({
      data: {
        key: 'sync_interval',
        value: '3600',
        description: 'Auto sync interval in seconds',
      },
    }),
    prisma.systemConfig.create({
      data: {
        key: 'max_retry_count',
        value: '3',
        description: 'Maximum retry count for failed syncs',
      },
    }),
    prisma.systemConfig.create({
      data: {
        key: 'log_retention_days',
        value: '90',
        description: 'Number of days to keep sync logs',
      },
    }),
  ]);

  console.log(`✅ Created ${configs.length} system configs`);

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
