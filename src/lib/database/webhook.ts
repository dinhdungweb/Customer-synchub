// Database operations cho Webhook Events
import prisma from '@/lib/db';

export interface CreateWebhookEventData {
  event: string;
  source: string;
  payload: any;
  signature?: string;
}

export class WebhookService {
  // Lưu webhook event
  async createEvent(data: CreateWebhookEventData) {
    return prisma.webhookEvent.create({
      data,
    });
  }

  // Đánh dấu event đã xử lý
  async markAsProcessed(id: string) {
    return prisma.webhookEvent.update({
      where: { id },
      data: {
        processed: true,
        processedAt: new Date(),
      },
    });
  }

  // Đánh dấu event lỗi
  async markAsFailed(id: string, errorMessage: string) {
    return prisma.webhookEvent.update({
      where: { id },
      data: {
        errorMessage,
        retryCount: { increment: 1 },
      },
    });
  }

  // Lấy events chưa xử lý
  async getUnprocessedEvents(limit: number = 50) {
    return prisma.webhookEvent.findMany({
      where: {
        processed: false,
        retryCount: { lt: 3 },
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
  }

  // Lấy events với phân trang
  async getEvents(page: number = 1, pageSize: number = 50) {
    const skip = (page - 1) * pageSize;

    const [events, total] = await Promise.all([
      prisma.webhookEvent.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.webhookEvent.count(),
    ]);

    return {
      events,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Xóa events cũ
  async cleanupOldEvents(daysToKeep: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    return prisma.webhookEvent.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
        processed: true,
      },
    });
  }

  // Thống kê webhook
  async getWebhookStats() {
    const [total, processed, failed, pending] = await Promise.all([
      prisma.webhookEvent.count(),
      prisma.webhookEvent.count({ where: { processed: true } }),
      prisma.webhookEvent.count({
        where: { processed: false, retryCount: { gte: 3 } },
      }),
      prisma.webhookEvent.count({
        where: { processed: false, retryCount: { lt: 3 } },
      }),
    ]);

    return {
      total,
      processed,
      failed,
      pending,
    };
  }
}

export const webhookService = new WebhookService();
