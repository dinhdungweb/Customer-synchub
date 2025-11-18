// API Route: Webhook từ Nhanh.vn
import { NextRequest, NextResponse } from 'next/server';
import { syncService } from '@/lib/sync';
import { webhookService } from '@/lib/database/webhook';
import crypto from 'crypto';

function verifyWebhook(body: string, signature: string): boolean {
  const apiKey = process.env.NHANH_API_KEY || '';
  const hash = crypto
    .createHash('sha256')
    .update(apiKey + body)
    .digest('hex');
  return hash === signature;
}

export async function POST(request: NextRequest) {
  let webhookEventId: string | undefined;

  try {
    const body = await request.text();
    const signature = request.headers.get('x-nhanh-signature') || '';

    // Verify webhook signature
    if (!verifyWebhook(body, signature)) {
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const data = JSON.parse(body);
    const { event, customerId } = data;

    // Lưu webhook event vào database
    const webhookEvent = await webhookService.createEvent({
      event,
      source: 'nhanh',
      payload: data,
      signature,
    });
    webhookEventId = webhookEvent.id;

    // Xử lý các event khác nhau
    switch (event) {
      case 'customer.updated':
      case 'order.created':
      case 'order.updated':
        // Tự động đồng bộ khi có thay đổi
        const result = await syncService.syncCustomer(customerId, 'webhook');

        // Đánh dấu webhook đã xử lý
        await webhookService.markAsProcessed(webhookEventId);
        
        return NextResponse.json({
          success: true,
          message: 'Webhook processed',
          syncResult: result,
        });

      default:
        await webhookService.markAsProcessed(webhookEventId);
        return NextResponse.json({
          success: true,
          message: 'Event not handled',
        });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    
    // Đánh dấu webhook lỗi
    if (webhookEventId) {
      await webhookService.markAsFailed(
        webhookEventId,
        error instanceof Error ? error.message : 'Unknown error'
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
