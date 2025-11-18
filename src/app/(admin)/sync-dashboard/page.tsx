"use client";

import { useEffect, useState } from "react";
import PageBreadCrumb from "@/components/common/PageBreadCrumb";

interface Stats {
  sync: {
    total: number;
    successful: number;
    failed: number;
    pending: number;
    processing: number;
    successRate: number;
  };
  mapping: {
    total: number;
    autoMapped: number;
    manualMapped: number;
    recentSyncs: number;
  };
  webhook: {
    total: number;
    processed: number;
    failed: number;
    pending: number;
  };
}

export default function SyncDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/sync/stats");
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Đang tải thống kê...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBreadCrumb pageTitle="Dashboard Đồng Bộ" />

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Thống kê đồng bộ
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Tổng quan về hoạt động đồng bộ dữ liệu
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-dark dark:text-gray-300 dark:hover:bg-gray-900"
        >
          Làm mới
        </button>
      </div>

      {stats && (
        <>
          {/* Sync Statistics */}
          <div className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Thống kê đồng bộ
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                title="Tổng số lần đồng bộ"
                value={stats.sync.total}
                color="blue"
              />
              <StatCard
                title="Thành công"
                value={stats.sync.successful}
                color="green"
              />
              <StatCard
                title="Thất bại"
                value={stats.sync.failed}
                color="red"
              />
              <StatCard
                title="Đang xử lý"
                value={stats.sync.processing}
                color="orange"
              />
              <StatCard
                title="Tỷ lệ thành công"
                value={`${stats.sync.successRate.toFixed(1)}%`}
                color="brand"
              />
            </div>
          </div>

          {/* Mapping Statistics */}
          <div className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Thống kê mapping
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Tổng mapping"
                value={stats.mapping.total}
                color="blue"
              />
              <StatCard
                title="Tự động"
                value={stats.mapping.autoMapped}
                color="green"
              />
              <StatCard
                title="Thủ công"
                value={stats.mapping.manualMapped}
                color="orange"
              />
              <StatCard
                title="Đồng bộ 24h qua"
                value={stats.mapping.recentSyncs}
                color="brand"
              />
            </div>
          </div>

          {/* Webhook Statistics */}
          <div className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Thống kê webhook
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Tổng webhook"
                value={stats.webhook.total}
                color="blue"
              />
              <StatCard
                title="Đã xử lý"
                value={stats.webhook.processed}
                color="green"
              />
              <StatCard
                title="Thất bại"
                value={stats.webhook.failed}
                color="red"
              />
              <StatCard
                title="Chờ xử lý"
                value={stats.webhook.pending}
                color="orange"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string | number;
  color: "blue" | "green" | "red" | "orange" | "brand";
}) {
  const colorClasses = {
    blue: "border-blue-light-200 bg-blue-light-50 dark:border-blue-light-900 dark:bg-blue-light-950",
    green:
      "border-success-200 bg-success-50 dark:border-success-900 dark:bg-success-950",
    red: "border-error-200 bg-error-50 dark:border-error-900 dark:bg-error-950",
    orange:
      "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950",
    brand:
      "border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950",
  };

  return (
    <div
      className={`rounded-xl border p-6 ${colorClasses[color]} dark:border-gray-800 dark:bg-gray-dark`}
    >
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
