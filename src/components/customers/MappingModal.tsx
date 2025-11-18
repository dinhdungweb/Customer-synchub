"use client";

import { useState } from "react";
import { ShopifyCustomer } from "@/types/customer";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

interface MappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  nhanhCustomer: {
    id: string;
    name: string;
    mobile: string;
    email?: string;
  };
  onMapping: (shopifyCustomerId: string) => Promise<void>;
}

export default function MappingModal({
  isOpen,
  onClose,
  nhanhCustomer,
  onMapping,
}: MappingModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ShopifyCustomer[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isMapping, setIsMapping] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<ShopifyCustomer | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/shopify/customers?query=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();

      if (data.success) {
        setSearchResults(data.data);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleMapping = async () => {
    if (!selectedCustomer) return;

    setIsMapping(true);
    try {
      await onMapping(selectedCustomer.id);
      onClose();
    } catch (error) {
      console.error("Mapping error:", error);
    } finally {
      setIsMapping(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl p-6">
      {/* Header */}
      <h3 className="mb-6 text-xl font-semibold text-gray-900 dark:text-white">
        Mapping khách hàng
      </h3>

        {/* Nhanh Customer Info */}
        <div className="mb-6 rounded-lg bg-gray-50 p-4 dark:bg-gray-900">
          <h4 className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Khách hàng Nhanh.vn
          </h4>
          <div className="space-y-1 text-sm">
            <p className="text-gray-900 dark:text-white">
              <span className="font-medium">Tên:</span> {nhanhCustomer.name}
            </p>
            <p className="text-gray-700 dark:text-gray-400">
              <span className="font-medium">SĐT:</span> {nhanhCustomer.mobile}
            </p>
            {nhanhCustomer.email && (
              <p className="text-gray-700 dark:text-gray-400">
                <span className="font-medium">Email:</span>{" "}
                {nhanhCustomer.email}
              </p>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Tìm kiếm khách hàng Shopify
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Nhập email hoặc số điện thoại..."
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white"
            />
            <Button size="sm" onClick={handleSearch} disabled={isSearching}>
              {isSearching ? "Đang tìm..." : "Tìm kiếm"}
            </Button>
          </div>
        </div>

        {/* Search Results */}
        <div className="mb-6 max-h-80 overflow-y-auto custom-scrollbar">
          {searchResults.length > 0 ? (
            <div className="space-y-2">
              {searchResults.map((customer) => (
                <div
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className={`cursor-pointer rounded-lg border p-4 transition ${
                    selectedCustomer?.id === customer.id
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                      : "border-gray-200 hover:border-gray-300 dark:border-gray-800 dark:hover:border-gray-700"
                  }`}
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {customer.firstName} {customer.lastName}
                    </p>
                    {customer.email && (
                      <p className="text-gray-700 dark:text-gray-400">
                        Email: {customer.email}
                      </p>
                    )}
                    {customer.phone && (
                      <p className="text-gray-700 dark:text-gray-400">
                        SĐT: {customer.phone}
                      </p>
                    )}
                    <p className="text-gray-500 dark:text-gray-500">
                      Tổng chi tiêu: {customer.totalSpent || "0"} VNĐ
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-500 dark:text-gray-400">
              {searchQuery
                ? "Không tìm thấy khách hàng"
                : "Nhập thông tin để tìm kiếm"}
            </div>
          )}
        </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button size="sm" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button
          size="sm"
          onClick={handleMapping}
          disabled={!selectedCustomer || isMapping}
        >
          {isMapping ? "Đang mapping..." : "Xác nhận mapping"}
        </Button>
      </div>
    </Modal>
  );
}
