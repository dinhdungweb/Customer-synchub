// Database operations cho Sync Logs
import prisma from '@/lib/db';
import { SyncStatus, SyncType } from '@prisma/client';

export interface CreateSyncLogData {
  nhanhCustomerId: string;
  shopifyCustomerId?: string;
  mappingId?: string;
  totalSpent: number;
  orderCount?: number;
  status: SyncStatus;
  syncType: SyncType;
  errorMessage?: string;
  errorDetails?: any;
  triggeredBy?: string;
  webhookEvent?: string;
}

export class SyncLogService {
  // Tạo sync log mới
  async createLog(data: CreateSyncLogData) {
    return prisma.syncLog.create({
      data: {
        ...data,
        totalSpent: data.totalSpent,
      },
    });
  }

  // Cập nhật trạng thái sync log
  async updateLogStatus(
    id: string,
    status: SyncStatus,
    errorMessage?: string,
    errorDetails?: any
  ) {
    return prisma.syncLog.update({
      where: { id },
      data: {
        status,
        errorMessage,
        errorDetails,
        completedAt: status === SyncStatus.SUCCESS ? new Date() : undefined,
      },
    });
  }

  // Lấy logs theo customer
  async getLogsByCustomer(nhanhCustomerId: string, limit: number = 10) {
    return prisma.syncLog.findMany({
      where: { nhanhCustomerId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        mapping: true,
      },
    });
  }

  // Lấy logs với phân trang
  async getLogs(
    page: number = 1,
    pageSize: number = 50,
    filters?: {
      status?: SyncStatus;
      syncType?: SyncType;
      startDate?: Date;
      endDate?: Date;
    }
  ) {
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.syncType) where.syncType = filters.syncType;
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }

    const [logs, total] = await Promise.all([
      prisma.syncLog.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          mapping: true,
        },
      }),
      prisma.syncLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Lấy logs thất bại cần retry
  async getFailedLogs(maxRetries: number = 3) {
    return prisma.syncLog.findMany({
      where: {
        status: SyncStatus.FAILED,
        retryCount: { lt: maxRetries },
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
  }

  // Tăng retry count
  async incrementRetryCount(id: string) {
    return prisma.syncLog.update({
      where: { id },
      data: {
        retryCount: { increment: 1 },
        status: SyncStatus.RETRY,
      },
    });
  }

  // Thống kê sync logs
  async getSyncStats(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [total, successful, failed, pending, processing] = await Promise.all([
      prisma.syncLog.count({ where }),
      prisma.syncLog.count({ where: { ...where, status: SyncStatus.SUCCESS } }),
      prisma.syncLog.count({ where: { ...where, status: SyncStatus.FAILED } }),
      prisma.syncLog.count({ where: { ...where, status: SyncStatus.PENDING } }),
      prisma.syncLog.count({ where: { ...where, status: SyncStatus.PROCESSING } }),
    ]);

    return {
      total,
      successful,
      failed,
      pending,
      processing,
      successRate: total > 0 ? (successful / total) * 100 : 0,
    };
  }

  // Xóa logs cũ (cleanup)
  async cleanupOldLogs(daysToKeep: number = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    return prisma.syncLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
        status: SyncStatus.SUCCESS,
      },
    });
  }
}

export const syncLogService = new SyncLogService();
