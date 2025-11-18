// Demo data cho testing (không dùng trong production)
import { NhanhCustomer } from '@/types/customer';

export const demoCustomers: NhanhCustomer[] = [
  {
    id: '123456',
    name: 'Nguyễn Văn A',
    phone: '0901234567',
    email: 'nguyenvana@example.com',
    totalSpent: 5000000,
    address: '123 Đường ABC',
    city: 'Hồ Chí Minh',
    district: 'Quận 1',
    ward: 'Phường Bến Nghé',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-11-15T14:30:00Z',
  },
  {
    id: '123457',
    name: 'Trần Thị B',
    phone: '0912345678',
    email: 'tranthib@example.com',
    totalSpent: 3500000,
    address: '456 Đường XYZ',
    city: 'Hà Nội',
    district: 'Quận Ba Đình',
    ward: 'Phường Điện Biên',
    createdAt: '2024-02-20T11:00:00Z',
    updatedAt: '2024-11-16T09:15:00Z',
  },
  {
    id: '123458',
    name: 'Lê Văn C',
    phone: '0923456789',
    email: 'levanc@example.com',
    totalSpent: 7200000,
    address: '789 Đường DEF',
    city: 'Đà Nẵng',
    district: 'Quận Hải Châu',
    ward: 'Phường Hải Châu 1',
    createdAt: '2024-03-10T08:30:00Z',
    updatedAt: '2024-11-17T16:45:00Z',
  },
  {
    id: '123459',
    name: 'Phạm Thị D',
    phone: '0934567890',
    totalSpent: 2100000,
    address: '321 Đường GHI',
    city: 'Cần Thơ',
    district: 'Quận Ninh Kiều',
    ward: 'Phường Tân An',
    createdAt: '2024-04-05T13:20:00Z',
    updatedAt: '2024-11-18T10:00:00Z',
  },
  {
    id: '123460',
    name: 'Hoàng Văn E',
    phone: '0945678901',
    email: 'hoangvane@example.com',
    totalSpent: 9800000,
    address: '654 Đường JKL',
    city: 'Hồ Chí Minh',
    district: 'Quận 3',
    ward: 'Phường Võ Thị Sáu',
    createdAt: '2024-05-12T15:45:00Z',
    updatedAt: '2024-11-18T12:30:00Z',
  },
];

// Hàm để test API mà không cần kết nối thật
export function useDemoMode() {
  return process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
}
