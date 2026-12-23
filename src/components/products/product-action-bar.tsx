"use client";
import { SecondaryButton, PrimaryButton } from "@/components/ui/button";
import { useSelectedModel } from "./showcase/variant-store";
import Link from "@/components/navigation/page-link";
import { useState } from "react";
import { SaveButton } from "./saved";
import { Download, Share2 } from "lucide-react";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { QuoteRequestTrigger } from "./quote-request-modal";

export function ProductActionBar({
  accessory,
  productName,
  productSlug,
  configurable = false,
  hasDownloads = false,
  className,
}: {
  accessory?: boolean;
  productName: string;
  productSlug: string;
  configurable?: boolean;
  hasDownloads?: boolean;
  className?: string;
}) {
  const [style] = useSelectedModel(productSlug, "");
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
          <SecondaryButton
            asChild
            className="min-h-10 shrink-0 gap-1.5 px-3 text-xs"
          >
            <Link href={`${routes.configure}?product=${productSlug}` as never}>
              Configure
            </Link>
          </SecondaryButton>
        )}
        {hasDownloads && (
          <SecondaryButton
            asChild
            className="min-h-10 shrink-0 gap-1.5 px-3 text-xs"
          >
            <a href="#resources">
              <Download aria-hidden className="size-3.5" />
              Download
            </a>
          </SecondaryButton>
        )}
        <SaveButton
          accessory={accessory}
          variant={accessory ? style : undefined}
          slug={productSlug}
          title={productName}
        />
        <SecondaryButton
          className="min-h-10 shrink-0 gap-1.5 px-3 text-xs"
          type="button"
          onClick={share}
        >
          <Share2 aria-hidden className="size-3.5" />
          {shared ? "Copied" : "Share"}
        </SecondaryButton>
        <PrimaryButton
          asChild
          className="ml-auto min-h-10 shrink-0 px-4 text-xs"
        >
          <QuoteRequestTrigger>Request quote</QuoteRequestTrigger>
        </PrimaryButton>
        <span className="sr-only" aria-live="polite">
          {shared ? "Product link shared" : ""}
        </span>
      </div>
    </div>
  );
}
