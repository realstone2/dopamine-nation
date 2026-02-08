"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Check, Copy } from "lucide-react";

interface InviteLinkCopyProps {
  inviteCode: string;
}

export function InviteLinkCopy({ inviteCode }: InviteLinkCopyProps) {
  const [copied, setCopied] = useState(false);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const link = `${siteUrl}/invite/${inviteCode}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("초대 링크가 복사되었습니다");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("복사에 실패했습니다");
    }
  }

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleCopy}
    >
      {copied ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          복사됨!
        </>
      ) : (
        <>
          <Copy className="mr-2 h-4 w-4" />
          초대 링크 복사
        </>
      )}
    </Button>
  );
}
