// Shopify API Client
import { ShopifyCustomer, ShopifyMetafield } from '@/types/customer';

const SHOPIFY_STORE_URL = process.env.SHOPIFY_STORE_URL || '';
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN || '';
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-01';

class ShopifyClient {
  private storeUrl: string;
  private accessToken: string;
  private apiVersion: string;

  constructor() {
    this.storeUrl = SHOPIFY_STORE_URL;
    this.accessToken = SHOPIFY_ACCESS_TOKEN;
    this.apiVersion = SHOPIFY_API_VERSION;
  }

  private get baseUrl() {
    return `https://${this.storeUrl}/admin/api/${this.apiVersion}`;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': this.accessToken,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.errors || 'Shopify API Error');
      }

      return await response.json();
    } catch (error) {
      console.error('Shopify API Error:', error);
      throw error;
    }
  }

  async searchCustomers(query: string): Promise<ShopifyCustomer[]> {
    const result = await this.request(
      `/customers/search.json?query=${encodeURIComponent(query)}`
    );
    
    // Transform snake_case to camelCase for all customers
    return (result.customers || []).map((customer: any) => ({
      id: customer.id,
      email: customer.email,
      phone: customer.phone,
      firstName: customer.first_name,
      lastName: customer.last_name,
      totalSpent: customer.total_spent,
      ordersCount: customer.orders_count,
      metafields: customer.metafields,
    }));
  }

  async getCustomerByPhone(phone: string): Promise<ShopifyCustomer | null> {
    const cleanPhone = phone.replace(/\D/g, '');
    const customers = await this.searchCustomers(`phone:${cleanPhone}`);
    return customers.length > 0 ? customers[0] : null;
  }

  async getCustomerByEmail(email: string): Promise<ShopifyCustomer | null> {
    const customers = await this.searchCustomers(`email:${email}`);
    return customers.length > 0 ? customers[0] : null;
  }

  async getCustomerById(customerId: string): Promise<ShopifyCustomer> {
    const result = await this.request(`/customers/${customerId}.json`);
    const customer = result.customer;
    
    console.log('Shopify API response:', {
      id: customer.id,
      email: customer.email,
      first_name: customer.first_name,
      last_name: customer.last_name,
      phone: customer.phone,
    });
    
    // Transform snake_case to camelCase
    return {
      id: customer.id,
      email: customer.email,
      phone: customer.phone,
      firstName: customer.first_name,
      lastName: customer.last_name,
      totalSpent: customer.total_spent,
      ordersCount: customer.orders_count,
      metafields: customer.metafields,
    };
  }

  async updateCustomerMetafield(
    customerId: string,
    namespace: string,
    key: string,
    value: string,
    type: string = 'single_line_text_field'
  ): Promise<ShopifyMetafield> {
    const metafield: ShopifyMetafield = {
      namespace,
      key,
      value,
      type,
    };

    const result = await this.request(
      `/customers/${customerId}/metafields.json`,
      {
        method: 'POST',
        body: JSON.stringify({ metafield }),
      }
    );

    return result.metafield;
  }

  async updateNhanhTotalSpent(
    customerId: string,
    totalSpent: number
  ): Promise<ShopifyMetafield> {
    return this.updateCustomerMetafield(
      customerId,
      'nhanh',
      'total_spent',
      totalSpent.toString(),
      'number_decimal'
    );
  }

  async getCustomerMetafields(customerId: string): Promise<ShopifyMetafield[]> {
    const result = await this.request(
      `/customers/${customerId}/metafields.json`
    );
    return result.metafields || [];
  }
}

export const shopifyClient = new ShopifyClient();
