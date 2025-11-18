# Hệ thống đồng bộ khách hàng Nhanh.vn - Shopify

## Tổng quan

Hệ thống này cho phép đồng bộ thông tin tổng tiền chi tiêu của khách hàng từ Nhanh.vn sang Shopify, bao gồm:

- ✅ Đồng bộ thủ công qua API
- ✅ Giao diện quản lý khách hàng với bảng dữ liệu
- ✅ Chức năng mapping thủ công khách hàng
- ✅ Đồng bộ tự động qua Webhook

## Cấu trúc dự án

```
src/
├── app/(admin)/
│   ├── api/
│   │   ├── nhanh/
│   │   │   ├── customers/route.ts      # API lấy danh sách khách hàng Nhanh
│   │   │   └── webhook/route.ts        # Webhook nhận sự kiện từ Nhanh
│   │   └── shopify/
│   │       ├── customers/route.ts      # API tìm kiếm khách hàng Shopify
│   │       └── sync/route.ts           # API đồng bộ dữ liệu
│   └── customers/
│       └── page.tsx                    # Trang quản lý khách hàng
├── components/customers/
│   ├── CustomerTable.tsx               # Bảng hiển thị khách hàng
│   ├── MappingModal.tsx                # Modal mapping khách hàng
│   └── SyncButton.tsx                  # Nút đồng bộ
├── lib/
│   ├── nhanh.ts                        # Nhanh.vn API Client
│   ├── shopify.ts                      # Shopify API Client
│   └── sync.ts                         # Logic đồng bộ
└── types/
    └── customer.ts                     # TypeScript types
```

## Cài đặt

### 1. Cấu hình môi trường

Tạo file `.env.local` từ `.env.example`:

```bash
cp .env.example .env.local
```

Cập nhật các biến môi trường:

```env
# Nhanh.vn API Configuration
NHANH_API_URL=https://open.nhanh.vn
NHANH_STORE_ID=your_store_id
NHANH_API_KEY=your_api_key

# Shopify API Configuration
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_access_token
SHOPIFY_API_VERSION=2024-01
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Chạy development server

```bash
npm run dev
```

Truy cập: http://localhost:3000/customers

## Hướng dẫn sử dụng

### 1. Xem danh sách khách hàng

- Truy cập trang `/customers`
- Hệ thống sẽ tự động lấy danh sách khách hàng từ Nhanh.vn
- Hiển thị thông tin: ID, Tên, SĐT, Email, Tổng chi tiêu, Địa chỉ

### 2. Đồng bộ tự động

Mỗi khách hàng có nút **"Đồng bộ"**:

- Click nút để tự động tìm khách hàng tương ứng trên Shopify
- Hệ thống sẽ tìm theo số điện thoại hoặc email
- Nếu tìm thấy, tự động cập nhật tổng tiền chi tiêu vào Shopify metafield

### 3. Mapping thủ công

Nếu không tìm thấy khách hàng tự động:

1. Click nút **"Mapping"** trên dòng khách hàng
2. Modal sẽ hiển thị thông tin khách hàng Nhanh.vn
3. Nhập email hoặc SĐT để tìm kiếm khách hàng Shopify
4. Chọn khách hàng Shopify phù hợp
5. Click **"Xác nhận mapping"** để ghép nối và đồng bộ

### 4. Đồng bộ hàng loạt

- Click nút **"Đồng bộ tất cả"** ở góc trên bên phải
- Hệ thống sẽ đồng bộ tất cả khách hàng trên trang hiện tại

## API Endpoints

### 1. Lấy danh sách khách hàng Nhanh

```
GET /api/nhanh/customers?page=1&pageSize=50
```

### 2. Tìm kiếm khách hàng Shopify

```
GET /api/shopify/customers?query=email:customer@example.com
```

### 3. Đồng bộ một khách hàng

```
POST /api/shopify/sync
Content-Type: application/json

{
  "nhanhCustomerId": "123456",
  "mode": "auto"
}
```

### 4. Đồng bộ với mapping thủ công

```
POST /api/shopify/sync
Content-Type: application/json

{
  "nhanhCustomerId": "123456",
  "shopifyCustomerId": "gid://shopify/Customer/789",
  "mode": "manual"
}
```

### 5. Đồng bộ hàng loạt

```
PUT /api/shopify/sync
Content-Type: application/json

{
  "customerIds": ["123456", "789012", "345678"]
}
```

## Webhook Configuration

### Cấu hình Webhook trên Nhanh.vn

1. Đăng nhập vào Nhanh.vn
2. Vào **Cài đặt** > **Webhook**
3. Thêm webhook URL: `https://your-domain.com/api/nhanh/webhook`
4. Chọn các sự kiện:
   - `customer.updated` - Khi thông tin khách hàng thay đổi
   - `order.created` - Khi có đơn hàng mới
   - `order.updated` - Khi đơn hàng cập nhật

### Webhook Events

Hệ thống tự động xử lý các sự kiện:

- **customer.updated**: Đồng bộ lại thông tin khách hàng
- **order.created**: Cập nhật tổng tiền chi tiêu
- **order.updated**: Cập nhật tổng tiền chi tiêu

## Shopify Metafield

Dữ liệu được lưu vào Shopify metafield:

- **Namespace**: `nhanh`
- **Key**: `total_spent`
- **Type**: `number_decimal`
- **Value**: Tổng tiền đã chi tiêu từ Nhanh.vn

### Truy cập metafield trong Shopify

```graphql
query {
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

## Xử lý lỗi

### Lỗi thường gặp

1. **"Không tìm thấy khách hàng trên Nhanh.vn"**
   - Kiểm tra ID khách hàng
   - Kiểm tra API key Nhanh.vn

2. **"Không tìm thấy khách hàng tương ứng trên Shopify"**
   - Sử dụng chức năng mapping thủ công
   - Kiểm tra số điện thoại/email có khớp không

3. **"Invalid signature"** (Webhook)
   - Kiểm tra NHANH_API_KEY trong .env
   - Đảm bảo webhook signature đúng

4. **"Shopify API Error"**
   - Kiểm tra SHOPIFY_ACCESS_TOKEN
   - Đảm bảo token có quyền đọc/ghi customer và metafield

## Bảo mật

- ✅ Webhook signature verification
- ✅ API key authentication
- ✅ Environment variables cho sensitive data
- ✅ HTTPS required cho production

## Development

### Chạy tests

```bash
npm test
```

### Build production

```bash
npm run build
npm start
```

## Troubleshooting

### Debug mode

Thêm vào `.env.local`:

```env
NODE_ENV=development
DEBUG=true
```

### Xem logs

```bash
# Development
npm run dev

# Production
pm2 logs
```

## Roadmap

- [ ] Thêm queue system cho đồng bộ hàng loạt
- [ ] Lưu lịch sử đồng bộ
- [ ] Dashboard thống kê
- [ ] Export/Import mapping
- [ ] Retry mechanism cho failed syncs
- [ ] Real-time sync status

## Support

Nếu gặp vấn đề, vui lòng:

1. Kiểm tra logs
2. Xem lại cấu hình .env
3. Đảm bảo API keys hợp lệ
4. Kiểm tra network connectivity

## License

MIT
