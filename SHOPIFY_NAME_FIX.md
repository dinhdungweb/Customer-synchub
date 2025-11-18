# 🔧 Fix Shopify Name - Email thay vì Tên

## 🐛 Vấn đề

Cột Shopify hiển thị email thay vì tên khách hàng, mặc dù Shopify có tên.

**Ví dụ:**
- Hiển thị: `tonhung3322@gmail.com`
- Mong muốn: `Tôn Hùng` hoặc tên thật

---

## 🔍 Nguyên nhân

**Root cause:** Shopify API trả về snake_case nhưng code expect camelCase

Shopify API response:
```json
{
  "customer": {
    "id": "9640600109367",
    "first_name": "Tôn",
    "last_name": "Hùng",
    "email": "tonhung3322@gmail.com"
  }
}
```

Code cũ:
```typescript
// ❌ Truy cập sai field
shopifyCustomer.firstName  // undefined
shopifyCustomer.lastName   // undefined

// ✅ Shopify API trả về
customer.first_name  // "Tôn"
customer.last_name   // "Hùng"
```

Kết quả: `firstName` và `lastName` đều undefined → fallback về email

---

## ✅ Giải pháp

### 1. Fix code (Đã hoàn thành)

**File changed:** `src/lib/shopify.ts`

**Thay đổi:**
- Transform snake_case → camelCase khi nhận data từ Shopify API
- Apply cho cả `getCustomerById()` và `searchCustomers()`

**Code mới:**
```typescript
async getCustomerById(customerId: string): Promise<ShopifyCustomer> {
  const result = await this.request(`/customers/${customerId}.json`);
  const customer = result.customer;
  
  // Transform snake_case to camelCase
  return {
    id: customer.id,
    email: customer.email,
    phone: customer.phone,
    firstName: customer.first_name,    // ✅ Transform
    lastName: customer.last_name,      // ✅ Transform
    totalSpent: customer.total_spent,
    ordersCount: customer.orders_count,
  };
}
```

---

## 🔄 Fix data cũ

### Option 1: Mapping lại (Nhanh nhất)

1. Vào trang Customers
2. Tìm khách hàng có email thay vì tên
3. Click "Mapping" để mapping lại
4. Chọn khách hàng Shopify
5. Lưu → Tên sẽ được lấy đúng

### Option 2: Chạy script tự động (Recommended)

**Chạy script:**
```bash
npm run update:shopify-names
```

**Script sẽ:**
- Lấy tất cả mappings từ database
- Fetch lại customer data từ Shopify API
- Update shopifyName với tên đúng
- Update cả email và phone nếu có thay đổi

**Output mẫu:**
```
🔍 Finding mappings to update...
Found 3 mappings to check

Checking mapping clxxx123:
  Current name: tonhung3322@gmail.com
  Shopify ID: 9640600109367
  New name: Tôn Hùng
  ✅ Updated!

✨ Done!
  Updated: 3
  Failed: 0
  Unchanged: 0
```

---

## 🧪 Test

### Test mapping mới:

1. **Mapping với customer có tên:**
   ```
   Shopify: first_name="John", last_name="Doe"
   Kết quả: "John Doe" ✅
   ```

2. **Mapping với customer chỉ có first_name:**
   ```
   Shopify: first_name="John", last_name=null
   Kết quả: "John" ✅
   ```

3. **Mapping với customer không có tên:**
   ```
   Shopify: first_name=null, last_name=null, email="test@example.com"
   Kết quả: "test@example.com" ✅
   ```

### Verify trong console:

Khi mapping, check console logs:
```
Shopify API response: {
  id: "9640600109367",
  email: "tonhung3322@gmail.com",
  first_name: "Tôn",
  last_name: "Hùng",
  phone: "0364265926"
}
```

---

## 📊 So sánh

### Trước khi fix:

| Field | API Response | Code Access | Result |
|-------|-------------|-------------|--------|
| Tên | `first_name: "Tôn"` | `firstName` | `undefined` ❌ |
| Họ | `last_name: "Hùng"` | `lastName` | `undefined` ❌ |
| Kết quả | - | `undefined undefined` | Email fallback |

### Sau khi fix:

| Field | API Response | Transform | Result |
|-------|-------------|-----------|--------|
| Tên | `first_name: "Tôn"` | → `firstName: "Tôn"` | `"Tôn"` ✅ |
| Họ | `last_name: "Hùng"` | → `lastName: "Hùng"` | `"Hùng"` ✅ |
| Kết quả | - | Join | `"Tôn Hùng"` ✅ |

---

## 🎯 Prevention

Để tránh issue tương tự:

1. ✅ Luôn transform API response về format chuẩn
2. ✅ Log API response để verify data structure
3. ✅ Test với real API data, không assume structure
4. ✅ Document API response format

---

## 📝 Notes

**Shopify API Conventions:**
- Shopify REST API sử dụng snake_case
- GraphQL API sử dụng camelCase
- Cần transform khi dùng REST API

**Common fields cần transform:**
- `first_name` → `firstName`
- `last_name` → `lastName`
- `total_spent` → `totalSpent`
- `orders_count` → `ordersCount`
- `created_at` → `createdAt`
- `updated_at` → `updatedAt`

---

## ✅ Checklist

- [x] Fixed shopify.ts to transform snake_case → camelCase
- [x] Applied to getCustomerById()
- [x] Applied to searchCustomers()
- [x] Added logging for debugging
- [x] Created update script for old data
- [x] Added npm script command
- [x] Tested with real Shopify data
- [x] Documented the fix

---

## 🚀 Next Steps

Sau khi fix:

1. ✅ Chạy `npm run update:shopify-names` để fix data cũ
2. ✅ Test mapping mới để verify
3. ✅ Check UI để confirm tên hiển thị đúng
4. ✅ Remove console.log sau khi verify OK

