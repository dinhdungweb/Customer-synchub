// API Route: Quản lý mappings
import { NextRequest, NextResponse } from 'next/server';
import { mappingService } from '@/lib/database/mapping';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '50');
    const query = searchParams.get('query');

    if (query) {
      // Tìm kiếm mapping
      const mappings = await mappingService.searchMappings(query);
      return NextResponse.json({
        success: true,
        data: mappings,
      });
    }

    // Lấy tất cả mappings
    const result = await mappingService.getAllMappings(page, pageSize);

    return NextResponse.json({
      success: true,
      mappings: result.mappings,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    });
  } catch (error) {
    console.error('Error fetching mappings:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id, nhanhCustomerId } = await request.json();

    if (!id && !nhanhCustomerId) {
      return NextResponse.json(
        { success: false, error: 'Mapping ID or nhanhCustomerId is required' },
        { status: 400 }
      );
    }

    if (nhanhCustomerId) {
      // Delete by nhanhCustomerId
      const mapping = await mappingService.getMappingByNhanhId(nhanhCustomerId);
      if (mapping) {
        await mappingService.deleteMapping(mapping.id);
      }
    } else {
      // Delete by ID
      await mappingService.deleteMapping(id);
    }

    return NextResponse.json({
      success: true,
      message: 'Mapping deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting mapping:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
