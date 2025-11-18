# 🚀 Hệ thống đồng bộ Nhanh.vn & Shopify với PostgreSQL

## ✨ Tính năng mới

### Database Integration
- ✅ **PostgreSQL** với Prisma ORM
- ✅ **Customer Mappings** - Lưu trữ ghép nối khách hàng
- ✅ **Sync Logs** - Lịch sử đồng bộ chi tiết
- ✅ **Webhook Events** - Tracking tất cả webhooks
- ✅ **Statistics** - Thống kê và báo cáo
- ✅ **Retry Mechanism** - Tự động retry khi thất bại

### UI Components
- ✅ **Sync Dashboard** - Trang thống kê tổng quan
- ✅ **Enhanced Customer Table** - Hiển thị trạng thái mapping
- ✅ **Sync History** - Xem lịch sử đồng bộ

## 📦 Cài đặt

### 1. Clone và install

```bash
git clone <repository>
cd <project>
npm install
```

### 2. Setup PostgreSQL

#### Option A: Local PostgreSQL

```bash
# macOS
brew install postgresql@16
brew services start postgresql@16

# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

Tạo database:

```bash
psql postgres
```

```sql
CREATE DATABASE nhanh_shopify_sync;
\q
```

#### Option B: Cloud Database (Supabase/Railway/Neon)

Lấy DATABASE_URL từ provider và skip bước tạo database local.

### 3. Cấu hình Environment

Tạo file `.env.local`:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"

# Nhanh.vn API
NHANH_API_URL=https://open.nhanh.vn
NHANH_STORE_ID=your_store_id
NHANH_API_KEY=your_api_key

# Shopify API
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
```

### 4. Setup Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Seed demo data
npm run db:seed
```

### 5. Chạy ứng dụng

```bash
npm run dev
```

Truy cập:
- App: http://localhost:3000
- Customers: http://localhost:3000/customers
- Dashboard: http://localhost:3000/sync-dashboard
- Prisma Studio: http://localhost:5555 (chạy `npm run db:studio`)

## 📊 Database Schema

### Tables

1. **CustomerMapping** - Mapping khách hàng
   - Lưu thông tin từ cả Nhanh.vn và Shopify
   - Phân biệt AUTO/MANUAL mapping
   - Track last sync time

2. **SyncLog** - Lịch sử đồng bộ
   - Status: PENDING, PROCESSING, SUCCESS, FAILED, RETRY
   - Type: MANUAL, AUTO, WEBHOOK, BATCH
   - Error tracking với retry count

3. **WebhookEvent** - Webhook events
   - Lưu tất cả events từ Nhanh.vn
   - Track processing status
   - Retry failed events

4. **SystemConfig** - Cấu hình hệ thống
   - Key-value configuration
   - Dễ dàng thay đổi settings

5. **SyncStatistics** - Thống kê theo ngày
   - Performance metrics
   - Success/failure rates

## 🎯 Sử dụng

### 1. Đồng bộ khách hàng

#### Tự động
1. Vào `/customers`
2. Click nút **"Đồng bộ"** bên cạnh khách hàng
3. Hệ thống tự động:
   - Tìm khách hàng trên Shopify
   - Tạo mapping
   - Cập nhật total spent
   - Lưu log vào database

#### Thủ công (Mapping)
1. Click nút **"Mapping"**
2. Tìm kiếm khách hàng Shopify
3. Chọn và xác nhận
4. Hệ thống lưu mapping và đồng bộ

### 2. Xem thống kê

Truy cập `/sync-dashboard` để xem:
- Tổng số lần đồng bộ
- Tỷ lệ thành công/thất bại
- Số lượng mapping (auto/manual)
- Webhook statistics

### 3. Xem lịch sử

```bash
# API: Lấy lịch sử của một khách hàng
GET /api/sync/logs?customerId=123456

# API: Lấy tất cả logs
GET /api/sync/logs?page=1&pageSize=50

# API: Filter theo status
GET /api/sync/logs?status=FAILED
```

### 4. Quản lý mappings

```bash
# API: Lấy tất cả mappings
GET /api/mappings?page=1&pageSize=50

# API: Tìm kiếm
GET /api/mappings?query=0901234567

# API: Xóa mapping
DELETE /api/mappings
Body: { "id": "mapping_id" }
```

## 🔧 Prisma Commands

```bash
# Generate Prisma Client (sau khi thay đổi schema)
npm run db:generate

# Push schema changes (development)
npm run db:push

# Create migration (production)
npm run db:migrate

# Open Prisma Studio (GUI database)
npm run db:studio

# Seed demo data
npm run db:seed

# Reset database (WARNING: xóa tất cả data)
npx prisma migrate reset
```

## 📁 Cấu trúc Files

```
prisma/
├── schema.prisma          # Database schema
└── seed.ts               # Demo data seeding

src/
├── lib/
│   ├── db.ts             # Prisma client singleton
│   ├── database/
│   │   ├── mapping.ts    # Mapping service
│   │   ├── sync-log.ts   # Sync log service
│   │   └── webhook.ts    # Webhook service
│   ├── nhanh.ts          # Nhanh.vn API client
│   ├── shopify.ts        # Shopify API client
│   └── sync.ts           # Sync logic (updated)
│
├── app/(admin)/
│   ├── api/
│   │   ├── mappings/route.ts      # Mappings API
│   │   ├── sync/
│   │   │   ├── logs/route.ts      # Sync logs API
│   │   │   └── stats/route.ts     # Statistics API
│   │   ├── nhanh/
│   │   │   ├── customers/route.ts
│   │   │   └── webhook/route.ts   # Updated with DB
│   │   └── shopify/
│   │       ├── customers/route.ts
│   │       └── sync/route.ts      # Updated with DB
│   │
│   ├── customers/page.tsx         # Customer management
│   └── sync-dashboard/page.tsx    # Statistics dashboard
│
└── types/
    └── customer.ts               # TypeScript types
```

## 🔍 Monitoring & Debugging

### Prisma Studio

```bash
npm run db:studio
```

Mở http://localhost:5555 để:
- Xem tất cả tables
- Edit data trực tiếp
- Run queries
- Debug relationships

### Database Logs

```typescript
// Enable query logging (development)
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});
```

### API Testing

```bash
# Test sync
curl -X POST http://localhost:3000/api/shopify/sync \
  -H "Content-Type: application/json" \
  -d '{"nhanhCustomerId":"123456","mode":"auto"}'

# Get stats
curl http://localhost:3000/api/sync/stats

# Get logs
curl http://localhost:3000/api/sync/logs?page=1
```

## 🛠️ Maintenance

### Cleanup Old Data

```bash
# Trong Prisma Studio hoặc psql
DELETE FROM "SyncLog" 
WHERE "createdAt" < NOW() - INTERVAL '90 days' 
AND status = 'SUCCESS';

DELETE FROM "WebhookEvent" 
WHERE "createdAt" < NOW() - INTERVAL '30 days' 
AND processed = true;
```

### Backup Database

```bash
# Backup
pg_dump -U postgres nhanh_shopify_sync > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres nhanh_shopify_sync < backup_20241118.sql
```

### Optimize Database

```sql
-- Trong psql
VACUUM ANALYZE;
REINDEX DATABASE nhanh_shopify_sync;
```

## 🚀 Production Deployment

### 1. Environment Variables

```env
DATABASE_URL="postgresql://user:pass@production-host:5432/db?sslmode=require&connection_limit=10"
```

### 2. Run Migrations

```bash
npx prisma migrate deploy
```

### 3. Setup Monitoring

- Database performance monitoring
- Error alerting
- Automated backups
- Connection pooling (PgBouncer)

## 📚 Documentation

- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Chi tiết setup PostgreSQL
- [POSTGRESQL_INTEGRATION.md](./POSTGRESQL_INTEGRATION.md) - Chi tiết integration
- [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md) - Hướng dẫn đồng bộ
- [QUICK_START.md](./QUICK_START.md) - Quick start guide
- [FEATURES.md](./FEATURES.md) - Danh sách tính năng

## 🐛 Troubleshooting

### Lỗi: "Can't reach database server"

```bash
# Kiểm tra PostgreSQL đang chạy
pg_isready

# Restart PostgreSQL
brew services restart postgresql@16  # macOS
sudo systemctl restart postgresql    # Linux
```

### Lỗi: "Prisma Client not generated"

```bash
npm run db:generate
```

### Lỗi: "Migration failed"

```bash
# Reset và push lại
npx prisma migrate reset
npm run db:push
```

### Lỗi: "Too many connections"

- Tăng `connection_limit` trong DATABASE_URL
- Sử dụng connection pooling
- Kiểm tra connection leaks

## 🎉 What's New

### v2.1.0 - PostgreSQL Integration

- ✅ Full database integration với PostgreSQL
- ✅ Prisma ORM cho type-safe queries
- ✅ Automatic mapping storage
- ✅ Detailed sync logging
- ✅ Webhook event tracking
- ✅ Statistics dashboard
- ✅ Retry mechanism
- ✅ Demo data seeding

## 📝 Next Steps

- [ ] Add Redis caching
- [ ] Implement queue system (Bull/BullMQ)
- [ ] Add email notifications
- [ ] Create admin panel
- [ ] Add data export features
- [ ] Implement advanced analytics

## 💡 Tips

1. **Development**: Dùng `npm run db:push` để sync schema nhanh
2. **Production**: Dùng `npm run db:migrate` để tạo migrations
3. **Debugging**: Dùng `npm run db:studio` để xem data
4. **Testing**: Dùng `npm run db:seed` để tạo demo data
5. **Backup**: Setup automated daily backups

## 🤝 Support

Nếu gặp vấn đề:
1. Check logs trong console
2. Xem Prisma Studio
3. Check PostgreSQL logs
4. Xem documentation files

---

Made with ❤️ using Next.js 16, React 19, TypeScript, Tailwind CSS, PostgreSQL & Prisma
