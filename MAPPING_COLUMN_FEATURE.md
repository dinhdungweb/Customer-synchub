# ✨ Mapping Column Feature

## 📋 Tổng quan

Thêm cột hiển thị thông tin khách hàng Shopify đã mapping trong bảng danh sách khách hàng Nhanh.vn.

---

## 🎯 Tính năng

### 1. Cột "Shopify" mới
- Hiển thị giữa cột "Liên hệ" và "Loại"
- Cho biết khách hàng đã được mapping với Shopify hay chưa

### 2. Thông tin hiển thị

**Khi đã mapping:**
- 🤖 Badge "Auto" - Mapping tự động
- 👤 Badge "Manual" - Mapping thủ công
- Tên khách hàng Shopify
- Email khách hàng Shopify
- Shopify Customer ID

**Khi chưa mapping:**
- Badge "Chưa mapping" màu xám

### 3. Stats Card mới
- Thêm card "Đã mapping" hiển thị số lượng khách hàng đã mapping
- Màu xanh lá để dễ nhận biết

---

## 🔧 Implementation

### Files Changed:

1. **src/types/customer.ts**
   - Thêm optional field `mapping` vào `NhanhCustomer` interface
   - Chứa thông tin: shopifyCustomerId, shopifyName, shopifyEmail, mappingType, lastSyncedAt

2. **src/app/(admin)/customers/page.tsx**
   - Fetch mapping data từ `/api/mappings`
   - Merge mapping data với customer data
   - Thêm logging để debug
   - Thêm stats card "Đã mapping"
   - Grid layout: 3 columns → 4 columns

3. **src/components/customers/CustomerTable.tsx**
   - Thêm cột "Shopify" vào table header
   - Render mapping info với badges và customer details
   - Close modal sau khi mapping thành công

4. **src/app/(admin)/api/mappings/route.ts**
   - Fix response structure: trả về `mappings` array trực tiếp
   - Thêm pagination info: total, page, pageSize, totalPages

---

## 🧪 Testing

### Để test tính năng:

1. **Mapping thủ công:**
   ```
   - Click button "Mapping" trên một khách hàng
   - Chọn khách hàng Shopify tương ứng
   - Click "Mapping"
   - Sau khi thành công, cột "Shopify" sẽ hiển thị thông tin
   ```

2. **Mapping tự động:**
   ```
   - Click button "Đồng bộ" trên một khách hàng
   - Hệ thống tự động tìm khách hàng Shopify theo SĐT/Email
   - Nếu tìm thấy, sẽ tự động mapping
   - Cột "Shopify" hiển thị badge "Auto"
   ```

3. **Check console logs:**
   ```
   - Mở DevTools Console
   - Xem logs:
     - "Mapping data received"
     - "Customer list"
     - "Mappings found"
     - "Customer X mapping: FOUND/NOT FOUND"
   ```

---

## 🐛 Troubleshooting

### Vấn đề: Cột Shopify không hiển thị sau khi mapping

**Nguyên nhân có thể:**
1. API `/api/mappings` không trả về data đúng format
2. Customer ID không match (string vs number)
3. Page không refresh sau khi mapping

**Giải pháp:**
1. Check console logs để xem mapping data
2. Verify customer ID format trong database
3. Click "Làm mới" để reload data
4. Check database xem có record trong `CustomerMapping` table không

### Debug Commands:

```bash
# Check database mappings
npx prisma studio

# Check API response
curl http://localhost:3000/api/mappings

# Check logs in terminal
npm run dev
# Then check console output
```

---

## 📊 Database Schema

```prisma
model CustomerMapping {
  id                String   @id @default(cuid())
  nhanhCustomerId   String   @unique
  shopifyCustomerId String   @unique
  
  nhanhName         String
  nhanhPhone        String?
  nhanhEmail        String?
  
  shopifyEmail      String?
  shopifyPhone      String?
  shopifyName       String?
  
  mappingType       MappingType @default(AUTO)
  mappedBy          String?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  lastSyncedAt      DateTime?
}
```

---

## 🎨 UI Design

### Color Scheme:
- **Auto mapping badge**: Green (success color)
- **Manual mapping badge**: Green (success color)
- **Not mapped badge**: Gray
- **Stats card**: Green text for mapped count

### Icons:
- 🤖 Robot emoji for Auto mapping
- 👤 Person emoji for Manual mapping

---

## ✅ Checklist

- [x] Added `mapping` field to NhanhCustomer type
- [x] Fetch mapping data from API
- [x] Merge mapping with customer data
- [x] Display Shopify column in table
- [x] Show mapping badges (Auto/Manual)
- [x] Show customer details (name, email, ID)
- [x] Add "Đã mapping" stats card
- [x] Add logging for debugging
- [x] Fix API response structure
- [x] Close modal after successful mapping
- [x] Refresh data after mapping

---

## 🚀 Next Steps

Có thể cải thiện:
1. Add filter để chỉ hiển thị khách hàng đã/chưa mapping
2. Add sort by mapping status
3. Add bulk mapping feature
4. Add mapping history timeline
5. Add "Unmapping" button để xóa mapping
6. Add mapping confidence score (cho auto mapping)

