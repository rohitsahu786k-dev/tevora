import { redirect } from "next/navigation";
import { routes } from "@/lib/routes";

export default async function PartnerApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const { type } = await searchParams;
  if (typeof type === "string")
    redirect(`${routes.partners}?type=${encodeURIComponent(type)}#partner-application`);
  redirect(`${routes.partners}#partner-application`);
}
