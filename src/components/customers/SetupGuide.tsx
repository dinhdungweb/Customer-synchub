"use client";

export default function SetupGuide() {
  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-900 dark:bg-orange-950">
      <h3 className="mb-4 text-lg font-semibold text-orange-900 dark:text-orange-100">
        ⚠️ Cần cấu hình API Keys
      </h3>
      <div className="space-y-4 text-sm text-orange-800 dark:text-orange-200">
        <p>
          Để sử dụng tính năng đồng bộ, bạn cần cấu hình API keys trong file{" "}
          <code className="rounded bg-orange-100 px-2 py-1 dark:bg-orange-900">
            .env.local
          </code>
        </p>
        <div className="space-y-2">
          <p className="font-medium">Các bước cấu hình:</p>
          <ol className="ml-4 list-decimal space-y-1">
            <li>Lấy API Key từ Nhanh.vn</li>
            <li>Lấy Access Token từ Shopify</li>
            <li>Tạo file .env.local và điền thông tin</li>
            <li>Restart development server</li>
          </ol>
        </div>
        <a
          href="/QUICK_START.md"
          target="_blank"
          className="inline-block rounded-lg bg-orange-500 px-4 py-2 font-medium text-white hover:bg-orange-600"
        >
          Xem hướng dẫn chi tiết
        </a>
      </div>
    </div>
  );
}
