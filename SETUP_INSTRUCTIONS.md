# 🚀 Hướng dẫn Setup từ đầu

## Bước 1: Cài đặt PostgreSQL

### Windows
1. Download từ: https://www.postgresql.org/download/windows/
2. Cài đặt và nhớ password của user `postgres`
3. Mở Command Prompt và test:
```cmd
psql --version
```

### macOS
```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Bước 2: Tạo Database

### Mở PostgreSQL CLI

**Windows:**
```cmd
psql -U postgres
```

**macOS/Linux:**
```bash
psql postgres
```

### Tạo database
```sql
-- Tạo database
CREATE DATABASE nhanh_shopify_sync;

-- Kiểm tra
\l

-- Thoát
\q
```

## Bước 3: Cài đặt Dependencies

```bash
npm install
```

## Bước 4: Cấu hình Environment Variables

### Tạo file .env.local

**Windows (Command Prompt):**
```cmd
copy .env.local.example .env.local
```

**macOS/Linux:**
```bash
cp .env.local.example .env.local
```

### Chỉnh sửa .env.local

Mở file `.env.local` và điền thông tin:

```env
# Thay your_password bằng password PostgreSQL của bạn
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/nhanh_shopify_sync?schema=public"

# Điền thông tin Nhanh.vn
NHANH_STORE_ID=123456
NHANH_API_KEY=abc123xyz

# Điền thông tin Shopify
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
```

## Bước 5: Setup Database với Prisma

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

**Nếu gặp lỗi "DATABASE_URL not found":**
- Đảm bảo file `.env.local` đã được tạo
- Kiểm tra không có khoảng trắng thừa trong DATABASE_URL
- Restart terminal/IDE

## Bước 6: (Optional) Seed Demo Data

```bash
npm run db:seed
```

## Bước 7: Chạy Application

```bash
npm run dev
```

Mở trình duyệt: http://localhost:3000

## Bước 8: Kiểm tra Database

### Option 1: Prisma Studio (Recommended)
```bash
npm run db:studio
```
Mở: http://localhost:5555

### Option 2: psql CLI
```bash
psql -U postgres -d nhanh_shopify_sync
```

```sql
-- Xem các tables
\dt

-- Xem dữ liệu
SELECT * FROM "CustomerMapping";
SELECT * FROM "SyncLog";

-- Thoát
\q
```

## Troubleshooting

### ❌ Lỗi: "DATABASE_URL not found"

**Giải pháp:**
1. Kiểm tra file `.env.local` có tồn tại không
2. Restart terminal
3. Chạy lại `npm run db:generate`

### ❌ Lỗi: "Can't reach database server"

**Giải pháp:**
```bash
# Kiểm tra PostgreSQL đang chạy
# Windows
pg_ctl status

# macOS
brew services list | grep postgresql

# Linux
sudo systemctl status postgresql

# Nếu không chạy, start lại
# Windows
pg_ctl start

# macOS
brew services start postgresql@16

# Linux
sudo systemctl start postgresql
```

### ❌ Lỗi: "Authentication failed"

**Giải pháp:**
1. Kiểm tra password trong DATABASE_URL
2. Reset password PostgreSQL:

```bash
# macOS/Linux
sudo -u postgres psql
ALTER USER postgres PASSWORD 'new_password';
\q

# Windows (chạy psql as Administrator)
ALTER USER postgres PASSWORD 'new_password';
\q
```

3. Cập nhật DATABASE_URL trong `.env.local`

### ❌ Lỗi: "Database does not exist"

**Giải pháp:**
```bash
# Tạo database
createdb -U postgres nhanh_shopify_sync

# Hoặc qua psql
psql -U postgres
CREATE DATABASE nhanh_shopify_sync;
\q
```

### ❌ Lỗi: "Port 5432 already in use"

**Giải pháp:**
```bash
# Tìm process đang dùng port
# Windows
netstat -ano | findstr :5432

# macOS/Linux
lsof -i :5432

# Kill process hoặc đổi port trong DATABASE_URL
DATABASE_URL="postgresql://postgres:password@localhost:5433/nhanh_shopify_sync"
```

### ❌ Lỗi khi chạy npm run db:push

**Giải pháp:**
```bash
# Reset và thử lại
npx prisma migrate reset --force
npm run db:push
```

## Kiểm tra Setup thành công

### 1. Check Database Connection
```bash
npm run db:studio
```
Nếu mở được Prisma Studio → Database OK ✅

### 2. Check Tables
Trong Prisma Studio, bạn sẽ thấy 5 tables:
- CustomerMapping
- SyncLog
- WebhookEvent
- SystemConfig
- SyncStatistics

### 3. Check Application
```bash
npm run dev
```

Truy cập:
- http://localhost:3000 → Homepage
- http://localhost:3000/customers → Customer page
- http://localhost:3000/sync-dashboard → Dashboard

## Next Steps

### 1. Lấy API Keys

#### Nhanh.vn
1. Đăng nhập https://nhanh.vn
2. Vào **Cài đặt** → **Tích hợp** → **API**
3. Copy Store ID và API Key

#### Shopify
1. Đăng nhập Shopify Admin
2. **Settings** → **Apps and sales channels** → **Develop apps**
3. Create app với permissions:
   - read_customers
   - write_customers
   - read_customer_metafields
   - write_customer_metafields
4. Copy Admin API access token

### 2. Cập nhật .env.local

Điền API keys vào file `.env.local`

### 3. Test Sync

1. Vào http://localhost:3000/customers
2. Click "Đồng bộ" hoặc "Mapping"
3. Kiểm tra kết quả trong Prisma Studio

## Development Workflow

```bash
# Start dev server
npm run dev

# Open Prisma Studio (in another terminal)
npm run db:studio

# View logs
# Check terminal running npm run dev

# Make schema changes
# 1. Edit prisma/schema.prisma
# 2. Run: npm run db:push
# 3. Run: npm run db:generate
```

## Production Deployment

### 1. Setup Production Database

Sử dụng cloud database:
- **Supabase** (Free tier): https://supabase.com
- **Railway**: https://railway.app
- **Neon**: https://neon.tech
- **AWS RDS**

### 2. Update Environment Variables

```env
DATABASE_URL="postgresql://user:pass@production-host:5432/db?sslmode=require"
```

### 3. Run Migrations

```bash
npx prisma migrate deploy
```

### 4. Deploy Application

```bash
# Build
npm run build

# Start
npm start

# Or deploy to Vercel
vercel deploy
```

## Useful Commands

```bash
# Database
npm run db:generate    # Generate Prisma Client
npm run db:push        # Push schema changes
npm run db:migrate     # Create migration
npm run db:studio      # Open Prisma Studio
npm run db:seed        # Seed demo data

# Development
npm run dev            # Start dev server
npm run build          # Build for production
npm run start          # Start production server
npm run lint           # Run linter

# Prisma
npx prisma format      # Format schema file
npx prisma validate    # Validate schema
npx prisma migrate reset  # Reset database (WARNING)
```

## Support

Nếu vẫn gặp vấn đề:
1. Check logs trong terminal
2. Check PostgreSQL logs
3. Xem file DATABASE_SETUP.md
4. Xem file POSTGRESQL_INTEGRATION.md

---

✅ Setup hoàn tất! Bạn đã sẵn sàng sử dụng hệ thống đồng bộ.
