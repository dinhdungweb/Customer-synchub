# ⚡ FIX NGAY LẬP TỨC

## 🎯 Bạn đang gặp lỗi DATABASE_URL?

### ✅ Fix trong 30 giây:

#### Windows:
```cmd
copy .env .env.local
notepad .env.local
```

Trong notepad, tìm dòng:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"
```

Thay `password` bằng password PostgreSQL của bạn, ví dụ:
```
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/nhanh_shopify_sync?schema=public"
```

Save và đóng notepad.

Chạy:
```cmd
npm run db:push
```

---

#### macOS/Linux:
```bash
cp .env .env.local
nano .env.local
```

Tìm dòng:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"
```

Thay `password` bằng password PostgreSQL của bạn.

Save (Ctrl+O, Enter) và Exit (Ctrl+X).

Chạy:
```bash
npm run db:push
```

---

## 🤔 Không biết password PostgreSQL?

### Thử các password này:
1. `postgres`
2. `admin`
3. `root`
4. Password bạn nhập khi cài PostgreSQL

### Test password:
```bash
psql -U postgres -c "SELECT 1;"
```

Nếu thành công → Dùng password đó!

---

## 🚀 Hoặc dùng script tự động:

```bash
npm run create-env
```

Script sẽ hỏi password và tự động tạo file `.env.local`

---

## ✅ Sau khi fix:

```bash
npm run check-env
npm run db:generate
npm run db:push
npm run dev
```

---

## 📞 Vẫn lỗi?

Xem: [FIX_DATABASE_URL_ERROR.md](./FIX_DATABASE_URL_ERROR.md)
