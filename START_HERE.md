# 🎯 BẮT ĐẦU TẠI ĐÂY

Chào mừng bạn đến với hệ thống đồng bộ Nhanh.vn & Shopify! 

Đây là hướng dẫn đơn giản nhất để bắt đầu.

---

## 📋 Checklist

Trước khi bắt đầu, đảm bảo bạn có:

- [ ] Node.js 18+ đã cài đặt
- [ ] PostgreSQL 14+ đã cài đặt
- [ ] Nhanh.vn Store ID và API Key
- [ ] Shopify Store URL và Access Token
- [ ] 15-20 phút thời gian

---

## 🚀 Setup trong 5 bước

### Bước 1: Clone và Install (2 phút)

```bash
# Clone repository
git clone <repository-url>
cd <project-folder>

# Install dependencies
npm install
```

✅ **Kiểm tra:** Chạy `npm --version` để đảm bảo npm hoạt động

---

### Bước 2: Setup PostgreSQL (5 phút)

#### Nếu chưa cài PostgreSQL:

**Windows:**
1. Download: https://www.postgresql.org/download/windows/
2. Cài đặt (nhớ password!)
3. Restart máy nếu cần

**macOS:**
```bash
brew install postgresql@16
brew services start postgresql@16
```

**Linux:**
```bash
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### Tạo database:

```bash
# Chạy script tự động
# Windows:
scripts\setup-db.bat

# macOS/Linux:
chmod +x scripts/setup-db.sh
./scripts/setup-db.sh
```

Hoặc tạo thủ công:
```bash
createdb -U postgres nhanh_shopify_sync
```

✅ **Kiểm tra:** Chạy `pg_isready` để đảm bảo PostgreSQL đang chạy

---

### Bước 3: Cấu hình Environment (3 phút)

#### Tạo file .env.local:

**Option 1: Tự động (Khuyến nghị)**
```bash
npm run create-env
```
Script sẽ hỏi và tự động tạo file .env.local

**Option 2: Thủ công**

Windows:
```cmd
copy .env .env.local
```

macOS/Linux:
```bash
cp .env .env.local
```

#### Chỉnh sửa .env.local:

Mở file `.env.local` bằng text editor và điền:

```env
# 1. Database - Thay your_password bằng password PostgreSQL của bạn
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/nhanh_shopify_sync?schema=public"

# 2. Nhanh.vn - Lấy từ Nhanh.vn > Cài đặt > API
NHANH_STORE_ID=123456
NHANH_API_KEY=abc123xyz...

# 3. Shopify - Lấy từ Shopify Admin > Apps > Develop apps
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
```

#### Kiểm tra cấu hình:

```bash
npm run check-env
```

Nếu thấy ✅ tất cả → OK!  
Nếu thấy ❌ → Sửa lại .env.local

✅ **Kiểm tra:** `npm run check-env` phải hiển thị tất cả ✅

---

### Bước 4: Setup Database Schema (3 phút)

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Seed demo data
npm run db:seed
```

✅ **Kiểm tra:** Không có error message

---

### Bước 5: Chạy ứng dụng (1 phút)

```bash
npm run dev
```

Mở trình duyệt: **http://localhost:3000**

✅ **Kiểm tra:** Website hiển thị không lỗi

---

## 🎉 Xong! Bây giờ làm gì?

### 1. Xem Database (Optional)

```bash
npm run db:studio
```

Mở: http://localhost:5555

### 2. Test đồng bộ

1. Vào: http://localhost:3000/customers
2. Click nút **"Đồng bộ"** hoặc **"Mapping"**
3. Xem kết quả

### 3. Xem Dashboard

Vào: http://localhost:3000/sync-dashboard

---

## ❌ Gặp lỗi?

### Lỗi phổ biến:

**"DATABASE_URL not found"**
→ Xem: [FIX_ERRORS.md](./FIX_ERRORS.md#-lỗi-environment-variable-not-found-database_url)

**"Can't reach database server"**
→ Xem: [FIX_ERRORS.md](./FIX_ERRORS.md#-lỗi-cant-reach-database-server-at-localhost5432)

**"Database does not exist"**
→ Xem: [FIX_ERRORS.md](./FIX_ERRORS.md#-lỗi-database-nhanh_shopify_sync-does-not-exist)

**Lỗi khác?**
→ Xem: [FIX_ERRORS.md](./FIX_ERRORS.md)

---

## 📚 Tài liệu

### Hướng dẫn cơ bản:
- 📘 [README.md](./README.md) - Tổng quan dự án
- 📗 [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - Hướng dẫn chi tiết
- 📙 [FIX_ERRORS.md](./FIX_ERRORS.md) - Fix lỗi thường gặp

### Hướng dẫn nâng cao:
- 📕 [DATABASE_SETUP.md](./DATABASE_SETUP.md) - PostgreSQL chi tiết
- 📄 [POSTGRESQL_INTEGRATION.md](./POSTGRESQL_INTEGRATION.md) - Database integration
- 📄 [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md) - Hướng dẫn đồng bộ

---

## 🎯 Roadmap học tập

### Ngày 1: Setup và làm quen
- [ ] Setup xong hệ thống
- [ ] Chạy được ứng dụng
- [ ] Xem được Prisma Studio
- [ ] Test đồng bộ 1 khách hàng

### Ngày 2: Hiểu cách hoạt động
- [ ] Đọc [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md)
- [ ] Hiểu flow đồng bộ
- [ ] Test mapping thủ công
- [ ] Xem sync logs trong database

### Ngày 3: Tùy chỉnh
- [ ] Đọc code trong `src/lib/sync.ts`
- [ ] Hiểu database schema
- [ ] Tùy chỉnh UI nếu cần
- [ ] Setup webhook

### Ngày 4: Production
- [ ] Setup cloud database
- [ ] Deploy lên Vercel/Railway
- [ ] Test production
- [ ] Monitor logs

---

## 💡 Tips

### Development
```bash
# Terminal 1: Run app
npm run dev

# Terminal 2: Watch database
npm run db:studio

# Terminal 3: Check logs
tail -f .next/server.log
```

### Shortcuts
```bash
# Full setup từ đầu
npm install && npm run setup && npm run db:seed

# Reset và setup lại
npx prisma migrate reset --force && npm run db:push && npm run db:seed

# Check everything
npm run check-env && pg_isready && npm run dev
```

---

## 🆘 Cần giúp đỡ?

### Trước khi hỏi:
1. ✅ Đã đọc [FIX_ERRORS.md](./FIX_ERRORS.md)
2. ✅ Đã chạy `npm run check-env`
3. ✅ Đã check PostgreSQL đang chạy
4. ✅ Đã xem logs trong terminal

### Khi hỏi, cung cấp:
- Output của `npm run check-env`
- Output của `pg_isready`
- Error message đầy đủ
- Screenshot nếu có

---

## ✅ Checklist hoàn thành

Sau khi setup xong, bạn nên có:

- [ ] PostgreSQL đang chạy
- [ ] Database `nhanh_shopify_sync` đã tạo
- [ ] File `.env.local` đã cấu hình đúng
- [ ] `npm run check-env` hiển thị tất cả ✅
- [ ] `npm run dev` chạy không lỗi
- [ ] Truy cập được http://localhost:3000
- [ ] Prisma Studio mở được (http://localhost:5555)
- [ ] Có thể xem customers page
- [ ] Có thể xem sync dashboard

---

🎉 **Chúc mừng! Bạn đã setup xong hệ thống!**

Bây giờ hãy bắt đầu đồng bộ dữ liệu thôi! 🚀
