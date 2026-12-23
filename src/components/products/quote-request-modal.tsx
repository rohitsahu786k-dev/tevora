"use client";

import { ButtonControl } from "@/components/ui/button";
import { useSelectedModel } from "./showcase/variant-store";
import { useSaved } from "./saved";
import Link from "@/components/navigation/page-link";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { QuickContactForm } from "@/components/contact/quick-contact-form";
import { cn } from "@/lib/utils";

const quoteRequestEvent = "onespace:open-quote-request";

export function QuoteRequestTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ButtonControl
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(quoteRequestEvent))}
      className={cn(className)}
    >
      {children}
    </ButtonControl>
  );
}

export function QuoteRequestModal({
  productName: name,
  accessorySlug,
}: {
  productName: string;
  accessorySlug?: string;
}) {
  const [style] = useSelectedModel(accessorySlug ?? "", "");
  const accessory = Boolean(accessorySlug);
  const productName = accessory && style ? name + " - " + style : name;
  const { saved } = useSaved();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
    };
    window.addEventListener(quoteRequestEvent, open);
    return () => window.removeEventListener(quoteRequestEvent, open);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quote-modal-title"
      className="border-line bg-surface text-graphite fixed inset-0 m-auto max-h-[calc(100svh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-[1.75rem] border p-0 shadow-[0_35px_100px_rgb(0_0_0/.28)] backdrop:bg-[#07100e]/70 backdrop:backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="relative p-6 sm:p-8 md:p-10">
        <ButtonControl
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close quote request form"
          className="absolute top-5 right-5 grid size-10 place-items-center rounded-full border border-black/10 bg-white text-[#111816] transition-colors hover:border-[#2f7968] hover:text-[#2f7968]"
        >
          <X aria-hidden className="size-4" />
        </ButtonControl>
        <p className="text-accent pr-12 text-xs font-semibold tracking-[.15em] uppercase">
          Project enquiry / {productName}
        </p>
        <h2
          id="quote-modal-title"
          className="mt-4 pr-12 text-[clamp(2rem,5vw,3.75rem)] leading-[.95] font-semibold tracking-[-.055em]"
        >
          {accessory ? "Check fit and request a quote." : "Request a quote."}
        </h2>
        <p className="text-ink-muted mt-4 max-w-xl text-sm leading-6 sm:text-base">
          {accessory
            ? "Tell us your furniture model, equipment and preferred position. Our team will review compatibility and prepare a quote."
            : `Share your contact details and project requirements. The ONESPACE team will follow up about the right configuration for ${productName}.`}
        </p>
        {saved.length > 0 && (
          <Link className="text-accent my-4 block underline" href="/saved">
            Request a quote for my saved items ({saved.length})
          </Link>
        )}
        <QuickContactForm
          productName={productName}
          enquiryType="Product enquiry"
        />
      </div>
    </dialog>
  );
}
