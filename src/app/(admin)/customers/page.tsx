"use client";

import { useEffect, useState } from "react";
import { NhanhCustomer } from "@/types/customer";
import CustomerTable from "@/components/customers/CustomerTable";
import PageBreadCrumb from "@/components/common/PageBreadCrumb";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<NhanhCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageSize] = useState(50);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasPrevious, setHasPrevious] = useState(false);

  const fetchCustomers = async (next?: string) => {
    setIsLoading(true);
    try {
      const url = next
        ? `/api/nhanh/customers?pageSize=${pageSize}&next=${encodeURIComponent(next)}`
        : `/api/nhanh/customers?pageSize=${pageSize}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        const customerList = Array.isArray(data.data) ? data.data : [];
        
        // Fetch mapping data for these customers
        if (customerList.length > 0) {
          try {
            const mappingResponse = await fetch('/api/mappings');
            const mappingData = await mappingResponse.json();
            
            console.log('Mapping data received:', mappingData);
            console.log('Customer list IDs:', customerList.map((c: NhanhCustomer) => ({
              id: c.id,
              type: typeof c.id,
            })));
            
            if (mappingData.success && mappingData.mappings) {
              console.log('Mappings found:', mappingData.mappings.length);
              console.log('Mapping IDs:', mappingData.mappings.map((m: any) => ({
                nhanhId: m.nhanhCustomerId,
                type: typeof m.nhanhCustomerId,
              })));
              
              // Create a map of nhanhCustomerId -> mapping
              // Convert both customer ID and mapping ID to string for comparison
              const mappingMap = new Map(
                mappingData.mappings.map((m: any) => {
                  const key = String(m.nhanhCustomerId);
                  console.log('Mapping entry:', key, '->', m.shopifyCustomerId);
                  return [key, m];
                })
              );
              
              console.log('Mapping map size:', mappingMap.size);
              console.log('Mapping map keys:', Array.from(mappingMap.keys()));
              
              // Attach mapping info to customers
              const customersWithMapping = customerList.map((customer: NhanhCustomer) => {
                // Convert customer ID to string for lookup
                const customerIdStr = String(customer.id);
                const mapping = mappingMap.get(customerIdStr) as any;
                console.log(`Customer ${customer.id} (${customerIdStr}) mapping:`, mapping ? 'FOUND ✅' : 'NOT FOUND ❌');
                if (mapping) {
                  console.log('  -> Shopify:', mapping.shopifyName, mapping.shopifyEmail);
                }
                return {
                  ...customer,
                  mapping: mapping ? {
                    shopifyCustomerId: mapping.shopifyCustomerId,
                    shopifyName: mapping.shopifyName,
                    shopifyEmail: mapping.shopifyEmail,
                    mappingType: mapping.mappingType,
                    lastSyncedAt: mapping.lastSyncedAt,
                  } : undefined,
                };
              });
              
              setCustomers(customersWithMapping);
            } else {
              console.log('No mappings in response');
              setCustomers(customerList);
            }
          } catch (mappingError) {
            console.error('Error fetching mappings:', mappingError);
            setCustomers(customerList);
          }
        } else {
          setCustomers([]);
        }
        
        setNextCursor(data.paginator?.next || null);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
      setCustomers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleFirstPage = () => {
    setHasPrevious(false);
    fetchCustomers(undefined);
  };

  const handleNextPage = () => {
    if (nextCursor) {
      setHasPrevious(true);
      fetchCustomers(nextCursor);
    }
  };

  const handleBatchSync = async () => {
    if (customers.length === 0) return;

    const confirmed = confirm(
      `Bạn có chắc muốn đồng bộ ${customers.length} khách hàng?`
    );
    if (!confirmed) return;

    try {
      const customerIds = customers.map((c) => c.id);
      const response = await fetch("/api/shopify/sync", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ customerIds }),
      });

      const result = await response.json();

      if (result.success) {
        const successCount = result.results.filter(
          (r: any) => r.success
        ).length;
        alert(`Đồng bộ thành công ${successCount}/${customers.length} khách hàng`);
        fetchCustomers();
      }
    } catch (error) {
      console.error("Batch sync error:", error);
      alert("Lỗi khi đồng bộ hàng loạt");
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <PageBreadCrumb pageTitle="Quản lý khách hàng" />

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Danh sách khách hàng Nhanh.vn
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Quản lý và đồng bộ thông tin khách hàng với Shopify
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => fetchCustomers(undefined)}
            disabled={isLoading}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-dark dark:text-gray-300 dark:hover:bg-gray-900"
          >
            {isLoading ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            onClick={handleBatchSync}
            disabled={isLoading || customers.length === 0}
            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
          >
            Đồng bộ tất cả
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-dark">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Tổng khách hàng
          </p>
          <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
            {customers.length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-dark">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Đã mapping
          </p>
          <p className="mt-2 text-3xl font-semibold text-success-600 dark:text-success-400">
            {customers.filter(c => c.mapping).length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-dark">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Tổng chi tiêu
          </p>
          <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
            {Array.isArray(customers)
              ? customers
                  .reduce((sum, c) => sum + (c.totalAmount || 0), 0)
                  .toLocaleString("vi-VN")
              : "0"}{" "}
            ₫
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-dark">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Có trang tiếp theo
          </p>
          <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
            {nextCursor ? "Có" : "Không"}
          </p>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-dark">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Đang tải dữ liệu...
            </p>
          </div>
        </div>
      ) : (
        <CustomerTable customers={customers} onRefresh={() => fetchCustomers()} />
      )}

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={handleFirstPage}
          disabled={!hasPrevious}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-dark dark:text-gray-300 dark:hover:bg-gray-900"
        >
          Trang đầu
        </button>
        <span className="text-sm text-gray-700 dark:text-gray-400">
          {customers.length} khách hàng
        </span>
        <button
          onClick={handleNextPage}
          disabled={!nextCursor}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-dark dark:text-gray-300 dark:hover:bg-gray-900"
        >
          Trang sau
        </button>
      </div>
    </div>
  );
}
