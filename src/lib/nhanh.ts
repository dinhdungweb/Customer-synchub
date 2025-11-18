// Nhanh.vn API Client v3.0
// Documentation: https://apidocs.nhanh.vn/v3

const NHANH_API_URL = process.env.NHANH_API_URL || 'https://pos.open.nhanh.vn';
const NHANH_APP_ID = process.env.NHANH_APP_ID || '';
const NHANH_BUSINESS_ID = process.env.NHANH_BUSINESS_ID || '';
const NHANH_ACCESS_TOKEN = process.env.NHANH_ACCESS_TOKEN || '';

interface NhanhApiParams {
  [key: string]: any;
}

interface NhanhPaginator {
  size?: number;
  sort?: Record<string, 'asc' | 'desc'>;
  next?: any;
}

class NhanhClient {
  private appId: string;
  private businessId: string;
  private accessToken: string;
  private apiUrl: string;

  constructor() {
    this.appId = NHANH_APP_ID;
    this.businessId = NHANH_BUSINESS_ID;
    this.accessToken = NHANH_ACCESS_TOKEN;
    this.apiUrl = NHANH_API_URL;

    // Validate required credentials
    if (!this.appId || !this.businessId || !this.accessToken) {
      console.warn(
        'Nhanh.vn API credentials not configured. Please set NHANH_APP_ID, NHANH_BUSINESS_ID, and NHANH_ACCESS_TOKEN in .env'
      );
    }
  }

  private async request(
    endpoint: string,
    body: any = {},
    method: string = 'POST'
  ) {
    const url = `${this.apiUrl}${endpoint}?appId=${this.appId}&businessId=${this.businessId}`;

    console.log('Nhanh API Request:', {
      url,
      endpoint,
      method,
      body,
      hasToken: !!this.accessToken,
    });

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: this.accessToken,
        },
        body: JSON.stringify(body),
      });

      // Check if response is ok
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Nhanh API HTTP Error ${response.status}: ${text.substring(0, 200)}`
        );
      }

      // Try to parse JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(
          `Nhanh API returned non-JSON response: ${text.substring(0, 200)}`
        );
      }

      const result = await response.json();

      if (result.code !== 1) {
        const errorMessage =
          typeof result.messages === 'string'
            ? result.messages
            : JSON.stringify(result.messages);
        throw new Error(
          `Nhanh API Error [${result.errorCode || 'UNKNOWN'}]: ${errorMessage}`
        );
      }

      return result;
    } catch (error) {
      console.error('Nhanh API Error:', error);
      throw error;
    }
  }

  /**
   * Lấy danh sách khách hàng
   * API: /v3.0/customer/list
   */
  async getCustomers(
    filters: any = {},
    paginator: NhanhPaginator = { size: 50 }
  ) {
    const response = await this.request('/v3.0/customer/list', {
      filters,
      paginator,
    });

    return {
      data: response.data || [],
      paginator: response.paginator || null,
    };
  }

  /**
   * Lấy chi tiết khách hàng theo ID
   * Note: API v3.0 có thể không có endpoint /customer/detail riêng
   * Sử dụng /customer/list với filter id
   */
  async getCustomerById(customerId: string) {
    console.log('Getting customer by ID:', customerId);
    
    const response = await this.request('/v3.0/customer/list', {
      filters: {
        id: parseInt(customerId),
      },
      paginator: { size: 1 },
    });

    console.log('Customer response:', response);
    
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      return response.data[0];
    }
    
    return null;
  }

  /**
   * Lấy danh sách đơn hàng của khách hàng
   * API: /v3.0/order/list
   */
  async getCustomerOrders(
    customerId: string,
    paginator: NhanhPaginator = { size: 100 }
  ) {
    const response = await this.request('/v3.0/order/list', {
      filters: {
        customerId: parseInt(customerId),
      },
      paginator,
    });

    return {
      data: response.data || [],
      paginator: response.paginator || null,
    };
  }

  /**
   * Tính tổng tiền đã chi tiêu của khách hàng
   */
  async calculateTotalSpent(customerId: string): Promise<number> {
    try {
      let total = 0;
      let hasMore = true;
      let nextPaginator: any = { size: 100, sort: { id: 'desc' } };

      // Lấy tất cả đơn hàng với pagination
      while (hasMore) {
        const result = await this.getCustomerOrders(customerId, nextPaginator);

        if (result.data && Array.isArray(result.data)) {
          result.data.forEach((order: any) => {
            // Chỉ tính đơn hàng đã hoàn thành
            if (order.status === 'Success' || order.status === 'Completed') {
              total += parseFloat(order.totalPrice || 0);
            }
          });
        }

        // Check nếu còn trang tiếp theo
        if (result.paginator?.next) {
          nextPaginator = {
            ...nextPaginator,
            next: result.paginator.next,
          };
        } else {
          hasMore = false;
        }
      }

      return total;
    } catch (error) {
      console.error('Error calculating total spent:', error);
      return 0;
    }
  }

  /**
   * Tìm kiếm khách hàng theo số điện thoại hoặc email
   */
  async searchCustomers(query: string) {
    const response = await this.request('/v3.0/customer/list', {
      filters: {
        search: query, // Tìm theo tên, SĐT, email
      },
      paginator: {
        size: 20,
      },
    });

    return response.data || [];
  }
}

export const nhanhClient = new NhanhClient();
