# 🚀 Hệ thống đồng bộ Nhanh.vn & Shopify

Hệ thống đồng bộ tự động thông tin khách hàng và tổng tiền chi tiêu giữa Nhanh.vn và Shopify, được xây dựng với Next.js 16, React 19, TypeScript, PostgreSQL và Prisma ORM.

![Next.js](https://img.shields.io/badge/Next.js-16.0-black)
![React](https://img.shields.io/badge/React-19.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![Prisma](https://img.shields.io/badge/Prisma-6.1-green)

## ✨ Tính năng

### 🔄 Đồng bộ dữ liệu
- ✅ **Đồng bộ thủ công** - Đồng bộ từng khách hàng hoặc hàng loạt
- ✅ **Đồng bộ tự động** - Tự động tìm và ghép nối khách hàng
- ✅ **Mapping thủ công** - Ghép nối khách hàng thủ công qua UI
- ✅ **Webhook** - Tự động đồng bộ khi có thay đổi từ Nhanh.vn

### 💾 Database (PostgreSQL)
- ✅ **Customer Mappings** - Lưu trữ ghép nối khách hàng
- ✅ **Sync Logs** - Lịch sử đồng bộ chi tiết với retry mechanism
- ✅ **Webhook Events** - Tracking tất cả webhook events
- ✅ **Statistics** - Thống kê và báo cáo chi tiết

### 📊 Dashboard & UI
- ✅ **Customer Management** - Quản lý danh sách khách hàng
- ✅ **Sync Dashboard** - Thống kê tổng quan
- ✅ **Sync History** - Xem lịch sử đồng bộ
- ✅ **Dark Mode** - Hỗ trợ giao diện tối
- ✅ **Responsive** - Tương thích mọi thiết bị

## 🎯 Quick Start

### Yêu cầu hệ thống
- Node.js 18.x trở lên (khuyến nghị 20.x)
- PostgreSQL 14.x trở lên (khuyến nghị 16.x)
- npm hoặc yarn

### Cài đặt nhanh (3 bước)

#### 1️⃣ Clone và install
```bash
git clone <repository-url>
cd <project-folder>
npm install
```

#### 2️⃣ Setup database

**Tự động (Khuyến nghị):**

Windows:
```cmd
scripts\setup-db.bat
```

macOS/Linux:
```bash
chmod +x scripts/setup-db.sh
./scripts/setup-db.sh
```

**Thủ công:**
```bash
# Tạo database
createdb -U postgres nhanh_shopify_sync

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local và điền thông tin
# Sau đó chạy:
npm run setup
```

#### 3️⃣ Chạy ứng dụng
```bash
npm run dev
```

Truy cập: http://localhost:3000

## 📖 Documentation

### Hướng dẫn chi tiết
- 📘 [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - Hướng dẫn setup từng bước
- 📗 [QUICK_START.md](./QUICK_START.md) - Quick start guide
- 📙 [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Setup PostgreSQL chi tiết
- 📕 [POSTGRESQL_INTEGRATION.md](./POSTGRESQL_INTEGRATION.md) - Chi tiết database integration

### Tài liệu tính năng
- 📄 [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md) - Hướng dẫn đồng bộ
- 📄 [FEATURES.md](./FEATURES.md) - Danh sách tính năng đầy đủ

## 🔧 Configuration

### Environment Variables

Tạo file `.env.local`:

```env
# Database (Required)
DATABASE_URL="postgresql://postgres:password@localhost:5432/nhanh_shopify_sync?schema=public"

# Nhanh.vn API v3.0
NHANH_API_URL=https://pos.open.nhanh.vn
NHANH_APP_ID=your_app_id
NHANH_BUSINESS_ID=your_business_id
NHANH_ACCESS_TOKEN=your_access_token

# Shopify API
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
```

**Lấy Nhanh.vn credentials:** Xem [NHANH_API_V3_SETUP.md](./NHANH_API_V3_SETUP.md)

### Kiểm tra cấu hình

```bash
npm run check-env
```

## 📁 Cấu trúc dự án

```
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Demo data
├── scripts/
│   ├── setup-db.sh           # Setup script (macOS/Linux)
│   ├── setup-db.bat          # Setup script (Windows)
│   └── check-env.js          # Environment checker
├── src/
│   ├── app/(admin)/
│   │   ├── api/              # API routes
│   │   ├── customers/        # Customer management page
│   │   └── sync-dashboard/   # Statistics dashboard
│   ├── components/
│   │   └── customers/        # Customer components
│   ├── lib/
│   │   ├── database/         # Database services
│   │   ├── nhanh.ts          # Nhanh.vn API client
│   │   ├── shopify.ts        # Shopify API client
│   │   └── sync.ts           # Sync logic
│   └── types/
│       └── customer.ts       # TypeScript types
└── docs/                     # Documentation
```

## 🎮 Sử dụng

### 1. Quản lý khách hàng

Truy cập: http://localhost:3000/customers

- Xem danh sách khách hàng từ Nhanh.vn
- Đồng bộ từng khách hàng
- Mapping thủ công
- Đồng bộ hàng loạt

### 2. Dashboard thống kê

Truy cập: http://localhost:3000/sync-dashboard

- Tổng số lần đồng bộ
- Tỷ lệ thành công/thất bại
- Thống kê mapping
- Webhook statistics

### 3. Prisma Studio

```bash
npm run db:studio
```

Truy cập: http://localhost:5555

- Xem và edit database trực tiếp
- Debug data
- Run queries

## 🛠️ Commands

### Development
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run linter
```

### Database
```bash
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed demo data
```

### Setup
```bash
npm run check-env    # Check environment variables
npm run setup        # Full setup (check-env + db:generate + db:push)
```

## 🔌 API Endpoints

### Customers
```bash
GET  /api/nhanh/customers          # Lấy danh sách khách hàng
GET  /api/shopify/customers        # Tìm kiếm khách hàng Shopify
```

### Sync
```bash
POST /api/shopify/sync             # Đồng bộ một khách hàng
PUT  /api/shopify/sync             # Đồng bộ hàng loạt
GET  /api/sync/logs                # Lấy lịch sử đồng bộ
GET  /api/sync/stats               # Lấy thống kê
```

### Mappings
```bash
GET    /api/mappings               # Lấy danh sách mappings
DELETE /api/mappings               # Xóa mapping
```

### Webhook
```bash
POST /api/nhanh/webhook            # Nhận webhook từ Nhanh.vn
```

## 🐛 Troubleshooting

### Lỗi: "DATABASE_URL not found"

**Quick Fix:**
```bash
# Option 1: Tự động
npm run create-env

# Option 2: Thủ công
cp .env .env.local
# Edit .env.local và thay password

# Kiểm tra
npm run check-env
```

Xem chi tiết: [FIX_DATABASE_URL_ERROR.md](./FIX_DATABASE_URL_ERROR.md)

### Lỗi: "Can't reach database server"

```bash
# Kiểm tra PostgreSQL đang chạy
pg_isready

# Nếu không chạy, start lại
# macOS
brew services start postgresql@16

# Linux
sudo systemctl start postgresql

# Windows
# Start từ Services hoặc pgAdmin
```

### Lỗi: "Prisma Client not generated"

```bash
npm run db:generate
```

### Xem thêm troubleshooting

Xem file [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md#troubleshooting)

## 🚀 Production Deployment

### 1. Setup Production Database

Sử dụng cloud database:
- [Supabase](https://supabase.com) (Free tier)
- [Railway](https://railway.app)
- [Neon](https://neon.tech)
- AWS RDS

### 2. Environment Variables

```env
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

### 3. Deploy

```bash
# Build
npm run build

# Run migrations
npx prisma migrate deploy

# Start
npm start
```

Hoặc deploy lên Vercel:
```bash
vercel deploy
```

## 📊 Database Schema

### CustomerMapping
Lưu trữ mapping giữa khách hàng Nhanh.vn và Shopify

### SyncLog
Lịch sử đồng bộ với status tracking và retry mechanism

### WebhookEvent
Tracking tất cả webhook events từ Nhanh.vn

### SystemConfig
Cấu hình hệ thống dạng key-value

### SyncStatistics
Thống kê theo ngày

Xem chi tiết: [prisma/schema.prisma](./prisma/schema.prisma)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

MIT License - see LICENSE file for details

## 🙏 Support

Nếu gặp vấn đề:
1. Xem [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)
2. Check [Troubleshooting](#troubleshooting)
3. Xem logs trong terminal
4. Check Prisma Studio

## 🎯 Roadmap

- [ ] Redis caching
- [ ] Queue system (Bull/BullMQ)
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Data export features
- [ ] Multi-store support

---

Made with ❤️ using Next.js 16, React 19, TypeScript, Tailwind CSS, PostgreSQL & Prisma
