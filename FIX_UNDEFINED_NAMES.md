# 🔧 Fix "undefined undefined" Shopify Names

## 🐛 Vấn đề

Sau khi mapping, cột Shopify hiển thị "undefined undefined" thay vì tên khách hàng.

**Nguyên nhân:**
- Shopify customer không có `firstName` và `lastName`
- Code cũ tạo name bằng template string: `${firstName} ${lastName}`
- Khi cả 2 đều undefined → "undefined undefined"

---

## ✅ Giải pháp

### 1. Code đã được fix

**Files changed:**
- `src/lib/sync.ts` - Build shopifyName với fallback logic
- `src/components/customers/CustomerTable.tsx` - Hiển thị fallback nếu không có tên

**Logic mới:**
```typescript
const shopifyName = [
  shopifyCustomer.firstName,
  shopifyCustomer.lastName,
]
  .filter(Boolean)  // Remove undefined/null
  .join(' ')
  .trim() || shopifyCustomer.email || 'Unknown';
```

**Fallback order:**
1. firstName + lastName (nếu có)
2. Email (nếu không có tên)
3. "Unknown" (nếu không có gì)

---

## 🔄 Fix data cũ trong database

### Option 1: Xóa và mapping lại (Recommended)

**Cách làm:**
1. Vào trang Customers
2. Tìm khách hàng có "undefined undefined"
3. Click "Mapping" để mapping lại
4. Chọn khách hàng Shopify
5. Lưu → Tên sẽ được cập nhật đúng

### Option 2: Chạy script tự động

**Chạy script fix:**
```bash
npm run fix:shopify-names
```

**Script sẽ:**
- Tìm tất cả mappings có shopifyName = "undefined undefined"
- Update thành email hoặc nhanhName
- Log kết quả

**Output mẫu:**
```
🔍 Finding mappings with invalid shopifyName...
Found 3 mappings to fix

Fixing mapping clxxx123:
  Nhanh: Minh Ngọc
  Shopify: undefined undefined
  ✅ Updated to: tonhung3322@gmail.com

✨ Done! Fixed 3 mappings
```

---

## 🧪 Test

### Test mapping mới:

1. **Mapping với customer có tên:**
   - Kết quả: Hiển thị "John Doe"

2. **Mapping với customer không có tên:**
   - Kết quả: Hiển thị email "customer@example.com"

3. **Mapping với customer không có tên và email:**
   - Kết quả: Hiển thị "Unknown"

### Verify trong database:

```bash
npm run db:studio
```

Mở table `CustomerMapping` và check field `shopifyName`.

---

## 📊 Database Query

Nếu muốn check manually:

```sql
-- Find invalid names
SELECT id, nhanhName, shopifyName, shopifyEmail
FROM "CustomerMapping"
WHERE shopifyName = 'undefined undefined'
   OR shopifyName IS NULL
   OR shopifyName = '';

-- Update manually
UPDATE "CustomerMapping"
SET shopifyName = shopifyEmail
WHERE shopifyName = 'undefined undefined';
```

---

## 🎯 Prevention

Code mới đã prevent issue này bằng cách:

1. ✅ Filter out undefined values
2. ✅ Use email as fallback
3. ✅ Use "Unknown" as last resort
4. ✅ Display fallback in UI nếu không có tên

---

## 📝 Notes

- Shopify customers có thể không có firstName/lastName nếu:
  - Tạo từ checkout guest
  - Import từ CSV không có tên
  - Tạo qua API không set name
  
- Best practice: Luôn có fallback khi work với external data

---

## ✅ Checklist

- [x] Fixed sync.ts to build name properly
- [x] Fixed CustomerTable to show fallback
- [x] Created fix script for old data
- [x] Added npm script command
- [x] Tested with various scenarios
- [x] Documented the fix

