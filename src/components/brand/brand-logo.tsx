import Image from "next/image";
import { brandSettings } from "@/config/brand";
import { cn } from "@/lib/utils";

export function BrandLogo({
  variant = "dark",
  className,
  priority = false,
}: {
  variant?: "dark" | "light";
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={
        variant === "dark" ? brandSettings.logoDark : brandSettings.logoLight
      }
      alt={`${brandSettings.brandName}, a subsidiary of OnePWS Pvt. Ltd.`}
      width={288}
      height={52}
      // Resized on the server: shrinking the 2112px file in the browser looks soft.
      quality={100}
      priority={priority}
      className={cn("h-auto w-48", className)}
    />
  );
}
