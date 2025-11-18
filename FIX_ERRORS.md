# 🔧 Fix lỗi thường gặp

## ❌ Lỗi: "Environment variable not found: DATABASE_URL"

### Nguyên nhân
File `.env.local` chưa được tạo hoặc DATABASE_URL chưa được cấu hình.

### Giải pháp

**Bước 1: Tạo file .env.local**

Windows:
```cmd
copy .env.local.example .env.local
```

macOS/Linux:
```bash
cp .env.local.example .env.local
```

**Bước 2: Chỉnh sửa .env.local**

Mở file `.env.local` và thay đổi:

```env
# Thay your_password bằng password PostgreSQL thực của bạn
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/nhanh_shopify_sync?schema=public"
```

**Bước 3: Kiểm tra**

```bash
npm run check-env
```

**Bước 4: Generate Prisma Client**

```bash
npm run db:generate
npm run db:push
```

---

## ❌ Lỗi: "Can't reach database server at localhost:5432"

### Nguyên nhân
PostgreSQL chưa được cài đặt hoặc chưa chạy.

### Giải pháp

**Kiểm tra PostgreSQL đã cài đặt chưa:**

```bash
psql --version
```

Nếu chưa có, cài đặt:

**Windows:**
- Download: https://www.postgresql.org/download/windows/
- Cài đặt và nhớ password

**macOS:**
```bash
brew install postgresql@16
brew services start postgresql@16
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Kiểm tra PostgreSQL đang chạy:**

```bash
pg_isready
```

Nếu không chạy:

**macOS:**
```bash
brew services start postgresql@16
```

**Linux:**
```bash
sudo systemctl start postgresql
```

**Windows:**
- Mở Services (services.msc)
- Tìm "postgresql-x64-16"
- Click Start

---

## ❌ Lỗi: "Database 'nhanh_shopify_sync' does not exist"

### Giải pháp

**Tạo database:**

```bash
createdb -U postgres nhanh_shopify_sync
```

Hoặc qua psql:

```bash
psql -U postgres
```

```sql
CREATE DATABASE nhanh_shopify_sync;
\q
```

**Sau đó chạy:**

```bash
npm run db:push
```

---

## ❌ Lỗi: "password authentication failed for user postgres"

### Giải pháp

**Option 1: Sửa password trong .env.local**

Mở `.env.local` và sửa password:

```env
DATABASE_URL="postgresql://postgres:correct_password@localhost:5432/nhanh_shopify_sync?schema=public"
```

**Option 2: Reset password PostgreSQL**

**macOS/Linux:**
```bash
sudo -u postgres psql
```

```sql
ALTER USER postgres PASSWORD 'new_password';
\q
```

**Windows:**
Mở psql as Administrator:
```sql
ALTER USER postgres PASSWORD 'new_password';
\q
```

Sau đó cập nhật `.env.local` với password mới.

---

## ❌ Lỗi: "Prisma Client not generated"

### Giải pháp

```bash
npm run db:generate
```

Nếu vẫn lỗi:

```bash
# Xóa node_modules và reinstall
rm -rf node_modules
npm install
npm run db:generate
```

---

## ❌ Lỗi: "Port 5432 is already in use"

### Giải pháp

**Option 1: Kill process đang dùng port**

**Windows:**
```cmd
netstat -ano | findstr :5432
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -i :5432
kill -9 <PID>
```

**Option 2: Đổi port trong DATABASE_URL**

```env
DATABASE_URL="postgresql://postgres:password@localhost:5433/nhanh_shopify_sync?schema=public"
```

---

## ❌ Lỗi khi chạy npm run db:push

### Lỗi: "Schema validation error"

**Giải pháp:**

```bash
# Format schema
npx prisma format

# Validate
npx prisma validate

# Push lại
npm run db:push
```

### Lỗi: "Migration failed"

**Giải pháp:**

```bash
# Reset database (WARNING: xóa tất cả data)
npx prisma migrate reset --force

# Push schema
npm run db:push

# Seed lại data
npm run db:seed
```

---

## ❌ Lỗi: "Module not found: Can't resolve '@prisma/client'"

### Giải pháp

```bash
npm install @prisma/client
npm run db:generate
```

---

## ❌ Lỗi: "Invalid `prisma.xxx.findMany()` invocation"

### Nguyên nhân
Prisma Client chưa được generate sau khi thay đổi schema.

### Giải pháp

```bash
npm run db:generate
```

Restart dev server:
```bash
# Ctrl+C để stop
npm run dev
```

---

## ❌ Lỗi: "ECONNREFUSED" khi gọi API

### Nguyên nhân
- API keys chưa được cấu hình
- Nhanh.vn/Shopify API không accessible

### Giải pháp

**Kiểm tra .env.local:**

```bash
npm run check-env
```

**Test connection:**

```bash
# Test Nhanh.vn API
curl -X POST https://open.nhanh.vn/api/customer/search \
  -d "storeId=YOUR_STORE_ID&data={}&checksum=..."

# Test Shopify API
curl -X GET "https://YOUR_STORE.myshopify.com/admin/api/2024-01/customers.json" \
  -H "X-Shopify-Access-Token: YOUR_TOKEN"
```

---

## ❌ Lỗi: "Too many connections" (PostgreSQL)

### Giải pháp

**Option 1: Tăng max_connections**

Edit `postgresql.conf`:
```
max_connections = 100
```

Restart PostgreSQL.

**Option 2: Sử dụng connection pooling**

Trong `.env.local`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public&connection_limit=10&pool_timeout=20"
```

**Option 3: Close unused connections**

```sql
-- Xem connections
SELECT * FROM pg_stat_activity;

-- Kill idle connections
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle' 
AND datname = 'nhanh_shopify_sync';
```

---

## ❌ Lỗi: "Out of memory" khi đồng bộ hàng loạt

### Giải pháp

**Giảm batch size:**

Trong code, thay vì đồng bộ tất cả cùng lúc:

```typescript
// Đồng bộ từng batch nhỏ
const batchSize = 10;
for (let i = 0; i < customerIds.length; i += batchSize) {
  const batch = customerIds.slice(i, i + batchSize);
  await syncService.syncBatch(batch);
}
```

---

## ❌ Lỗi: "CORS error" khi gọi API

### Giải pháp

Đảm bảo gọi API từ server-side (API routes) chứ không phải client-side.

**Đúng:**
```typescript
// In API route: src/app/api/xxx/route.ts
export async function POST(request: NextRequest) {
  const result = await nhanhClient.getCustomers();
  return NextResponse.json(result);
}
```

**Sai:**
```typescript
// In client component
const customers = await nhanhClient.getCustomers(); // ❌ CORS error
```

---

## 🔍 Debug Tips

### 1. Enable Prisma Query Logging

Trong `src/lib/db.ts`:

```typescript
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});
```

### 2. Check PostgreSQL Logs

**macOS:**
```bash
tail -f /usr/local/var/log/postgresql@16.log
```

**Linux:**
```bash
sudo tail -f /var/log/postgresql/postgresql-16-main.log
```

**Windows:**
Check Event Viewer hoặc pgAdmin logs

### 3. Use Prisma Studio

```bash
npm run db:studio
```

Xem data trực tiếp tại http://localhost:5555

### 4. Check Environment Variables

```bash
npm run check-env
```

### 5. Test Database Connection

```bash
psql -U postgres -d nhanh_shopify_sync -c "SELECT 1;"
```

---

## 🆘 Vẫn gặp lỗi?

### 1. Clean Install

```bash
# Xóa tất cả
rm -rf node_modules
rm -rf .next
rm package-lock.json

# Install lại
npm install
npm run db:generate
npm run db:push
```

### 2. Reset Database

```bash
# WARNING: Xóa tất cả data
npx prisma migrate reset --force
npm run db:push
npm run db:seed
```

### 3. Check Logs

- Terminal logs (npm run dev)
- Browser console (F12)
- PostgreSQL logs
- Prisma Studio

### 4. Xem Documentation

- [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)
- [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- [POSTGRESQL_INTEGRATION.md](./POSTGRESQL_INTEGRATION.md)

---

## 📞 Support Checklist

Trước khi hỏi support, hãy cung cấp:

- [ ] Output của `npm run check-env`
- [ ] Output của `pg_isready`
- [ ] Output của `psql --version`
- [ ] Output của `node --version`
- [ ] Error message đầy đủ
- [ ] Screenshot nếu có
- [ ] Đã thử các giải pháp trong file này chưa

---

✅ Sau khi fix xong, chạy:

```bash
npm run check-env
npm run db:generate
npm run db:push
npm run dev
```
