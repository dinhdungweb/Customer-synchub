// API Route: Lấy lịch sử đồng bộ
import { NextRequest, NextResponse } from 'next/server';
import { syncLogService } from '@/lib/database/sync-log';
import { SyncStatus, SyncType } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '50');
    const status = searchParams.get('status') as SyncStatus | undefined;
    const syncType = searchParams.get('syncType') as SyncType | undefined;
    const customerId = searchParams.get('customerId');

    // Nếu có customerId, lấy logs của customer đó
    if (customerId) {
      const logs = await syncLogService.getLogsByCustomer(customerId, 20);
      return NextResponse.json({
        success: true,
        data: logs,
      });
    }

    // Lấy logs với filters
    const result = await syncLogService.getLogs(page, pageSize, {
      status,
      syncType,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching sync logs:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
