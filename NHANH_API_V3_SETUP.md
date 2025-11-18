# 🔑 Hướng dẫn lấy Nhanh.vn API v3.0 Credentials

## 📚 Tài liệu API

- **API Documentation**: https://apidocs.nhanh.vn/v3
- **Postman Collection**: https://www.postman.com/nhanh-vn/pos-open-nhanh-vn

---

## 🎯 Credentials cần lấy

Để sử dụng Nhanh.vn API v3.0, bạn cần 3 thông tin:

1. **App ID** - ID của ứng dụng
2. **Business ID** - ID doanh nghiệp trên Nhanh.vn
3. **Access Token** - Token để xác thực API

---

## 📝 Bước 1: Tạo ứng dụng

### 1.1. Truy cập trang Apps

Vào: https://open.nhanh.vn/apps

### 1.2. Tạo ứng dụng mới

1. Click **"Tạo ứng dụng mới"**
2. Điền thông tin:
   - **Tên ứng dụng**: Ví dụ "Shopify Sync"
   - **Mô tả**: Mô tả ngắn gọn về ứng dụng
   - **Redirect URI**: URL callback (có thể để mặc định)
3. Click **"Tạo"**

### 1.3. Lấy App ID

Sau khi tạo xong, bạn sẽ thấy:
- **App ID**: Số ID của ứng dụng (VD: 12345)
- **App Secret**: Secret key (lưu lại để dùng sau)

---

## 🔐 Bước 2: Lấy Access Token

### 2.1. Đăng nhập và cấp quyền

1. Mở URL sau trong trình duyệt (thay YOUR_APP_ID):
```
https://nhanh.vn/app/login?appId=YOUR_APP_ID
```

2. Đăng nhập bằng tài khoản Nhanh.vn của bạn

3. Chọn các quyền cần thiết:
   - ✅ **Khách hàng** (Customer) - Đọc và ghi
   - ✅ **Đơn hàng** (Order) - Đọc
   - ✅ **Sản phẩm** (Product) - Đọc (nếu cần)

4. Click **"Cấp quyền"**

### 2.2. Lấy Authorization Code

Sau khi cấp quyền, bạn sẽ được redirect về URL callback với `code` trong query string:

```
https://your-callback-url?code=AUTHORIZATION_CODE&businessId=123456
```

Lưu lại:
- **Authorization Code**: Mã code trong URL
- **Business ID**: businessId trong URL

### 2.3. Đổi code lấy Access Token

Gọi API để đổi authorization code lấy access token:

**Request:**
```bash
curl -X POST https://nhanh.vn/app/token \
  -H "Content-Type: application/json" \
  -d '{
    "appId": YOUR_APP_ID,
    "appSecret": "YOUR_APP_SECRET",
    "code": "AUTHORIZATION_CODE"
  }'
```

**Response:**
```json
{
  "code": 1,
  "data": {
    "accessToken": "your_access_token_here",
    "refreshToken": "your_refresh_token_here",
    "expiresIn": 3600,
    "businessId": 123456
  }
}
```

Lưu lại **accessToken** và **businessId**!

---

## 📋 Bước 3: Cấu hình .env.local

Mở file `.env.local` và điền thông tin:

```env
# Nhanh.vn API v3.0
NHANH_API_URL=https://pos.open.nhanh.vn
NHANH_APP_ID=12345
NHANH_BUSINESS_ID=123456
NHANH_ACCESS_TOKEN=your_access_token_here
```

---

## ✅ Bước 4: Kiểm tra

```bash
npm run check-env
```

Nếu thấy tất cả ✅ → Hoàn thành!

---

## 🔄 Refresh Access Token

Access token có thời gian hết hạn (thường 1 giờ). Khi hết hạn, dùng refresh token để lấy token mới:

**Request:**
```bash
curl -X POST https://nhanh.vn/app/token/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "appId": YOUR_APP_ID,
    "appSecret": "YOUR_APP_SECRET",
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

**Response:**
```json
{
  "code": 1,
  "data": {
    "accessToken": "new_access_token",
    "refreshToken": "new_refresh_token",
    "expiresIn": 3600
  }
}
```

Cập nhật `NHANH_ACCESS_TOKEN` trong `.env.local` với token mới.

---

## 🧪 Test API

### Test với curl:

```bash
curl -X POST 'https://pos.open.nhanh.vn/v3.0/customer/list?appId=YOUR_APP_ID&businessId=YOUR_BUSINESS_ID' \
  -H 'Authorization: YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "filters": {},
    "paginator": {
      "size": 10
    }
  }'
```

### Test trong ứng dụng:

```bash
npm run dev
```

Vào http://localhost:3000/customers và thử đồng bộ.

---

## 📖 API Endpoints quan trọng

### Customer APIs:
- `POST /v3.0/customer/list` - Lấy danh sách khách hàng
- `POST /v3.0/customer/detail` - Chi tiết khách hàng
- `POST /v3.0/customer/add` - Thêm khách hàng
- `POST /v3.0/customer/update` - Cập nhật khách hàng

### Order APIs:
- `POST /v3.0/order/list` - Lấy danh sách đơn hàng
- `POST /v3.0/order/detail` - Chi tiết đơn hàng

### Webhook:
- Xem: https://apidocs.nhanh.vn/v3/webhooks/webhooks

---

## ⚠️ Lưu ý quan trọng

### Rate Limit:
- **150 requests / 30 giây** cho mỗi API endpoint
- Nếu vượt quá, bạn sẽ nhận error code `ERR_429`
- Cần implement caching và không gọi API liên tục

### Best Practices:
1. **Lưu dữ liệu local** - Không gọi API mỗi lần cần data
2. **Dùng Webhook** - Nhận thông báo khi có thay đổi
3. **Pagination** - Dùng paginator.next để lấy dữ liệu tiếp theo
4. **Error Handling** - Xử lý các error codes đúng cách
5. **Refresh Token** - Tự động refresh khi token hết hạn

### Security:
- ✅ Không commit access token vào git
- ✅ Lưu token trong .env.local
- ✅ Không share token với người khác
- ✅ Refresh token định kỳ

---

## 🐛 Troubleshooting

### Lỗi: "ERR_INVALID_ACCESS_TOKEN"

**Nguyên nhân:** Access token không hợp lệ hoặc đã hết hạn

**Giải pháp:**
1. Kiểm tra token trong .env.local
2. Refresh token mới
3. Hoặc lấy lại token từ đầu

### Lỗi: "ERR_403"

**Nguyên nhân:** Token không có quyền truy cập

**Giải pháp:**
1. Đăng nhập lại và cấp đủ quyền
2. Đảm bảo chọn quyền "Khách hàng" và "Đơn hàng"

### Lỗi: "ERR_429"

**Nguyên nhân:** Vượt quá rate limit

**Giải pháp:**
1. Giảm số lần gọi API
2. Implement caching
3. Dùng webhook thay vì polling

---

## 📞 Support

- **API Documentation**: https://apidocs.nhanh.vn/v3
- **Postman Collection**: https://www.postman.com/nhanh-vn/pos-open-nhanh-vn
- **Support**: Liên hệ team Nhanh.vn

---

## ✅ Checklist

- [ ] Đã tạo ứng dụng trên https://open.nhanh.vn/apps
- [ ] Đã lấy App ID
- [ ] Đã lấy App Secret
- [ ] Đã đăng nhập và cấp quyền
- [ ] Đã lấy Authorization Code
- [ ] Đã đổi code lấy Access Token
- [ ] Đã lấy Business ID
- [ ] Đã cấu hình .env.local
- [ ] Đã chạy `npm run check-env` → All ✅
- [ ] Đã test API thành công

---

**🎉 Hoàn thành! Bạn đã sẵn sàng sử dụng Nhanh.vn API v3.0!**
