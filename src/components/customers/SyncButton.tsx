"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";

interface SyncButtonProps {
  customerId: string;
  onSyncComplete?: () => void;
}

export default function SyncButton({
  customerId,
  onSyncComplete,
}: SyncButtonProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState("");

  const handleSync = async () => {
    setIsSyncing(true);
    setMessage("");

    try {
      const response = await fetch("/api/shopify/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nhanhCustomerId: customerId,
          mode: "auto",
        }),
      });

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 500));
        throw new Error("Server trả về lỗi không mong đợi");
      }

      const result = await response.json();

      if (result.success) {
        setMessage("Đồng bộ thành công!");
        onSyncComplete?.();
      } else {
        setMessage(result.message || result.error || "Đồng bộ thất bại");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Lỗi khi đồng bộ";
      setMessage(errorMessage);
      console.error("Sync error:", error);
    } finally {
      setIsSyncing(false);
      setTimeout(() => setMessage(""), 5000);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        onClick={handleSync}
        disabled={isSyncing}
        className="bg-success-500 hover:bg-success-600 disabled:bg-success-300 px-3 py-2 text-xs"
      >
        {isSyncing ? "Đang đồng bộ..." : "Đồng bộ"}
      </Button>
      {message && (
        <span
          className={`text-xs ${
            message.includes("thành công")
              ? "text-success-500"
              : "text-error-500"
          }`}
        >
          {message}
        </span>
      )}
    </div>
  );
}
