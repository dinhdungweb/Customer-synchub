// Sync logic giữa Nhanh.vn và Shopify
import { nhanhClient } from './nhanh';
import { shopifyClient } from './shopify';
import { NhanhCustomer, ShopifyCustomer, SyncResult } from '@/types/customer';
import { mappingService } from './database/mapping';
import { syncLogService } from './database/sync-log';
import { MappingType, SyncStatus, SyncType } from '@prisma/client';

export class SyncService {
  /**
   * Tìm khách hàng Shopify tương ứng với khách hàng Nhanh
   */
  async findMatchingShopifyCustomer(
    nhanhCustomer: NhanhCustomer
  ): Promise<ShopifyCustomer | null> {
    // Ưu tiên tìm theo số điện thoại (mobile trong API v3.0)
    if (nhanhCustomer.mobile) {
      const customer = await shopifyClient.getCustomerByPhone(
        nhanhCustomer.mobile
      );
      if (customer) return customer;
    }

    // Nếu không tìm thấy, thử tìm theo email
    if (nhanhCustomer.email) {
      const customer = await shopifyClient.getCustomerByEmail(
        nhanhCustomer.email
      );
      if (customer) return customer;
    }

    return null;
  }

  /**
   * Đồng bộ một khách hàng từ Nhanh sang Shopify
   */
  async syncCustomer(
    nhanhCustomerId: string,
    triggeredBy?: string
  ): Promise<SyncResult> {
    // Đảm bảo nhanhCustomerId là string
    const customerIdStr = String(nhanhCustomerId);
    
    // Tạo sync log
    const syncLog = await syncLogService.createLog({
      nhanhCustomerId: customerIdStr,
      totalSpent: 0,
      status: SyncStatus.PENDING,
      syncType: SyncType.AUTO,
      triggeredBy,
    });

    try {
      // Cập nhật trạng thái processing
      await syncLogService.updateLogStatus(syncLog.id, SyncStatus.PROCESSING);

      // Kiểm tra xem đã có mapping chưa
      let mapping = await mappingService.getMappingByNhanhId(customerIdStr);
      
      // Lấy thông tin khách hàng từ Nhanh
      const nhanhCustomer = await nhanhClient.getCustomerById(customerIdStr);
      
      if (!nhanhCustomer) {
        await syncLogService.updateLogStatus(
          syncLog.id,
          SyncStatus.FAILED,
          'Không tìm thấy khách hàng trên Nhanh.vn'
        );
        return {
          success: false,
          message: 'Không tìm thấy khách hàng trên Nhanh.vn',
        };
      }

      // Lấy tổng tiền đã chi tiêu từ customer data
      const totalSpent = nhanhCustomer.totalAmount || 0;

      let shopifyCustomer: ShopifyCustomer | null = null;

      // Nếu đã có mapping, dùng luôn
      if (mapping) {
        shopifyCustomer = await shopifyClient.getCustomerById(
          mapping.shopifyCustomerId
        );
      } else {
        // Tìm khách hàng tương ứng trên Shopify
        shopifyCustomer = await this.findMatchingShopifyCustomer(nhanhCustomer);

        if (!shopifyCustomer) {
          await syncLogService.updateLogStatus(
            syncLog.id,
            SyncStatus.FAILED,
            'Không tìm thấy khách hàng tương ứng trên Shopify'
          );
          return {
            success: false,
            message: 'Không tìm thấy khách hàng tương ứng trên Shopify',
            nhanhCustomer,
          };
        }

        // Tạo mapping mới
        // Build Shopify name from available fields
        const shopifyName = [
          shopifyCustomer.firstName,
          shopifyCustomer.lastName,
        ]
          .filter(Boolean)
          .join(' ')
          .trim() || shopifyCustomer.email || 'Unknown';

        mapping = await mappingService.upsertMapping({
          nhanhCustomerId: customerIdStr,
          shopifyCustomerId: shopifyCustomer.id,
          nhanhName: nhanhCustomer.name,
          nhanhPhone: nhanhCustomer.mobile, // API v3.0 dùng mobile
          nhanhEmail: nhanhCustomer.email,
          shopifyEmail: shopifyCustomer.email,
          shopifyPhone: shopifyCustomer.phone,
          shopifyName,
          mappingType: MappingType.AUTO,
        });
      }

      // Cập nhật metafield trên Shopify
      await shopifyClient.updateNhanhTotalSpent(
        shopifyCustomer.id,
        totalSpent
      );

      // Cập nhật sync log thành công
      await syncLogService.updateLogStatus(syncLog.id, SyncStatus.SUCCESS);

      return {
        success: true,
        message: 'Đồng bộ thành công',
        nhanhCustomer,
        shopifyCustomer,
      };
    } catch (error) {
      console.error('Sync error:', error);
      
      // Cập nhật sync log thất bại
      await syncLogService.updateLogStatus(
        syncLog.id,
        SyncStatus.FAILED,
        error instanceof Error ? error.message : 'Unknown error',
        error
      );

      return {
        success: false,
        message: 'Lỗi khi đồng bộ dữ liệu',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Đồng bộ thủ công với mapping cụ thể
   */
  async syncWithMapping(
    nhanhCustomerId: string,
    shopifyCustomerId: string,
    mappedBy?: string
  ): Promise<SyncResult> {
    // Đảm bảo IDs là string
    const customerIdStr = String(nhanhCustomerId);
    const shopifyIdStr = String(shopifyCustomerId);
    
    // Tạo sync log
    const syncLog = await syncLogService.createLog({
      nhanhCustomerId: customerIdStr,
      shopifyCustomerId: shopifyIdStr,
      totalSpent: 0,
      status: SyncStatus.PENDING,
      syncType: SyncType.MANUAL,
      triggeredBy: mappedBy,
    });

    try {
      await syncLogService.updateLogStatus(syncLog.id, SyncStatus.PROCESSING);

      // Lấy thông tin từ Nhanh
      const nhanhCustomer = await nhanhClient.getCustomerById(customerIdStr);
      
      if (!nhanhCustomer) {
        throw new Error('Không tìm thấy khách hàng trên Nhanh.vn');
      }
      
      const totalSpent = nhanhCustomer.totalAmount || 0;

      // Lấy thông tin từ Shopify
      const shopifyCustomer = await shopifyClient.getCustomerById(
        shopifyIdStr
      );

      // Build Shopify name from available fields
      const shopifyName = [
        shopifyCustomer.firstName,
        shopifyCustomer.lastName,
      ]
        .filter(Boolean)
        .join(' ')
        .trim() || shopifyCustomer.email || 'Unknown';

      // Tạo hoặc cập nhật mapping
      const mapping = await mappingService.upsertMapping({
        nhanhCustomerId: customerIdStr,
        shopifyCustomerId: shopifyIdStr,
        nhanhName: nhanhCustomer.name,
        nhanhPhone: nhanhCustomer.mobile, // API v3.0 dùng mobile
        nhanhEmail: nhanhCustomer.email,
        shopifyEmail: shopifyCustomer.email,
        shopifyPhone: shopifyCustomer.phone,
        shopifyName,
        mappingType: MappingType.MANUAL,
        mappedBy,
      });

      // Cập nhật metafield
      await shopifyClient.updateNhanhTotalSpent(shopifyIdStr, totalSpent);

      // Cập nhật sync log
      await syncLogService.updateLogStatus(syncLog.id, SyncStatus.SUCCESS);

      return {
        success: true,
        message: 'Mapping và đồng bộ thành công',
        nhanhCustomer,
        shopifyCustomer,
      };
    } catch (error) {
      console.error('Sync with mapping error:', error);
      
      await syncLogService.updateLogStatus(
        syncLog.id,
        SyncStatus.FAILED,
        error instanceof Error ? error.message : 'Unknown error',
        error
      );

      return {
        success: false,
        message: 'Lỗi khi mapping và đồng bộ',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Đồng bộ hàng loạt khách hàng
   */
  async syncBatch(
    nhanhCustomerIds: string[],
    triggeredBy?: string
  ): Promise<SyncResult[]> {
    const results: SyncResult[] = [];

    for (const customerId of nhanhCustomerIds) {
      const result = await this.syncCustomer(customerId, triggeredBy);
      results.push(result);
      
      // Delay nhỏ để tránh rate limit
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    return results;
  }

  /**
   * Lấy thống kê đồng bộ
   */
  async getSyncStats(startDate?: Date, endDate?: Date) {
    return syncLogService.getSyncStats(startDate, endDate);
  }

  /**
   * Lấy lịch sử đồng bộ của khách hàng
   */
  async getCustomerSyncHistory(nhanhCustomerId: string, limit: number = 10) {
    return syncLogService.getLogsByCustomer(nhanhCustomerId, limit);
  }
}

export const syncService = new SyncService();
