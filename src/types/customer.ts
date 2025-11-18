// Types cho hệ thống đồng bộ khách hàng

export interface NhanhCustomer {
  id: string;
  name: string;
  mobile: string; // API v3.0 dùng 'mobile' thay vì 'phone'
  email?: string;
  totalAmount?: number; // ✅ Tổng số tiền khách mua hàng (từ API v3.0)
  type?: number; // 1 = Khách lẻ, 2 = Khách sỉ, 3 = Đại lý
  code?: string; // Mã khách hàng
  gender?: number; // Giới tính (1 = nam, 2 = nữ)
  birthday?: string; // Ngày sinh
  points?: number; // Điểm tích lũy hiện tại
  saleName?: string; // Thông tin nhân viên được gán cho khách hàng
  address?: string;
  cityName?: string;
  districtName?: string;
  wardName?: string;
  startedDate?: string; // Ngày bắt đầu mua hàng
  taxCode?: string; // Mã số thuế
  updatedAt?: number; // Ngày cập nhật khách hàng (timestamp)
  // Mapping info (optional, populated from database)
  mapping?: {
    shopifyCustomerId: string;
    shopifyName?: string;
    shopifyEmail?: string;
    mappingType: 'AUTO' | 'MANUAL';
    lastSyncedAt?: string;
  };
}

export interface ShopifyCustomer {
  id: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  totalSpent?: string;
  ordersCount?: number;
  metafields?: ShopifyMetafield[];
}

export interface ShopifyMetafield {
  id?: string;
  namespace: string;
  key: string;
  value: string;
  type: string;
}

export interface CustomerMapping {
  nhanhId: string;
  shopifyId: string;
  mappedAt: string;
  mappedBy?: string;
}

export interface SyncResult {
  success: boolean;
  message: string;
  nhanhCustomer?: NhanhCustomer;
  shopifyCustomer?: ShopifyCustomer;
  error?: string;
}
