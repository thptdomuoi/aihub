"use client";

import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// This component is now only used on mobile as a fallback.
// The main back functionality is integrated into the Header.
export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  if (isHomePage) {
    return null;
  }

  return (
    <div className="md:hidden">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4 -ml-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại
        </Button>
    </div>
  );
}
