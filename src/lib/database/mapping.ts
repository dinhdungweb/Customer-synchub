// Database operations cho Customer Mapping
import prisma from '@/lib/db';
import { MappingType } from '@prisma/client';

export interface CreateMappingData {
  nhanhCustomerId: string;
  shopifyCustomerId: string;
  nhanhName: string;
  nhanhPhone?: string;
  nhanhEmail?: string;
  shopifyEmail?: string;
  shopifyPhone?: string;
  shopifyName?: string;
  mappingType: MappingType;
  mappedBy?: string;
}

export class MappingService {
  // Tạo hoặc cập nhật mapping
  async upsertMapping(data: CreateMappingData) {
    return prisma.customerMapping.upsert({
      where: {
        nhanhCustomerId: data.nhanhCustomerId,
      },
      update: {
        shopifyCustomerId: data.shopifyCustomerId,
        shopifyEmail: data.shopifyEmail,
        shopifyPhone: data.shopifyPhone,
        shopifyName: data.shopifyName,
        lastSyncedAt: new Date(),
        updatedAt: new Date(),
      },
      create: data,
      include: {
        syncLogs: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });
  }

  // Lấy mapping theo Nhanh customer ID
  async getMappingByNhanhId(nhanhCustomerId: string) {
    return prisma.customerMapping.findUnique({
      where: { nhanhCustomerId },
      include: {
        syncLogs: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });
  }

  // Lấy mapping theo Shopify customer ID
  async getMappingByShopifyId(shopifyCustomerId: string) {
    return prisma.customerMapping.findUnique({
      where: { shopifyCustomerId },
    });
  }

  // Lấy tất cả mappings với phân trang
  async getAllMappings(page: number = 1, pageSize: number = 50) {
    const skip = (page - 1) * pageSize;

    const [mappings, total] = await Promise.all([
      prisma.customerMapping.findMany({
        skip,
        take: pageSize,
        orderBy: { updatedAt: 'desc' },
        include: {
          syncLogs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      prisma.customerMapping.count(),
    ]);

    return {
      mappings,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Tìm kiếm mapping
  async searchMappings(query: string) {
    return prisma.customerMapping.findMany({
      where: {
        OR: [
          { nhanhName: { contains: query, mode: 'insensitive' } },
          { nhanhPhone: { contains: query } },
          { nhanhEmail: { contains: query, mode: 'insensitive' } },
          { shopifyEmail: { contains: query, mode: 'insensitive' } },
          { shopifyPhone: { contains: query } },
        ],
      },
      take: 20,
    });
  }

  // Xóa mapping
  async deleteMapping(id: string) {
    return prisma.customerMapping.delete({
      where: { id },
    });
  }

  // Thống kê mapping
  async getMappingStats() {
    const [total, autoMapped, manualMapped, recentSyncs] = await Promise.all([
      prisma.customerMapping.count(),
      prisma.customerMapping.count({
        where: { mappingType: MappingType.AUTO },
      }),
      prisma.customerMapping.count({
        where: { mappingType: MappingType.MANUAL },
      }),
      prisma.customerMapping.count({
        where: {
          lastSyncedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24h
          },
        },
      }),
    ]);

    return {
      total,
      autoMapped,
      manualMapped,
      recentSyncs,
    };
  }
}

export const mappingService = new MappingService();
