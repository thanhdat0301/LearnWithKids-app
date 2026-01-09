"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Home } from "lucide-react";

export default function KidsZoneLayout({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 font-kids">
      {/* Nội dung game */}
      {children}
    </div>
  );
}
