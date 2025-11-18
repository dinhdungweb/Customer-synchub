# 🔄 Migration Guide: Nhanh.vn API v2 → v3.0

## 📋 Tổng quan

Hệ thống đã được cập nhật để sử dụng **Nhanh.vn API v3.0**. Nếu bạn đang dùng version cũ, hãy follow guide này để migrate.

---

## 🆕 Thay đổi chính

### 1. Authentication Method

**v2.0 (Cũ):**
- Dùng Store ID + API Key
- Checksum với SHA256

**v3.0 (Mới):**
- Dùng App ID + Business ID + Access Token
- OAuth 2.0 flow
- Token có thời gian hết hạn

### 2. API Endpoint

**v2.0:**
```
https://open.nhanh.vn/api/customer/search
```

**v3.0:**
```
https://pos.open.nhanh.vn/v3.0/customer/list
```

### 3. Request Format

**v2.0:**
```javascript
// Form-urlencoded
{
  storeId: "123",
  data: JSON.stringify({...}),
  checksum: "..."
}
```

**v3.0:**
```javascript
// JSON body
{
  filters: {...},
  paginator: {
    size: 50,
    sort: {...}
  }
}
```

### 4. Pagination

**v2.0:**
```javascript
{
  page: 1,
  icpp: 50
}
```

**v3.0:**
```javascript
{
  paginator: {
    size: 50,
    sort: { id: "desc" },
    next: "..." // Từ response trước
  }
}
```

---

## 🔧 Migration Steps

### Bước 1: Lấy credentials mới

Xem chi tiết: [NHANH_API_V3_SETUP.md](./NHANH_API_V3_SETUP.md)

1. Tạo app tại https://open.nhanh.vn/apps
2. Lấy App ID, App Secret
3. Đăng nhập cấp quyền
4. Lấy Access Token và Business ID

### Bước 2: Cập nhật .env.local

**Xóa (v2.0):**
```env
NHANH_STORE_ID=...
NHANH_API_KEY=...
```

**Thêm (v3.0):**
```env
NHANH_API_URL=https://pos.open.nhanh.vn
NHANH_APP_ID=12345
NHANH_BUSINESS_ID=123456
NHANH_ACCESS_TOKEN=your_token_here
```

### Bước 3: Kiểm tra

```bash
npm run check-env
```

### Bước 4: Test

```bash
npm run dev
```

Vào http://localhost:3000/customers và test đồng bộ.

---

## 📊 API Mapping

### Customer APIs

| v2.0 | v3.0 |
|------|------|
| `/api/customer/search` | `/v3.0/customer/list` |
| `/api/customer/detail` | `/v3.0/customer/detail` |
| `/api/customer/add` | `/v3.0/customer/add` |
| `/api/customer/update` | `/v3.0/customer/update` |

### Order APIs

| v2.0 | v3.0 |
|------|------|
| `/api/order/search` | `/v3.0/order/list` |
| `/api/order/detail` | `/v3.0/order/detail` |

---

## 🔄 Code Changes

### Old Code (v2.0):

```typescript
// v2.0
const response = await fetch('https://open.nhanh.vn/api/customer/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({
    storeId: STORE_ID,
    data: JSON.stringify({ page: 1, icpp: 50 }),
    checksum: generateChecksum(data),
  }),
});
```

### New Code (v3.0):

```typescript
// v3.0
const response = await fetch(
  `https://pos.open.nhanh.vn/v3.0/customer/list?appId=${APP_ID}&businessId=${BUSINESS_ID}`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': ACCESS_TOKEN,
    },
    body: JSON.stringify({
      filters: {},
      paginator: {
        size: 50,
        sort: { id: 'desc' },
      },
    }),
  }
);
```

---

## ⚠️ Breaking Changes

### 1. Pagination

**v2.0:** Dùng page number
```javascript
{ page: 1, icpp: 50 }
```

**v3.0:** Dùng cursor-based pagination
```javascript
{
  paginator: {
    size: 50,
    next: "..." // Từ response trước
  }
}
```

**Migration:**
```typescript
// v2.0
let page = 1;
while (hasMore) {
  const data = await getCustomers(page);
  page++;
}

// v3.0
let next = null;
while (hasMore) {
  const result = await getCustomers({ next });
  next = result.paginator?.next;
  hasMore = !!next;
}
```

### 2. Response Format

**v2.0:**
```json
{
  "code": 1,
  "data": [...]
}
```

**v3.0:**
```json
{
  "code": 1,
  "data": [...],
  "paginator": {
    "next": "..."
  }
}
```

### 3. Error Handling

**v2.0:**
```json
{
  "code": 0,
  "messages": ["Error message"]
}
```

**v3.0:**
```json
{
  "code": 0,
  "errorCode": "ERR_INVALID_FORM_FIELDS",
  "messages": {
    "field": "error message"
  }
}
```

---

## 🎯 New Features in v3.0

### 1. Rate Limiting

- **150 requests / 30 seconds** per endpoint
- Error code: `ERR_429`
- Response includes `unlockedAt` timestamp

### 2. Better Error Codes

- Structured error codes (VD: `ERR_INVALID_ACCESS_TOKEN`)
- Detailed error messages
- Field-level validation errors

### 3. Improved Pagination

- Cursor-based pagination
- More efficient for large datasets
- Consistent ordering

### 4. OAuth 2.0

- Secure authentication
- Token refresh mechanism
- Granular permissions

---

## 📝 Checklist

- [ ] Đã tạo app trên Nhanh.vn
- [ ] Đã lấy App ID, Business ID, Access Token
- [ ] Đã cập nhật .env.local
- [ ] Đã xóa NHANH_STORE_ID và NHANH_API_KEY
- [ ] Đã chạy `npm run check-env`
- [ ] Đã test API thành công
- [ ] Đã implement token refresh (nếu cần)
- [ ] Đã update pagination logic
- [ ] Đã update error handling

---

## 🐛 Common Issues

### Issue 1: "ERR_INVALID_ACCESS_TOKEN"

**Cause:** Token hết hạn hoặc không hợp lệ

**Fix:**
1. Refresh token
2. Hoặc lấy token mới

### Issue 2: "ERR_INVALID_VERSION"

**Cause:** Dùng token v2.0 với API v3.0

**Fix:**
1. Lấy token mới từ v3.0 flow
2. Cập nhật .env.local

### Issue 3: Pagination không hoạt động

**Cause:** Vẫn dùng page number thay vì cursor

**Fix:**
```typescript
// Sai
const data = await getCustomers({ page: 2 });

// Đúng
const data = await getCustomers({ 
  paginator: { next: previousResponse.paginator.next }
});
```

---

## 📚 Resources

- [Nhanh.vn API v3.0 Documentation](https://apidocs.nhanh.vn/v3)
- [NHANH_API_V3_SETUP.md](./NHANH_API_V3_SETUP.md) - Setup guide
- [Postman Collection](https://www.postman.com/nhanh-vn/pos-open-nhanh-vn)

---

## 💡 Tips

1. **Test với Postman** - Dùng collection để test API trước
2. **Implement caching** - Giảm số lần gọi API
3. **Use webhooks** - Nhận thông báo thay vì polling
4. **Handle rate limits** - Implement retry với backoff
5. **Monitor token expiry** - Auto refresh token

---

**🎉 Migration hoàn tất! Hệ thống giờ đã dùng Nhanh.vn API v3.0!**
