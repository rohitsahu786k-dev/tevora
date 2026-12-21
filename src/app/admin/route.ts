import { NextResponse } from "next/server";
import { wordpressOrigin } from "@/lib/cms/wordpress";

export function GET() {
  const response = NextResponse.redirect(
    new URL("/wp-admin/", wordpressOrigin),
  );
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
