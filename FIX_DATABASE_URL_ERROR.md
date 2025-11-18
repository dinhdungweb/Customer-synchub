# 🔧 Fix: DATABASE_URL Error

## ❌ Lỗi đầy đủ:

```
Error: Prisma schema validation - (get-config wasm)
Error code: P1012
error: Environment variable not found: DATABASE_URL.
  -->  prisma\schema.prisma:9
   |
 8 |   provider = "postgresql"
 9 |   url      = env("DATABASE_URL")
   |
```

---

## 🎯 Nguyên nhân:

Prisma không tìm thấy biến môi trường `DATABASE_URL` vì:
1. File `.env.local` chưa được tạo
2. Hoặc DATABASE_URL chưa được set trong file đó

---

## ✅ Giải pháp (Chọn 1 trong 3):

### 🚀 Solution 1: Tự động (Nhanh nhất)

```bash
npm run create-env
```

Script sẽ hỏi thông tin và tự động tạo `.env.local`

---

### 📝 Solution 2: Copy từ template

**Windows (Command Prompt):**
```cmd
copy .env .env.local
```

**Windows (PowerShell):**
```powershell
Copy-Item .env .env.local
```

**macOS/Linux:**
```bash
cp .env .env.local
```

**Sau đó edit `.env.local`:**

Mở file và thay đổi dòng này:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"
```

Thay `password` bằng password PostgreSQL của bạn:
```env
DATABASE_URL="postgresql://postgres:mypassword123@localhost:5432/nhanh_shopify_sync?schema=public"
```

---

### ✍️ Solution 3: Tạo thủ công

Tạo file `.env.local` với nội dung:

```env
# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/nhanh_shopify_sync?schema=public"

# Nhanh.vn API
NHANH_API_URL=https://open.nhanh.vn
NHANH_STORE_ID=your_store_id
NHANH_API_KEY=your_api_key

# Shopify API
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
```

**Thay thế:**
- `YOUR_PASSWORD` → Password PostgreSQL của bạn
- `your_store_id` → Nhanh.vn Store ID
- `your_api_key` → Nhanh.vn API Key
- `your-store` → Shopify store name
- `your_access_token` → Shopify access token

---

## 🔍 Không biết PostgreSQL password?

### Thử các password phổ biến:
- `postgres`
- `admin`
- `root`
- Password bạn đã set khi cài PostgreSQL

### Test password:
```bash
psql -U postgres -c "SELECT 1;"
```

Nếu thành công → Password đúng!

### Reset password nếu quên:

**macOS/Linux:**
```bash
sudo -u postgres psql
```

```sql
ALTER USER postgres PASSWORD 'newpassword';
\q
```

**Windows:**
1. Mở pgAdmin 4
2. Right-click `postgres` user
3. Properties → Definition
4. Nhập password mới
5. Save

---

## ✅ Sau khi tạo .env.local:

### 1. Kiểm tra cấu hình:
```bash
npm run check-env
```

**Expected output:**
```
✅ File .env.local tồn tại
✅ DATABASE_URL: PostgreSQL connection string
✅ NHANH_STORE_ID: Nhanh.vn Store ID
...
```

### 2. Generate Prisma Client:
```bash
npm run db:generate
```

### 3. Push schema to database:
```bash
npm run db:push
```

### 4. Run application:
```bash
npm run dev
```

---

## 🐛 Vẫn gặp lỗi?

### Lỗi: "Can't reach database server"

**Kiểm tra PostgreSQL đang chạy:**
```bash
pg_isready
```

**Nếu không chạy:**

macOS:
```bash
brew services start postgresql@16
```

Linux:
```bash
sudo systemctl start postgresql
```

Windows:
- Services → postgresql → Start

---

### Lỗi: "Database does not exist"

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

---

### Lỗi: "password authentication failed"

**Password sai!** Thử:

1. Check password trong `.env.local`
2. Test với psql: `psql -U postgres`
3. Reset password (xem hướng dẫn trên)

---

## 📋 Checklist hoàn chỉnh:

- [ ] File `.env.local` đã tạo
- [ ] DATABASE_URL có password đúng
- [ ] PostgreSQL đang chạy (`pg_isready`)
- [ ] Database `nhanh_shopify_sync` đã tạo
- [ ] `npm run check-env` → All ✅
- [ ] `npm run db:generate` → Success
- [ ] `npm run db:push` → Success
- [ ] `npm run dev` → No errors

---

## 🎯 Quick Commands:

```bash
# Full setup từ đầu
cp .env .env.local
# Edit .env.local với password đúng
npm run check-env
npm run db:generate
npm run db:push
npm run dev
```

---

## 💡 Tips:

### Xem file .env.local:
```bash
# Windows
type .env.local

# macOS/Linux
cat .env.local
```

### Test database connection:
```bash
psql -U postgres -d nhanh_shopify_sync -c "SELECT 1;"
```

### View Prisma logs:
```bash
# Set in .env.local
DEBUG=prisma:*
```

---

## 📞 Cần thêm giúp đỡ?

- [QUICK_FIX.md](./QUICK_FIX.md) - Quick fix guide
- [FIX_ERRORS.md](./FIX_ERRORS.md) - All errors
- [START_HERE.md](./START_HERE.md) - Setup guide
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - PostgreSQL guide

---

## ✅ Success!

Khi thấy:
```
✅ Environment setup is complete!
```

Bạn đã fix xong! 🎉

Tiếp tục với:
```bash
npm run dev
```
