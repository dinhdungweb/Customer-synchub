"use client";

import { useState } from "react";
import { NhanhCustomer } from "@/types/customer";
import MappingModal from "./MappingModal";
import SyncButton from "./SyncButton";
import UnmapButton from "./UnmapButton";
import Button from "@/components/ui/button/Button";

interface CustomerTableProps {
  customers: NhanhCustomer[];
  onRefresh: () => void;
}

export default function CustomerTable({
  customers,
  onRefresh,
}: CustomerTableProps) {
  const [selectedCustomer, setSelectedCustomer] =
    useState<NhanhCustomer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = (customer: NhanhCustomer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleMapping = async (shopifyCustomerId: string) => {
    if (!selectedCustomer) return;

    try {
      const response = await fetch("/api/shopify/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nhanhCustomerId: selectedCustomer.id,
          shopifyCustomerId,
          mode: "manual",
        }),
      });

      const result = await response.json();

      console.log('Mapping result:', result);

      if (result.success) {
        alert("Mapping và đồng bộ thành công!");
        setIsModalOpen(false);
        // Refresh data
        onRefresh();
      } else {
        alert(result.message || result.error || "Mapping thất bại");
      }
    } catch (error) {
      console.error("Mapping error:", error);
      alert("Lỗi khi mapping");
    }
  };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-dark">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Khách hàng
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Liên hệ
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Shopify
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Loại
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Tổng chi tiêu
              </th>
              <th className="px-6 py-4 text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-900"
              >
                {/* Khách hàng (ID + Tên) */}
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {customer.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      ID: {customer.id}
                    </span>
                  </div>
                </td>

                {/* Liên hệ (SĐT + Email) */}
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    {customer.mobile && (
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-400">
                        <svg
                          className="h-4 w-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                        <span>{customer.mobile}</span>
                      </div>
                    )}
                    {customer.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-400">
                        <svg
                          className="h-4 w-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          />
                        </svg>
                        <span>{customer.email}</span>
                      </div>
                    )}
                    {!customer.mobile && !customer.email && (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </div>
                </td>

                {/* Shopify Customer (Mapping) */}
                <td className="px-6 py-4">
                  {customer.mapping ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {customer.mapping.shopifyName || 
                         customer.mapping.shopifyEmail || 
                         'Không có tên'}
                      </span>
                      {customer.mapping.shopifyEmail && 
                       customer.mapping.shopifyEmail !== customer.mapping.shopifyName && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {customer.mapping.shopifyEmail}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400 dark:text-gray-500">
                      -
                    </span>
                  )}
                </td>

                {/* Loại khách hàng */}
                <td className="px-6 py-4">
                  {customer.type === 1 && (
                    <span className="inline-flex rounded-full bg-blue-light-50 px-3 py-1 text-xs font-medium text-blue-light-700 dark:bg-blue-light-950 dark:text-blue-light-300">
                      Khách lẻ
                    </span>
                  )}
                  {customer.type === 2 && (
                    <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                      Khách sỉ
                    </span>
                  )}
                  {customer.type === 3 && (
                    <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                      Đại lý
                    </span>
                  )}
                  {!customer.type && (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </td>

                {/* Tổng chi tiêu */}
                <td className="px-6 py-4">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {(customer.totalAmount || 0).toLocaleString("vi-VN")} ₫
                  </span>
                </td>

                {/* Thao tác */}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {customer.mapping ? (
                      <>
                        <SyncButton
                          customerId={customer.id}
                          onSyncComplete={onRefresh}
                        />
                        <UnmapButton
                          customerId={customer.id}
                          onUnmapComplete={onRefresh}
                        />
                      </>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleOpenModal(customer)}
                        className="px-3 py-2 text-xs"
                      >
                        Mapping
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {customers.length === 0 && (
          <div className="py-12 text-center text-gray-500 dark:text-gray-400">
            Không có dữ liệu khách hàng
          </div>
        )}
      </div>

      {selectedCustomer && (
        <MappingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          nhanhCustomer={selectedCustomer}
          onMapping={handleMapping}
        />
      )}
    </>
  );
}
