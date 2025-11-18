# ⚡ Quick Fix - DATABASE_URL Error

## ❌ Lỗi bạn đang gặp:

```
Error: Environment variable not found: DATABASE_URL.
```

## ✅ Giải pháp nhanh (2 phút):

### Bước 1: Tạo file .env.local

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

### Bước 2: Chỉnh sửa .env.local

Mở file `.env.local` và **thay đổi dòng này:**

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"
```

**Thay `password` bằng password PostgreSQL thực của bạn!**

Ví dụ:
```env
DATABASE_URL="postgresql://postgres:mypassword123@localhost:5432/nhanh_shopify_sync?schema=public"
```

### Bước 3: Chạy lại

```bash
npm run db:push
```

---

## 🔍 Nếu không biết password PostgreSQL:

### Option 1: Dùng password mặc định

Thử các password phổ biến:
- `postgres`
- `admin`
- `root`
- Password bạn đã set khi cài PostgreSQL

### Option 2: Reset password

**macOS/Linux:**
```bash
sudo -u postgres psql
```

```sql
ALTER USER postgres PASSWORD 'newpassword';
\q
```

**Windows:**
1. Mở pgAdmin
2. Right-click user `postgres`
3. Properties → Definition
4. Set new password

### Option 3: Không dùng password (local only)

```env
DATABASE_URL="postgresql://postgres@localhost:5432/nhanh_shopify_sync?schema=public"
```

---

## 🎯 Checklist nhanh:

- [ ] File `.env.local` đã tạo
- [ ] DATABASE_URL đã có password đúng
- [ ] PostgreSQL đang chạy (`pg_isready`)
- [ ] Database đã tạo (`createdb nhanh_shopify_sync`)
- [ ] Chạy `npm run db:push` thành công

---

## 🚀 Sau khi fix:

```bash
# 1. Generate Prisma Client
npm run db:generate

# 2. Push schema
npm run db:push

# 3. (Optional) Seed data
npm run db:seed

# 4. Run app
npm run dev
```

---

## ❓ Vẫn lỗi?

### Kiểm tra PostgreSQL đang chạy:

```bash
pg_isready
```

**Nếu không chạy:**

**macOS:**
```bash
brew services start postgresql@16
```

**Linux:**
```bash
sudo systemctl start postgresql
```

**Windows:**
- Mở Services (Win+R → services.msc)
- Tìm "postgresql"
- Click Start

### Kiểm tra database tồn tại:

```bash
psql -U postgres -l
```

**Nếu không thấy `nhanh_shopify_sync`:**

```bash
createdb -U postgres nhanh_shopify_sync
```

---

## 💡 Tips:

### Test connection:
```bash
psql -U postgres -d nhanh_shopify_sync -c "SELECT 1;"
```

### View all environment variables:
```bash
npm run check-env
```

---

## 📞 Cần thêm giúp đỡ?

Xem: [FIX_ERRORS.md](./FIX_ERRORS.md#-lỗi-environment-variable-not-found-database_url)
