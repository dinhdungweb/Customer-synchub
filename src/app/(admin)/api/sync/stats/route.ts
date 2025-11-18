// API Route: Thống kê đồng bộ
import { NextRequest, NextResponse } from 'next/server';
import { syncLogService } from '@/lib/database/sync-log';
import { mappingService } from '@/lib/database/mapping';
import { webhookService } from '@/lib/database/webhook';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate')
      ? new Date(searchParams.get('startDate')!)
      : undefined;
    const endDate = searchParams.get('endDate')
      ? new Date(searchParams.get('endDate')!)
      : undefined;

    const [syncStats, mappingStats, webhookStats] = await Promise.all([
      syncLogService.getSyncStats(startDate, endDate),
      mappingService.getMappingStats(),
      webhookService.getWebhookStats(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        sync: syncStats,
        mapping: mappingStats,
        webhook: webhookStats,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
