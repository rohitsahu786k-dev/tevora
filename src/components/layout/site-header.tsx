"use client";
import { SavedLink } from "@/components/products/saved";
import Link from "@/components/navigation/page-link";
import { ButtonControl, PrimaryButton } from "@/components/ui/button";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Home, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { GlobalSearch } from "@/components/search";
import { BrandLogo } from "@/components/brand/brand-logo";
import preview from "./preview-glass.module.css";
import {
  mainNavigation,
  productMenuGroups,
  sectorMenuItems,
  spaceMenuGroups,
  type MenuLink,
} from "@/config/navigation";
import { brandSettings } from "@/config/brand";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { motionTokens } from "@/lib/motion/tokens";

type MenuName = "products" | "spaces" | "sectors";
const isActive = (pathname: string, href: string) =>
  href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
function MenuItem({ item, close }: { item: MenuLink; close: () => void }) {
  return (
    <Link
      href={item.href as never}
      onClick={close}
      className="group block py-3"
    >
      <span className="group-hover:text-accent font-semibold">
        {item.label}
      </span>
      {item.description && (
        <span className="type-caption text-ink-muted mt-1 block max-w-xs">
          {item.description}
        </span>
      )}
    </Link>
  );
}
function MegaMenu({
  name,
  close,
  keepOpen,
}: {
  name: MenuName;
  close: () => void;
  keepOpen: () => void;
}) {
  return (
    <motion.div
      id="desktop-navigation-panel"
      onPointerEnter={keepOpen}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5, pointerEvents: "none" }}
      transition={{
        duration: motionTokens.duration.component,
        ease: motionTokens.easing.enter,
      }}
      className={cn(preview.glass, "text-graphite absolute inset-x-0 top-full")}
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: motionTokens.stagger.tight },
          },
        }}
        className="site-content py-8"
      >
        {name === "products" && (
          <div className="grid grid-cols-5 gap-8">
            {productMenuGroups.map((group) => (
              <motion.div
                key={group.label}
                variants={{
                  hidden: { opacity: 0.72, y: 8 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <p className="type-eyebrow border-line text-accent border-b pb-3">
                  {group.label}
                </p>
                {group.items.map((item) => (
                  <MenuItem key={item.href} item={item} close={close} />
                ))}
              </motion.div>
            ))}
          </div>
        )}
        {name === "spaces" && (
          <>
            <div className="grid grid-cols-4 gap-8">
              {spaceMenuGroups.map((group) => (
                <div key={group.label}>
                  <p className="type-eyebrow border-line text-accent border-b pb-3">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-x-4">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href as never}
                        onClick={close}
                        className="hover:text-accent min-h-10 py-2 text-xs font-semibold"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Link
              href={routes.spaces}
              onClick={close}
              className="border-graphite mt-6 inline-flex min-h-11 items-center border-b text-sm font-semibold"
            >
              View All Spaces
            </Link>
          </>
        )}
        {name === "sectors" && (
          <div className="grid grid-cols-4 gap-x-8 gap-y-2">
            {sectorMenuItems.map((item) => (
              <MenuItem key={item.href} item={item} close={close} />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
function MobileGroup({
  label,
  items,
  active,
  pathname,
  close,
}: {
  label: string;
  items: MenuLink[];
  active: boolean;
  pathname: string;
  close: () => void;
}) {
  const [open, setOpen] = useState(active);
  return (
    <div className="border-b border-white/15">
      <ButtonControl
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-16 w-full items-center justify-between text-left text-xl font-medium"
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </ButtonControl>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: motionTokens.duration.component }}
            className="overflow-hidden pb-5"
          >
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href as never}
                    onClick={close}
                    aria-current={
                      isActive(pathname, item.href) ? "page" : undefined
                    }
                    className={cn(
                      "flex min-h-12 items-center border-l-2 pl-4 text-sm",
                      isActive(pathname, item.href)
                        ? "border-emerald-300 text-emerald-300"
                        : "border-white/20 text-white/70",
                    )}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SiteHeader() {
  const segment = useSelectedLayoutSegment();
  const currentPath = usePathname();
  const pathname = segment === null ? routes.home : currentPath;
  const [scrolled, setScrolled] = useState(false);
  const [desktopMenu, setDesktopMenu] = useState<MenuName | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const keepOpen = () => window.clearTimeout(closeTimer.current);
  const close = () => {
    keepOpen();
    setDesktopMenu(null);
  };
  const leaveMenu = () => {
    keepOpen();
    closeTimer.current = window.setTimeout(() => setDesktopMenu(null), 160);
  };
  const mobileRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const productPreview =
    pathname === "/" ||
    pathname === routes.company ||
    pathname === "/design-test" ||
    pathname.startsWith("/product/");
  const transparent = productPreview && !scrolled && !mobileOpen;
  const hasWhiteProductHeader =
    pathname === routes.products ||
    pathname.startsWith(`${routes.products}/`) ||
    pathname.startsWith("/product/") ||
    /^\/accessories\/[^/]+/.test(pathname);
  useEffect(() => {
    const update = () =>
      setScrolled(window.scrollY > (productPreview ? 0 : 24));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [productPreview]);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 1280px)");
    const reset = () => {
      setDesktopMenu(null);
      setMobileOpen(false);
    };
    desktop.addEventListener("change", reset);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDesktopMenu(null);
        setMobileOpen(false);
      }
    };
    const outside = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node))
        setDesktopMenu(null);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("mousedown", outside);
    return () => {
      window.clearTimeout(closeTimer.current);
      desktop.removeEventListener("change", reset);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("mousedown", outside);
    };
  }, []);
  useEffect(() => {
    if (!mobileOpen || !mobileRef.current) return;
    const previous = document.body.style.overflow;
    const trigger = menuTriggerRef.current;
    document.body.style.overflow = "hidden";
    const panel = mobileRef.current;
    const first = panel.querySelector<HTMLElement>("button,a[href]");
    first?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = [
        ...panel.querySelectorAll<HTMLElement>(
          "button:not([disabled]),a[href]",
        ),
      ];
      const start = items[0],
        end = items.at(-1);
      if (event.shiftKey && document.activeElement === start) {
        event.preventDefault();
        end?.focus();
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault();
        start?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      document.body.style.overflow = previous;
      trigger?.focus();
    };
  }, [mobileOpen]);
  const mobileProducts = productMenuGroups.flatMap((group) => group.items);
  const mobileSpaces = spaceMenuGroups.flatMap((group) => group.items);
  return (
    <>
      <header
        ref={headerRef}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse" && desktopMenu) leaveMenu();
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            close();
        }}
        className={cn(
          "top-0 z-[var(--z-header)] w-full border-b transition-colors duration-200 motion-reduce:transition-none",
          productPreview ? "fixed" : "sticky",
          transparent
            ? "border-white/20 text-white"
            : scrolled || productPreview
              ? "text-graphite border-transparent"
              : cn(
                  "border-line text-graphite",
                  hasWhiteProductHeader ? "bg-white" : "bg-canvas",
                ),
        )}
      >
        {/* Keep the blur off the parent so the menu can sample the page behind it. */}
        {!transparent && (scrolled || productPreview) && (
          <div
            aria-hidden
            className={cn(
              preview.glass,
              "pointer-events-none absolute inset-0 -z-10",
            )}
          />
        )}
        <div
          className={cn(
            "site-content flex items-center gap-2 transition-[min-height] duration-300 motion-reduce:transition-none min-[1390px]:max-[1480px]:gap-2 sm:gap-4",
            scrolled ? "min-h-16" : "min-h-16 sm:min-h-20",
          )}
        >
          <Link
            href={routes.home}
            className="me-auto flex min-h-11 min-w-0 flex-col justify-center leading-none"
            aria-label={`${brandSettings.brandName} home`}
          >
            <BrandLogo
              variant="dark"
              priority
              className={cn("w-52 max-w-full sm:w-64", transparent && "hidden")}
            />
            {productPreview && (
              <BrandLogo
                variant="light"
                priority
                className={cn(
                  "w-52 max-w-full sm:w-64",
                  !transparent && "hidden",
                )}
              />
            )}
          </Link>
          <nav
            aria-label="Primary"
            data-site-nav
            className="hidden h-20 items-stretch xl:flex max-[1480px]:[&>*]:px-1.5 max-[1390px]:[&>*]:min-w-0 max-[1390px]:[&>*]:px-1"
          >
            {mainNavigation
              .filter((item) => item.label !== "Contact")
              .map((item) =>
                "menu" in item ? (
                  <ButtonControl
                    key={item.label}
                    type="button"
                    aria-expanded={desktopMenu === item.menu}
                    aria-controls={
                      desktopMenu === item.menu
                        ? "desktop-navigation-panel"
                        : undefined
                    }
                    aria-haspopup="true"
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return;
                      keepOpen();
                      setDesktopMenu(item.menu);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === "mouse") leaveMenu();
                    }}
                    onClick={() => {
                      keepOpen();
                      setDesktopMenu((current) =>
                        current === item.menu ? null : item.menu,
                      );
                    }}
                    className={cn(
                      "flex min-w-16 items-center justify-center gap-1 border-b-2 px-2 text-xs font-semibold whitespace-nowrap min-[1700px]:min-w-20",
                      desktopMenu
                        ? desktopMenu === item.menu
                          ? "border-accent bg-emerald-400/10"
                          : "border-transparent"
                        : isActive(pathname, item.href)
                          ? "border-accent"
                          : "border-transparent",
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "size-3 transition-transform",
                        desktopMenu === item.menu && "rotate-180",
                      )}
                    />
                  </ButtonControl>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href as never}
                    onClick={close}
                    aria-current={
                      isActive(pathname, item.href) ? "page" : undefined
                    }
                    className={cn(
                      "flex min-w-16 items-center justify-center border-b-2 px-2 text-xs font-semibold whitespace-nowrap min-[1700px]:min-w-20",
                      isActive(pathname, item.href)
                        ? "border-accent"
                        : "border-transparent",
                    )}
                  >
                    {item.label}
                  </Link>
                ),
              )}
          </nav>
          <SavedLink compact />
          <GlobalSearch inverse={transparent} />
          <PrimaryButton
            asChild
            inverse={transparent}
            className="hidden min-h-11 shrink-0 px-4 text-xs lg:flex"
          >
            <Link href={routes.contact}>Contact us</Link>
          </PrimaryButton>
          <ButtonControl
            ref={menuTriggerRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(true)}
            className={cn(
              "grid size-11 shrink-0 place-items-center border xl:hidden",
              transparent ? "border-white/30" : "border-line",
            )}
            aria-label="Open navigation"
          >
            <Menu aria-hidden className="size-5" />
          </ButtonControl>
        </div>
        <AnimatePresence>
          {desktopMenu && (
            <MegaMenu name={desktopMenu} close={close} keepOpen={keepOpen} />
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            ref={mobileRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{
              duration: motionTokens.duration.component,
              ease: motionTokens.easing.enter,
            }}
            className="bg-brand-950 fixed inset-0 z-[var(--z-mobile-nav)] h-dvh w-full overflow-y-auto overscroll-contain text-white"
          >
            <div className="site-content min-h-dvh pt-[env(safe-area-inset-top)] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
              <header className="flex min-h-20 items-center justify-between border-b border-white/15">
                <Link
                  href={routes.home}
                  aria-label={`${brandSettings.brandName} home`}
                >
                  <BrandLogo variant="light" className="w-52 max-w-full" />
                </Link>
                <ButtonControl
                  onClick={() => setMobileOpen(false)}
                  className="grid size-11 place-items-center border border-white/30"
                  aria-label="Close navigation"
                >
                  <X aria-hidden className="size-5" />
                </ButtonControl>
              </header>
              <nav aria-label="Mobile primary" className="mt-5">
                <Link
                  href={routes.home}
                  onClick={() => setMobileOpen(false)}
                  aria-current={pathname === routes.home ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center gap-3 border-b border-white/15 text-lg",
                    pathname === routes.home && "text-emerald-300",
                  )}
                >
                  <Home aria-hidden className="size-5" />
                  <span>Home</span>
                </Link>
                <MobileGroup
                  label="Products"
                  items={mobileProducts}
                  active={
                    isActive(pathname, routes.products) ||
                    isActive(pathname, "/product")
                  }
                  pathname={pathname}
                  close={() => setMobileOpen(false)}
                />
                <MobileGroup
                  label="Spaces"
                  items={mobileSpaces}
                  active={isActive(pathname, routes.spaces)}
                  pathname={pathname}
                  close={() => setMobileOpen(false)}
                />
                <MobileGroup
                  label="Sectors"
                  items={sectorMenuItems}
                  active={isActive(pathname, routes.sectors)}
                  pathname={pathname}
                  close={() => setMobileOpen(false)}
                />
                <div className="grid pt-4">
                  {mainNavigation
                    .filter(
                      (item) =>
                        !["Products", "Spaces", "Sectors", "Contact"].includes(
                          item.label,
                        ),
                    )
                    .map((item) => (
                      <Link
                        key={item.label}
                        href={item.href as never}
                        onClick={() => setMobileOpen(false)}
                        aria-current={
                          isActive(pathname, item.href) ? "page" : undefined
                        }
                        className={cn(
                          "flex min-h-14 items-center border-b border-white/15 text-lg",
                          isActive(pathname, item.href) && "text-emerald-300",
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}
                </div>
                <PrimaryButton asChild inverse className="mt-8 w-full">
                  <Link
                    href={routes.contact}
                    onClick={() => setMobileOpen(false)}
                  >
                    Discuss Your Project
                  </Link>
                </PrimaryButton>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
