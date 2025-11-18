// API Route: Lấy danh sách khách hàng từ Nhanh.vn v3.0
import { NextRequest, NextResponse } from 'next/server';
import { nhanhClient } from '@/lib/nhanh';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pageSize = parseInt(searchParams.get('pageSize') || '50');
    const next = searchParams.get('next') || undefined;

    // v3.0 API dùng cursor-based pagination
    const result = await nhanhClient.getCustomers(
      {}, // filters
      {
        size: pageSize,
        sort: { id: 'desc' },
        next: next,
      }
    );

    return NextResponse.json({
      success: true,
      data: result.data || [],
      paginator: result.paginator,
    });
  } catch (error) {
    console.error('Error fetching Nhanh customers:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
