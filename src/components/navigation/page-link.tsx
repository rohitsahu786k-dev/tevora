import NextLink, { type LinkProps } from "next/link";

/**
 * Site-wide link: every page opens in a new tab. In-page anchors (#section)
 * and mailto/tel links keep their normal behaviour.
 */
export default function PageLink<RouteType>({
  target,
  rel,
  ...props
}: LinkProps<RouteType>) {
  const href = String(props.href);
  const newTab = !/^(#|mailto:|tel:)/.test(href);

  return (
    <NextLink
      {...(props as LinkProps<RouteType>)}
      target={target ?? (newTab ? "_blank" : undefined)}
      rel={rel ?? (newTab ? "noopener" : undefined)}
    />
  );
}
