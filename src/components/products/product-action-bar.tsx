"use client";
import Link from "next/link";
import { useState } from "react";
import { Bookmark, Check, Download, Share2 } from "lucide-react";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { QuoteRequestTrigger } from "./quote-request-modal";

export function ProductActionBar({
  productName,
  productSlug,
  configurable = false,
  hasDownloads = false,
  className,
}: {
  productName: string;
  productSlug: string;
  configurable?: boolean;
  hasDownloads?: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [shared, setShared] = useState(false);
  const share = async () => {
    const data = { title: productName, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(data.url);
      setShared(true);
    } catch {
      return;
    }
  };
  return (
    <div className={cn("glass-bar sticky bottom-0 z-40 border-t", className)}>
      <div className="site-content flex min-h-16 items-center gap-1.5 overflow-x-auto py-2">
        {configurable && (
          <Link
            href={`${routes.configure}?product=${productSlug}` as never}
            className="flex min-h-10 shrink-0 items-center rounded-full bg-[#111816] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2f7968]"
          >
            Configure
          </Link>
        )}
        {hasDownloads && (
          <a
            href="#resources"
            className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#111816]"
          >
            <Download aria-hidden className="size-3.5" />
            Download
          </a>
        )}
        <button
          type="button"
          onClick={() => setSaved(!saved)}
          aria-pressed={saved}
          className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#111816]"
        >
          {saved ? (
            <Check aria-hidden className="size-3.5 text-[#2f7968]" />
          ) : (
            <Bookmark aria-hidden className="size-3.5" />
          )}
          {saved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={share}
          className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#111816]"
        >
          <Share2 aria-hidden className="size-3.5" />
          {shared ? "Copied" : "Share"}
        </button>
        <QuoteRequestTrigger
          className="ml-auto flex min-h-10 shrink-0 items-center rounded-full border border-[#111816] px-4 text-xs font-semibold text-[#111816]"
        >
          Request quote
        </QuoteRequestTrigger>
        <span className="sr-only" aria-live="polite">
          {saved ? "Product saved" : ""}
          {shared ? "Product link shared" : ""}
        </span>
      </div>
    </div>
  );
}
