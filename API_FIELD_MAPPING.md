# 🔄 API Field Mapping - Nhanh.vn v3.0

## 📋 Field Changes

### Customer Fields

| Old (v2.0) | New (v3.0) | Type | Description |
|------------|------------|------|-------------|
| `phone` | `mobile` | string | Số điện thoại khách hàng |
| `totalSpent` | `totalAmount` | double | ✅ Tổng số tiền khách mua hàng |
| `city` | `cityName` | string | Tên thành phố |
| `district` | `districtName` | string | Tên quận/huyện |
| `ward` | `wardName` | string | Tên phường/xã |
| - | `type` | int | Loại khách hàng (1=Lẻ, 2=Sỉ, 3=Đại lý) |
| - | `code` | string | Mã khách hàng |
| - | `gender` | int | Giới tính (1=nam, 2=nữ) |
| - | `birthday` | string | Ngày sinh (Y-m-d) |
| - | `points` | int | Điểm tích lũy hiện tại |
| - | `saleName` | string | Nhân viên được gán |
| - | `startedDate` | string | Ngày bắt đầu mua hàng |
| - | `taxCode` | string | Mã số thuế |

---

## 🔧 Code Updates

### 1. TypeScript Types

**File:** `src/types/customer.ts`

```typescript
export interface NhanhCustomer {
  id: string;
  name: string;
  mobile: string;        // ✅ Changed from 'phone'
  email?: string;
  totalAmount?: number;  // ✅ Changed from 'totalSpent'
  type?: number;         // ✅ Added (1=Lẻ, 2=Sỉ, 3=Đại lý)
  code?: string;         // ✅ Added
  gender?: number;       // ✅ Added (1=nam, 2=nữ)
  birthday?: string;     // ✅ Added
  points?: number;       // ✅ Added
  saleName?: string;     // ✅ Added
  address?: string;
  cityName?: string;     // ✅ Changed from 'city'
  districtName?: string; // ✅ Changed from 'district'
  wardName?: string;     // ✅ Changed from 'ward'
  startedDate?: string;  // ✅ Added
  taxCode?: string;      // ✅ Added
  updatedAt?: number;    // ✅ Changed to timestamp
}
```

### 2. Customer Table Component

**File:** `src/components/customers/CustomerTable.tsx`

```typescript
// Before
<span>{customer.phone}</span>
<span>{customer.totalSpent}</span>

// After
<span>{customer.mobile}</span>
<span>{customer.totalAmount}</span>
```

### 3. Sync Service

**File:** `src/lib/sync.ts`

```typescript
// Before
nhanhPhone: nhanhCustomer.phone

// After
nhanhPhone: nhanhCustomer.mobile
```

### 4. Mapping Modal

**File:** `src/components/customers/MappingModal.tsx`

```typescript
// Before
nhanhCustomer: {
  phone: string;
}

// After
nhanhCustomer: {
  mobile: string;
}
```

---

## 📊 API Response Example

### Customer List Response

```json
{
  "code": 1,
  "data": [
    {
      "id": 123456,
      "type": 1,
      "name": "Nguyễn Văn A",
      "mobile": "0901234567",
      "code": "KH001",
      "gender": 1,
      "address": "170 Đê La Thành - Đống Đa - Hà Nội",
      "birthday": "1990-01-01",
      "points": 100,
      "saleName": "Nhân viên A",
      "startedDate": "2024-01-01",
      "taxCode": "0123456789",
      "locations": [...],
      "location": {...},
      "business": {...},
      "level": {...},
      "group": {...},
      "totalAmount": 5000000,
      "updatedAt": 1731916800
    }
  ],
  "paginator": {
    "next": "..."
  }
}
```

---

## 🎯 Customer Type Values

| Value | Type | Description |
|-------|------|-------------|
| 1 | Khách lẻ | Retail customer |
| 2 | Khách sỉ | Wholesale customer |
| 3 | Đại lý | Agent/Distributor |

---

## 🔍 Filters Available

From API documentation:

| Filter | Type | Description |
|--------|------|-------------|
| `id` | int | ID khách hàng |
| `mobile` | string | Số điện thoại (VD: 0988999999) |
| `lastBoughtDateFrom` | string | Từ ngày mua cuối (yyyy-mm-dd) |
| `lastBoughtDateTo` | string | Đến ngày mua cuối (yyyy-mm-dd) |
| `updatedAtFrom` | int | Ngày cập nhật từ (timestamp) |
| `updatedAtTo` | int | Ngày cập nhật đến (timestamp) |
| `type` | int | Loại khách hàng (1, 2, 3) |

---

## 💡 Usage Examples

### Filter by Mobile

```typescript
const result = await nhanhClient.getCustomers(
  {
    mobile: "0901234567"
  },
  {
    size: 10
  }
);
```

### Filter by Type

```typescript
const result = await nhanhClient.getCustomers(
  {
    type: 1 // Chỉ lấy khách lẻ
  },
  {
    size: 50
  }
);
```

### Filter by Last Bought Date

```typescript
const result = await nhanhClient.getCustomers(
  {
    lastBoughtDateFrom: "2024-01-01",
    lastBoughtDateTo: "2024-12-31"
  },
  {
    size: 50
  }
);
```

### Filter by Updated Date

```typescript
const result = await nhanhClient.getCustomers(
  {
    updatedAtFrom: 1704067200, // 2024-01-01 00:00:00
    updatedAtTo: 1735689599    // 2024-12-31 23:59:59
  },
  {
    size: 50
  }
);
```

---

## ⚠️ Important Notes

### 1. totalSpent Field

**Note:** `totalSpent` có thể không có trong customer list response. Cần tính toán từ orders:

```typescript
async calculateTotalSpent(customerId: string): Promise<number> {
  const orders = await this.getCustomerOrders(customerId);
  return orders.reduce((sum, order) => {
    if (order.status === 'Success' || order.status === 'Completed') {
      return sum + parseFloat(order.totalPrice || 0);
    }
    return sum;
  }, 0);
}
```

### 2. Mobile Format

- Format: `0XXXXXXXXX` (10 digits)
- Example: `0901234567`
- No spaces or dashes

### 3. Date Formats

- **lastBoughtDate**: `yyyy-mm-dd` (string)
- **updatedAt**: Unix timestamp (int)
- **createdAt**: ISO 8601 string

---

## 🔄 Migration Checklist

- [x] Updated TypeScript types
- [x] Changed `phone` → `mobile` in all files
- [x] Made `totalSpent` optional
- [x] Added `type` field
- [x] Updated field names (city → cityName, etc.)
- [x] Updated CustomerTable component
- [x] Updated MappingModal component
- [x] Updated SyncService
- [x] Added conditional rendering for mobile
- [x] Added fallback for missing fields

---

## 📚 References

- [Nhanh.vn API v3.0 Docs](https://apidocs.nhanh.vn/v3)
- [Customer List API](https://apidocs.nhanh.vn/v3.0/customer/list)
- [Customer Detail API](https://apidocs.nhanh.vn/v3.0/customer/detail)

---

**✅ All field mappings updated for API v3.0!**
