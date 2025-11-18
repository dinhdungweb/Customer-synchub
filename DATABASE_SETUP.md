# Hướng dẫn cài đặt PostgreSQL Database

## 1. Cài đặt PostgreSQL

### Windows

1. Download PostgreSQL từ: https://www.postgresql.org/download/windows/
2. Chạy installer và làm theo hướng dẫn
3. Ghi nhớ password cho user `postgres`

### macOS

```bash
# Sử dụng Homebrew
brew install postgresql@16
brew services start postgresql@16
```

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## 2. Tạo Database

### Kết nối vào PostgreSQL

```bash
# Windows/Linux
psql -U postgres

# macOS
psql postgres
```

### Tạo database và user

```sql
-- Tạo database
CREATE DATABASE nhanh_shopify_sync;

-- Tạo user (optional)
CREATE USER sync_user WITH PASSWORD 'your_password';

-- Cấp quyền
GRANT ALL PRIVILEGES ON DATABASE nhanh_shopify_sync TO sync_user;

-- Thoát
\q
```

## 3. Cấu hình môi trường

Tạo file `.env.local`:

```env
# PostgreSQL Database
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/nhanh_shopify_sync?schema=public"

# Hoặc nếu dùng user riêng
# DATABASE_URL="postgresql://sync_user:your_password@localhost:5432/nhanh_shopify_sync?schema=public"

# Nhanh.vn API
NHANH_API_URL=https://open.nhanh.vn
NHANH_STORE_ID=your_store_id
NHANH_API_KEY=your_api_key

# Shopify API
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
```

## 4. Cài đặt dependencies

```bash
npm install
```

## 5. Chạy Prisma migrations

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (development)
npm run db:push

# Hoặc tạo migration (production)
npm run db:migrate
```

## 6. Kiểm tra kết nối

```bash
# Mở Prisma Studio để xem database
npm run db:studio
```

Truy cập: http://localhost:5555

## 7. Chạy ứng dụng

```bash
npm run dev
```

## Cấu trúc Database

### Tables

1. **CustomerMapping** - Lưu mapping giữa Nhanh và Shopify
   - Thông tin khách hàng từ cả 2 hệ thống
   - Loại mapping (AUTO/MANUAL)
   - Timestamps

2. **SyncLog** - Lịch sử đồng bộ
   - Trạng thái đồng bộ
   - Dữ liệu đồng bộ (totalSpent, orderCount)
   - Error logs
   - Retry count

3. **WebhookEvent** - Webhook events từ Nhanh.vn
   - Event type
   - Payload
   - Processing status

4. **SystemConfig** - Cấu hình hệ thống
   - Key-value pairs
   - Descriptions

5. **SyncStatistics** - Thống kê theo ngày
   - Số lượng sync
   - Success/failure rates
   - Performance metrics

## Prisma Commands

```bash
# Generate Prisma Client
npm run db:generate

# Push schema changes (dev)
npm run db:push

# Create migration
npm run db:migrate

# Open Prisma Studio
npm run db:studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Seed database (if seed file exists)
npx prisma db seed
```

## Backup & Restore

### Backup

```bash
# Backup toàn bộ database
pg_dump -U postgres nhanh_shopify_sync > backup.sql

# Backup chỉ schema
pg_dump -U postgres --schema-only nhanh_shopify_sync > schema.sql

# Backup chỉ data
pg_dump -U postgres --data-only nhanh_shopify_sync > data.sql
```

### Restore

```bash
# Restore từ backup
psql -U postgres nhanh_shopify_sync < backup.sql
```

## Production Setup

### 1. Sử dụng connection pooling

Cài đặt PgBouncer hoặc sử dụng Prisma Data Proxy

### 2. Environment variables

```env
# Production database URL
DATABASE_URL="postgresql://user:password@production-host:5432/dbname?schema=public&connection_limit=10&pool_timeout=20"
```

### 3. Migrations

```bash
# Chạy migrations trong production
npx prisma migrate deploy
```

### 4. Monitoring

- Sử dụng pg_stat_statements để monitor queries
- Setup alerts cho slow queries
- Monitor connection pool

## Troubleshooting

### Lỗi: "Can't reach database server"

```bash
# Kiểm tra PostgreSQL đang chạy
# Windows
pg_ctl status

# macOS/Linux
sudo systemctl status postgresql
```

### Lỗi: "Authentication failed"

- Kiểm tra username/password trong DATABASE_URL
- Kiểm tra pg_hba.conf cho authentication method

### Lỗi: "Database does not exist"

```bash
# Tạo database
createdb -U postgres nhanh_shopify_sync
```

### Lỗi: "Too many connections"

- Tăng max_connections trong postgresql.conf
- Sử dụng connection pooling

## Cloud Database Options

### 1. Supabase (Free tier available)

```env
DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
```

### 2. Railway

```env
DATABASE_URL="postgresql://postgres:[password]@[host].railway.app:5432/railway"
```

### 3. Neon (Serverless Postgres)

```env
DATABASE_URL="postgresql://[user]:[password]@[host].neon.tech/[dbname]"
```

### 4. AWS RDS

```env
DATABASE_URL="postgresql://[user]:[password]@[endpoint].rds.amazonaws.com:5432/[dbname]"
```

## Performance Tips

1. **Indexes**: Schema đã có indexes cho các trường thường query
2. **Connection pooling**: Sử dụng connection_limit trong DATABASE_URL
3. **Query optimization**: Sử dụng Prisma Studio để analyze queries
4. **Caching**: Implement Redis cho frequently accessed data
5. **Archiving**: Định kỳ archive old sync logs

## Security

1. **Never commit .env files**
2. **Use strong passwords**
3. **Limit database user permissions**
4. **Enable SSL for production**
5. **Regular backups**
6. **Monitor for suspicious activity**

## Maintenance

### Cleanup old logs

```sql
-- Xóa sync logs cũ hơn 90 ngày
DELETE FROM "SyncLog" 
WHERE "createdAt" < NOW() - INTERVAL '90 days' 
AND status = 'SUCCESS';

-- Xóa webhook events cũ hơn 30 ngày
DELETE FROM "WebhookEvent" 
WHERE "createdAt" < NOW() - INTERVAL '30 days' 
AND processed = true;
```

### Vacuum database

```sql
-- Optimize database
VACUUM ANALYZE;
```

## Support

Nếu gặp vấn đề:
1. Kiểm tra logs: `tail -f /var/log/postgresql/postgresql-*.log`
2. Xem Prisma logs trong console
3. Check database connections: `SELECT * FROM pg_stat_activity;`
