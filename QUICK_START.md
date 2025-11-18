# Quick Start - Hệ thống đồng bộ Nhanh.vn & Shopify

## Bước 1: Cấu hình API Keys

### Lấy API Credentials từ Nhanh.vn (v3.0)

**Chi tiết:** Xem [NHANH_API_V3_SETUP.md](./NHANH_API_V3_SETUP.md)

**Tóm tắt:**
1. Tạo app tại https://open.nhanh.vn/apps
2. Lấy App ID và App Secret
3. Đăng nhập cấp quyền: `https://nhanh.vn/app/login?appId=YOUR_APP_ID`
4. Lấy Authorization Code từ callback URL
5. Đổi code lấy Access Token
6. Lưu App ID, Business ID, Access Token

### Lấy Access Token từ Shopify

1. Đăng nhập Shopify Admin
2. Vào **Settings** > **Apps and sales channels** > **Develop apps**
3. Click **Create an app**
4. Đặt tên app (ví dụ: "Nhanh Sync")
5. Vào tab **Configuration**
6. Trong **Admin API access scopes**, chọn:
   - `read_customers`
   - `write_customers`
   - `read_customer_metafields`
   - `write_customer_metafields`
7. Click **Save**
8. Vào tab **API credentials**
9. Click **Install app**
10. Copy **Admin API access token**

## Bước 2: Cấu hình môi trường

Tạo file `.env.local`:

```env
# Nhanh.vn
NHANH_API_URL=https://open.nhanh.vn
NHANH_STORE_ID=your_store_id_here
NHANH_API_KEY=your_api_key_here

# Shopify
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
SHOPIFY_API_VERSION=2024-01
```

## Bước 3: Cài đặt và chạy

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

## Bước 4: Truy cập ứng dụng

Mở trình duyệt: http://localhost:3000/customers

## Bước 5: Sử dụng

### Đồng bộ tự động
1. Click nút **"Đồng bộ"** bên cạnh khách hàng
2. Hệ thống tự động tìm và cập nhật

### Mapping thủ công
1. Click nút **"Mapping"**
2. Tìm kiếm khách hàng Shopify
3. Chọn và xác nhận

### Đồng bộ hàng loạt
1. Click **"Đồng bộ tất cả"** ở góc trên
2. Chờ hệ thống xử lý

## Bước 6: Cấu hình Webhook (Tùy chọn)

### Trên Nhanh.vn

1. Vào **Cài đặt** > **Webhook**
2. Thêm URL: `https://your-domain.com/api/nhanh/webhook`
3. Chọn events:
   - customer.updated
   - order.created
   - order.updated
4. Lưu cấu hình

### Deploy lên production

```bash
# Build
npm run build

# Start
npm start
```

Hoặc deploy lên Vercel:

```bash
vercel deploy
```

## Kiểm tra kết quả

### Trên Shopify Admin

1. Vào **Customers**
2. Chọn một khách hàng đã đồng bộ
3. Scroll xuống phần **Metafields**
4. Tìm namespace `nhanh` với key `total_spent`

### Qua GraphQL

```graphql
{
  customer(id: "gid://shopify/Customer/123") {
    metafields(namespace: "nhanh", first: 10) {
      edges {
        node {
          key
          value
        }
      }
    }
  }
}
```

## Troubleshooting

### Lỗi "Invalid API Key"
- Kiểm tra lại NHANH_API_KEY và NHANH_STORE_ID
- Đảm bảo không có khoảng trắng thừa

### Lỗi "Shopify API Error"
- Kiểm tra SHOPIFY_ACCESS_TOKEN
- Đảm bảo app có đủ permissions
- Kiểm tra SHOPIFY_STORE_URL đúng format

### Không tìm thấy khách hàng
- Kiểm tra số điện thoại/email có khớp không
- Thử dùng mapping thủ công
- Kiểm tra khách hàng có tồn tại trên cả 2 hệ thống

## Hỗ trợ

Xem thêm tài liệu chi tiết: [CUSTOMER_SYNC_README.md](./CUSTOMER_SYNC_README.md)
