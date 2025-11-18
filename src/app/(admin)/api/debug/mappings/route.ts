// Debug API: Check mapping data
import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  try {
    // Get all mappings
    const mappings = await prisma.customerMapping.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    // Get sample customers from Nhanh API
    const nhanhResponse = await fetch(
      `${process.env.NHANH_API_URL}/v3.0/customer/list?appId=${process.env.NHANH_APP_ID}&businessId=${process.env.NHANH_BUSINESS_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: process.env.NHANH_ACCESS_TOKEN || '',
        },
        body: JSON.stringify({
          filters: {},
          paginator: { size: 5 },
        }),
      }
    );

    const nhanhData = await nhanhResponse.json();

    return NextResponse.json({
      success: true,
      debug: {
        mappingsCount: mappings.length,
        mappings: mappings.map((m) => ({
          id: m.id,
          nhanhCustomerId: m.nhanhCustomerId,
          nhanhCustomerIdType: typeof m.nhanhCustomerId,
          shopifyCustomerId: m.shopifyCustomerId,
          nhanhName: m.nhanhName,
          shopifyName: m.shopifyName,
          mappingType: m.mappingType,
        })),
        sampleNhanhCustomers: nhanhData.data?.slice(0, 3).map((c: any) => ({
          id: c.id,
          idType: typeof c.id,
          name: c.name,
        })),
      },
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
