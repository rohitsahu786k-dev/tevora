import { afterEach, describe, expect, it, vi } from "vitest";
import { requestCatalogueQuote } from "@/app/products/quote-action";
import { sendEmail } from "@/lib/server/email";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/cms/wordpress-catalogue", () => ({
  getCatalogue: async () => [
    { slug: "project-product", title: "Project Product" },
  ],
}));
vi.mock("@/lib/server/email", () => ({
  hasEmailConfig: () => true,
  sendEmail: vi.fn(),
}));

function form(website = "") {
  const fields = new FormData();
  fields.set("name", "Project Contact");
  fields.set("email", "quote@example.invalid");
  fields.set("company", "Project Company");
  fields.set("details", "Fit-out across two sites");
  fields.set("website", website);
  return fields;
}

describe("catalogue quotations", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  const line = { slug: "project-product", quantity: 5 };

  it("reports unavailable delivery and rejects invalid requests", async () => {
    vi.stubEnv("PROJECT_ENQUIRY_DELIVERY_ENABLED", "false");
    await expect(requestCatalogueQuote([line], form())).resolves.toHaveProperty(
      "error",
      expect.stringContaining("unavailable"),
    );
    await expect(
      requestCatalogueQuote([line], form("spam")),
    ).resolves.toHaveProperty("error", expect.stringContaining("Check"));
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("uses live product names and combines quantities for one project quote", async () => {
    vi.stubEnv("PROJECT_ENQUIRY_DELIVERY_ENABLED", "true");
    vi.stubEnv("INTERNAL_NOTIFICATION_EMAIL", "team@example.invalid");
    await expect(
      requestCatalogueQuote([line, line], form()),
    ).resolves.toHaveProperty("reference", expect.any(String));
    expect(sendEmail).toHaveBeenCalledOnce();
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        replyTo: "quote@example.invalid",
        text: expect.stringContaining("10 × Project Product"),
      }),
    );
  });

  it("rejects removed products and keeps failures visible", async () => {
    vi.stubEnv("PROJECT_ENQUIRY_DELIVERY_ENABLED", "true");
    vi.stubEnv("INTERNAL_NOTIFICATION_EMAIL", "team@example.invalid");
    await expect(
      requestCatalogueQuote([{ ...line, slug: "removed-product" }], form()),
    ).resolves.toHaveProperty("error", expect.stringContaining("basket items"));
    expect(sendEmail).not.toHaveBeenCalled();
    vi.mocked(sendEmail).mockRejectedValueOnce(new Error("SMTP unavailable"));
    await expect(requestCatalogueQuote([line], form())).resolves.toHaveProperty(
      "error",
      expect.stringContaining("still available"),
    );
  });
});
