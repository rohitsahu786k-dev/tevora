"use client";

import { ButtonControl } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export type ProductFaqItem = {
  question: string;
  answer: string;
};

export function ProductFaqSection({
  productName,
  items,
  eyebrow = "Questions & Specification",
  title = `Common questions about ${productName}.`,
  description = "How project sizing, equipment integration, finishes and technical documentation work with the ONESPACE team.",
}: {
  productName: string;
  items: ProductFaqItem[];
  eyebrow?: string;
  title?: string;
  description?: ReactNode;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items.length) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-32 border-t border-black/[0.06] bg-white py-24 text-[#111816] md:py-32"
    >
      <div className="site-content grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#2f7968] uppercase">
            {eyebrow}
          </p>
          <h2
            id="faq-title"
            className="mt-3 text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance"
          >
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#56605c]">
            {description}
          </p>
        </Reveal>

        <div className="lg:col-span-8">
          <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              return (
                <div key={item.question} className="py-1">
                  <dt>
                    <ButtonControl
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                    >
                      <span className="text-lg font-semibold tracking-tight text-[#111816] transition-colors group-hover:text-[#2f7968]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-full border border-black/[0.08] transition-colors",
                          isOpen
                            ? "border-[#111816] bg-[#111816] text-white"
                            : "bg-white text-[#111816] group-hover:border-[#2f7968] group-hover:text-[#2f7968]",
                        )}
                      >
                        <Plus
                          className={cn(
                            "size-4 transition-transform duration-300",
                            isOpen && "rotate-45",
                          )}
                        />
                      </span>
                    </ButtonControl>
                  </dt>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.dd
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 text-base leading-relaxed text-[#56605c]">
                          {item.answer}
                        </p>
                      </motion.dd>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
