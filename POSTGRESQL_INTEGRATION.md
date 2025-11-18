# PostgreSQL Integration - Hệ thống đồng bộ Nhanh.vn & Shopify

## Tổng quan

Hệ thống đã được tích hợp PostgreSQL database để lưu trữ:
- ✅ Customer mappings (ghép nối khách hàng)
- ✅ Sync logs (lịch sử đồng bộ)
- ✅ Webhook events
- ✅ System configuration
- ✅ Statistics

## Cài đặt nhanh

### 1. Cài đặt PostgreSQL

Xem chi tiết: [DATABASE_SETUP.md](./DATABASE_SETUP.md)

```bash
# macOS
brew install postgresql@16
brew services start postgresql@16

# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
```

### 2. Tạo database

```bash
psql postgres
```

```sql
CREATE DATABASE nhanh_shopify_sync;
\q
```

### 3. Cấu hình .env.local

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"
```

### 4. Cài đặt và setup

```bash
# Install dependencies
npm install

# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Chạy app
npm run dev
```

## Database Schema

### CustomerMapping
Lưu trữ mapping giữa khách hàng Nhanh.vn và Shopify

```prisma
model CustomerMapping {
  id                String      @id @default(cuid())
  nhanhCustomerId   String      @unique
  shopifyCustomerId String      @unique
  nhanhName         String
  nhanhPhone        String?
  nhanhEmail        String?
  shopifyEmail      String?
  shopifyPhone      String?
  shopifyName       String?
  mappingType       MappingType @default(AUTO)
  mappedBy          String?
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  lastSyncedAt      DateTime?
  syncLogs          SyncLog[]
}
```

### SyncLog
Lưu trữ lịch sử đồng bộ

```prisma
model SyncLog {
  id                String         @id @default(cuid())
  mappingId         String?
  nhanhCustomerId   String
  shopifyCustomerId String?
  totalSpent        Decimal        @db.Decimal(15, 2)
  orderCount        Int?
  status            SyncStatus     @default(PENDING)
  syncType          SyncType       @default(MANUAL)
  errorMessage      String?
  errorDetails      Json?
  retryCount        Int            @default(0)
  triggeredBy       String?
  webhookEvent      String?
  createdAt         DateTime       @default(now())
  completedAt       DateTime?
}
```

### WebhookEvent
Lưu trữ webhook events từ Nhanh.vn

```prisma
model WebhookEvent {
  id           String   @id @default(cuid())
  event        String
  source       String   @default("nhanh")
  payload      Json
  signature    String?
  processed    Boolean  @default(false)
  processedAt  DateTime?
  errorMessage String?
  retryCount   Int      @default(0)
  createdAt    DateTime @default(now())
}
```

## Tính năng mới với PostgreSQL

### 1. Lưu trữ mapping tự động

Khi đồng bộ thành công, hệ thống tự động lưu mapping:

```typescript
const mapping = await mappingService.upsertMapping({
  nhanhCustomerId: '123456',
  shopifyCustomerId: 'gid://shopify/Customer/789',
  nhanhName: 'Nguyễn Văn A',
  nhanhPhone: '0901234567',
  mappingType: MappingType.AUTO,
});
```

### 2. Lịch sử đồng bộ chi tiết

Mỗi lần đồng bộ được log đầy đủ:

```typescript
const log = await syncLogService.createLog({
  nhanhCustomerId: '123456',
  shopifyCustomerId: 'gid://shopify/Customer/789',
  totalSpent: 5000000,
  status: SyncStatus.SUCCESS,
  syncType: SyncType.AUTO,
});
```

### 3. Webhook tracking

Tất cả webhook events được lưu lại:

```typescript
const event = await webhookService.createEvent({
  event: 'order.created',
  source: 'nhanh',
  payload: webhookData,
  signature: signature,
});
```

### 4. Thống kê chi tiết

```typescript
// Thống kê đồng bộ
const stats = await syncLogService.getSyncStats();
// {
//   total: 1000,
//   successful: 950,
//   failed: 50,
//   successRate: 95.0
// }

// Thống kê mapping
const mappingStats = await mappingService.getMappingStats();
// {
//   total: 500,
//   autoMapped: 450,
//   manualMapped: 50,
//   recentSyncs: 100
// }
```

## API Endpoints mới

### 1. Sync Logs

```bash
# Lấy lịch sử đồng bộ
GET /api/sync/logs?page=1&pageSize=50

# Lấy logs của một khách hàng
GET /api/sync/logs?customerId=123456

# Filter theo status
GET /api/sync/logs?status=FAILED

# Filter theo syncType
GET /api/sync/logs?syncType=WEBHOOK
```

### 2. Mappings

```bash
# Lấy tất cả mappings
GET /api/mappings?page=1&pageSize=50

# Tìm kiếm mapping
GET /api/mappings?query=0901234567

# Xóa mapping
DELETE /api/mappings
Body: { "id": "mapping_id" }
```

### 3. Statistics

```bash
# Lấy thống kê tổng quan
GET /api/sync/stats

# Thống kê theo khoảng thời gian
GET /api/sync/stats?startDate=2024-01-01&endDate=2024-12-31
```

## UI Components mới

### 1. Sync Dashboard

Truy cập: `/sync-dashboard`

Hiển thị:
- Tổng số lần đồng bộ
- Tỷ lệ thành công/thất bại
- Thống kê mapping (auto/manual)
- Thống kê webhook

### 2. Customer Table (Enhanced)

- Hiển thị trạng thái mapping
- Hiển thị lần đồng bộ cuối
- Link đến lịch sử đồng bộ

## Database Services

### MappingService

```typescript
import { mappingService } from '@/lib/database/mapping';

// Tạo/cập nhật mapping
await mappingService.upsertMapping(data);

// Lấy mapping
const mapping = await mappingService.getMappingByNhanhId('123456');

// Tìm kiếm
const results = await mappingService.searchMappings('0901234567');

// Thống kê
const stats = await mappingService.getMappingStats();
```

### SyncLogService

```typescript
import { syncLogService } from '@/lib/database/sync-log';

// Tạo log
await syncLogService.createLog(data);

// Cập nhật status
await syncLogService.updateLogStatus(id, SyncStatus.SUCCESS);

// Lấy logs
const logs = await syncLogService.getLogsByCustomer('123456');

// Thống kê
const stats = await syncLogService.getSyncStats();
```

### WebhookService

```typescript
import { webhookService } from '@/lib/database/webhook';

// Lưu event
await webhookService.createEvent(data);

// Đánh dấu đã xử lý
await webhookService.markAsProcessed(id);

// Lấy events chưa xử lý
const events = await webhookService.getUnprocessedEvents();
```

## Prisma Studio

Xem và quản lý database trực quan:

```bash
npm run db:studio
```

Truy cập: http://localhost:5555

## Maintenance

### Cleanup old logs

```typescript
// Xóa logs cũ hơn 90 ngày
await syncLogService.cleanupOldLogs(90);

// Xóa webhook events cũ hơn 30 ngày
await webhookService.cleanupOldEvents(30);
```

### Backup database

```bash
# Backup
pg_dump -U postgres nhanh_shopify_sync > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres nhanh_shopify_sync < backup_20241118.sql
```

## Performance

### Indexes

Schema đã có indexes cho:
- `nhanhCustomerId`
- `shopifyCustomerId`
- `nhanhPhone`
- `nhanhEmail`
- `status`
- `createdAt`

### Connection Pooling

Cấu hình trong DATABASE_URL:

```env
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=10&pool_timeout=20"
```

## Migration từ hệ thống cũ

Nếu bạn đã có dữ liệu mapping từ trước:

```typescript
// Script migration (tạo file: scripts/migrate-mappings.ts)
import { mappingService } from '@/lib/database/mapping';
import { MappingType } from '@prisma/client';

async function migrate() {
  const oldMappings = []; // Load từ file/API cũ
  
  for (const old of oldMappings) {
    await mappingService.upsertMapping({
      nhanhCustomerId: old.nhanhId,
      shopifyCustomerId: old.shopifyId,
      nhanhName: old.name,
      nhanhPhone: old.phone,
      mappingType: MappingType.MANUAL,
    });
  }
}

migrate();
```

## Troubleshooting

### Lỗi Prisma Client

```bash
# Regenerate client
npm run db:generate
```

### Lỗi Migration

```bash
# Reset database (WARNING: xóa data)
npx prisma migrate reset

# Push schema lại
npm run db:push
```

### Lỗi Connection

```bash
# Kiểm tra PostgreSQL
pg_isready

# Kiểm tra DATABASE_URL
echo $DATABASE_URL
```

## Production Deployment

### 1. Environment Variables

```env
DATABASE_URL="postgresql://user:pass@production-host:5432/db?sslmode=require"
```

### 2. Run Migrations

```bash
npx prisma migrate deploy
```

### 3. Connection Pooling

Sử dụng PgBouncer hoặc Prisma Data Proxy

### 4. Monitoring

- Setup alerts cho failed syncs
- Monitor database performance
- Regular backups

## Next Steps

- [ ] Implement caching layer (Redis)
- [ ] Add database replication
- [ ] Setup automated backups
- [ ] Add performance monitoring
- [ ] Implement data archiving

## Support

Xem thêm:
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Chi tiết setup
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
