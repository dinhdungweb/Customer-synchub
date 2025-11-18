"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";

interface UnmapButtonProps {
  customerId: string;
  onUnmapComplete?: () => void;
}

export default function UnmapButton({
  customerId,
  onUnmapComplete,
}: UnmapButtonProps) {
  const [isUnmapping, setIsUnmapping] = useState(false);

  const handleUnmap = async () => {
    const confirmed = confirm(
      "Bạn có chắc muốn hủy mapping? Thao tác này không thể hoàn tác."
    );
    
    if (!confirmed) return;

    setIsUnmapping(true);

    try {
      const response = await fetch("/api/mappings", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nhanhCustomerId: customerId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        onUnmapComplete?.();
      } else {
        alert(result.error || "Hủy mapping thất bại");
      }
    } catch (error) {
      console.error("Unmap error:", error);
      alert("Lỗi khi hủy mapping");
    } finally {
      setIsUnmapping(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleUnmap}
      disabled={isUnmapping}
      className="px-3 py-2 text-xs text-error-500 hover:bg-error-50 hover:text-error-600 dark:text-error-400 dark:hover:bg-error-950"
    >
      {isUnmapping ? "Đang hủy..." : "Hủy"}
    </Button>
  );
}
