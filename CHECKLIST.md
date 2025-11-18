# ✅ Setup Checklist

## 📋 Pre-Setup

- [ ] Node.js 18+ đã cài đặt (`node --version`)
- [ ] npm hoạt động (`npm --version`)
- [ ] Git đã cài đặt (nếu clone từ repo)
- [ ] Text editor sẵn sàng (VS Code, etc.)

---

## 🗄️ PostgreSQL Setup

- [ ] PostgreSQL đã cài đặt (`psql --version`)
- [ ] PostgreSQL đang chạy (`pg_isready`)
- [ ] Database `nhanh_shopify_sync` đã tạo
- [ ] Biết password của user `postgres`

**Nếu chưa:**
```bash
# macOS
brew install postgresql@16
brew services start postgresql@16

# Linux
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Download từ postgresql.org
```

---

## 📦 Project Setup

- [ ] Clone/download project
- [ ] `cd` vào project folder
- [ ] Chạy `npm install`
- [ ] Không có error trong install

---

## ⚙️ Configuration

- [ ] File `.env.local` đã tạo
- [ ] `DATABASE_URL` đã điền
- [ ] `NHANH_STORE_ID` đã điền
- [ ] `NHANH_API_KEY` đã điền
- [ ] `SHOPIFY_STORE_URL` đã điền
- [ ] `SHOPIFY_ACCESS_TOKEN` đã điền
- [ ] Chạy `npm run check-env` → Tất cả ✅

---

## 🔧 Database Setup

- [ ] Chạy `npm run db:generate` thành công
- [ ] Chạy `npm run db:push` thành công
- [ ] (Optional) Chạy `npm run db:seed` thành công
- [ ] Không có error

---

## 🚀 Run Application

- [ ] Chạy `npm run dev`
- [ ] Không có error trong terminal
- [ ] Mở http://localhost:3000
- [ ] Website hiển thị không lỗi
- [ ] Có thể navigate giữa các pages

---

## ✨ Feature Testing

### Customer Page
- [ ] Truy cập http://localhost:3000/customers
- [ ] Thấy danh sách khách hàng (hoặc empty state)
- [ ] Click nút "Đồng bộ" hoạt động
- [ ] Click nút "Mapping" mở modal
- [ ] Modal search hoạt động

### Dashboard
- [ ] Truy cập http://localhost:3000/sync-dashboard
- [ ] Thấy statistics cards
- [ ] Số liệu hiển thị đúng

### Prisma Studio
- [ ] Chạy `npm run db:studio`
- [ ] Mở http://localhost:5555
- [ ] Thấy 5 tables
- [ ] Có thể xem data

---

## 🔍 Verification

### Environment
```bash
npm run check-env
```
**Expected:** Tất cả ✅

### Database
```bash
pg_isready
```
**Expected:** `accepting connections`

### Application
```bash
npm run dev
```
**Expected:** `Ready in XXXms`

---

## 📚 Documentation Read

- [ ] Đọc [START_HERE.md](./START_HERE.md)
- [ ] Đọc [README.md](./README.md)
- [ ] Bookmark [FIX_ERRORS.md](./FIX_ERRORS.md)
- [ ] Bookmark [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)

---

## 🎯 First Sync Test

- [ ] Vào `/customers`
- [ ] Click "Đồng bộ" trên một khách hàng
- [ ] Xem kết quả (success/failed)
- [ ] Check trong Prisma Studio
- [ ] Thấy SyncLog mới
- [ ] Thấy CustomerMapping (nếu success)

---

## 🐛 Troubleshooting

Nếu gặp lỗi:

### "DATABASE_URL not found"
- [ ] Check file `.env.local` tồn tại
- [ ] Check DATABASE_URL có trong file
- [ ] Restart terminal
- [ ] Chạy lại `npm run db:generate`

### "Can't reach database"
- [ ] Check PostgreSQL đang chạy: `pg_isready`
- [ ] Check password trong DATABASE_URL
- [ ] Check port 5432 available

### "Prisma Client not generated"
- [ ] Chạy `npm run db:generate`
- [ ] Restart dev server

### Lỗi khác
- [ ] Xem [FIX_ERRORS.md](./FIX_ERRORS.md)
- [ ] Check terminal logs
- [ ] Check browser console (F12)

---

## 🎉 Success Criteria

Bạn đã setup thành công khi:

- ✅ `npm run check-env` → All green
- ✅ `npm run dev` → No errors
- ✅ http://localhost:3000 → Website loads
- ✅ http://localhost:3000/customers → Page loads
- ✅ http://localhost:3000/sync-dashboard → Stats show
- ✅ `npm run db:studio` → Database visible
- ✅ Can sync a customer successfully

---

## 📝 Notes

### Useful Commands
```bash
# Check everything
npm run check-env && pg_isready && npm run dev

# Reset database
npx prisma migrate reset --force

# View database
npm run db:studio

# Seed demo data
npm run db:seed
```

### Important Files
- `.env.local` - Configuration (DO NOT COMMIT)
- `prisma/schema.prisma` - Database schema
- `src/lib/sync.ts` - Sync logic
- `src/app/(admin)/customers/page.tsx` - Customer page

### Ports Used
- `3000` - Next.js app
- `5432` - PostgreSQL
- `5555` - Prisma Studio

---

## 🚀 Next Steps After Setup

1. **Test sync functionality**
   - Đồng bộ vài khách hàng
   - Xem logs trong database
   - Check Shopify metafields

2. **Explore features**
   - Try manual mapping
   - View sync history
   - Check statistics

3. **Read documentation**
   - [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md)
   - [FEATURES.md](./FEATURES.md)
   - [POSTGRESQL_INTEGRATION.md](./POSTGRESQL_INTEGRATION.md)

4. **Setup webhook** (Optional)
   - Configure on Nhanh.vn
   - Test webhook events
   - Monitor in database

5. **Production deployment** (When ready)
   - Setup cloud database
   - Deploy to Vercel/Railway
   - Configure environment variables

---

## ✅ Final Checklist

- [ ] All setup steps completed
- [ ] Application running without errors
- [ ] Can access all pages
- [ ] Can sync customers
- [ ] Database working
- [ ] Documentation read
- [ ] Know where to find help

---

**🎉 Congratulations! You're ready to use the system!**

If you checked all boxes above, you're good to go! 🚀

Need help? Check [FIX_ERRORS.md](./FIX_ERRORS.md) or [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)
