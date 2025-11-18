// API Route: Đồng bộ khách hàng
import { NextRequest, NextResponse } from 'next/server';
import { syncService } from '@/lib/sync';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nhanhCustomerId, shopifyCustomerId, mode } = body;

    if (!nhanhCustomerId) {
      return NextResponse.json(
        { success: false, error: 'nhanhCustomerId is required' },
        { status: 400 }
      );
    }

    let result;

    if (mode === 'manual' && shopifyCustomerId) {
      // Đồng bộ thủ công với mapping cụ thể
      result = await syncService.syncWithMapping(
        nhanhCustomerId,
        shopifyCustomerId
      );
    } else {
      // Đồng bộ tự động (tìm kiếm khách hàng)
      result = await syncService.syncCustomer(nhanhCustomerId);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Đồng bộ hàng loạt
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerIds } = body;

    if (!Array.isArray(customerIds) || customerIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'customerIds array is required' },
        { status: 400 }
      );
    }

    const results = await syncService.syncBatch(customerIds);

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error('Batch sync error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
