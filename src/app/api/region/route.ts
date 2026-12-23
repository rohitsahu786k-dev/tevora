export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  return Response.json(
    { country: /^[A-Z]{2}$/.test(country) ? country : "" },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
