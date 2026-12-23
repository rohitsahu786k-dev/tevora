import { sendPartnerEnquiry } from "@/app/partners/enquiry-action";
import { opportunities } from "@/content/partner-network";
vi.mock("next/server", () => ({ after: vi.fn() }));
import { recordEnquiry, updateDelivery } from "@/lib/server/enquiry-store";
vi.mock("@/lib/server/enquiry-store", () => ({
  recordEnquiry: vi.fn(async () => 12),
  updateDelivery: vi.fn(async () => {}),
}));
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  submitQuickEnquiry,
  submitProjectEnquiry,
} from "@/app/contact/actions";
import { submitResourceAccessRequest } from "@/app/resources/actions";
import { sendEmail } from "@/lib/server/email";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/email", () => ({
  sendEmail: vi.fn(),
  hasEmailConfig: () => true,
}));

beforeEach(() => {
  for (const [key, value] of Object.entries({
    FORM_DELIVERY_MODE: "email",
    SMTP_USER: "site@example.com",
    SMTP_PASSWORD: "test-only",
    INTERNAL_NOTIFICATION_EMAIL: "team@example.com",
    PROJECT_ENQUIRY_DELIVERY_ENABLED: "true",
  }))
    vi.stubEnv(key, value);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
function quick() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    name: "Alex",
    email: "visitor@example.com",
    product: "VISTA Duo",
    company: "",
    phone: "",
    interest: "Product enquiry",
    message: "Please send a quote.",
    website: "",
  }))
    form.set(key, value);
  return form;
}
it("rejects spam and sends the product quote to the team and a separate thank you to the customer", async () => {
  const spam = quick();
  spam.set("website", "spam");
  expect((await submitQuickEnquiry(spam)).ok).toBe(false);
  expect(sendEmail).not.toHaveBeenCalled();
  expect((await submitQuickEnquiry(quick())).ok).toBe(true);
  expect(sendEmail).toHaveBeenCalledWith(
    expect.objectContaining({
      to: "team@example.com",
      replyTo: "visitor@example.com",
      text: expect.stringContaining("VISTA Duo"),
    }),
  );
  expect((await submitQuickEnquiry(quick())).ok).toBe(false);
  expect(sendEmail).toHaveBeenCalledTimes(2);
  expect(recordEnquiry).toHaveBeenCalledTimes(1);
  await vi.waitFor(() =>
    expect(updateDelivery).toHaveBeenCalledWith(12, true, true),
  );
  const [team, customer] = vi
    .mocked(sendEmail)
    .mock.calls.map(([mail]) => mail);
  for (const mail of [team, customer])
    expect(JSON.stringify(mail)).not.toMatch(
      /reference:|[a-f0-9]{8}-[a-f0-9]{4}-/i,
    );
  expect(customer.to).toBe("visitor@example.com");
  expect(customer.html).toContain("Thank you");
  expect(customer.html).not.toContain("VISTA Duo");
});
it("keeps saved enquiries if SMTP fails and blocks mail on storage failure", async () => {
  const form = quick();
  form.set("email", "other@example.com");
  vi.mocked(recordEnquiry).mockRejectedValueOnce(new Error("offline"));
  expect((await submitQuickEnquiry(form)).ok).toBe(false);
  expect(sendEmail).not.toHaveBeenCalled();
  vi.mocked(sendEmail).mockRejectedValueOnce(new Error("SMTP failed"));
  expect((await submitQuickEnquiry(form)).ok).toBe(true);
  await vi.waitFor(() =>
    expect(updateDelivery).toHaveBeenCalledWith(12, false, true),
  );
});
it("includes validated project files and handles access requests without a database", async () => {
  const data = new FormData();
  const fields = {
    name: "Alex",
    company: "Example",
    workEmail: "alex@example.com",
    role: "Designer",
    country: "India",
    projectType: "Office",
    website: "",
  };
  data.set(
    "payload",
    JSON.stringify({
      ...fields,
      projectName: "Test room",
      sector: "education",
      space: "classroom",
      location: "Delhi",
      productInterest: "ARC",
      technologyRequirements: "Display and audio",
      projectStage: "Design",
      quantity: "1",
      timeline: "This year",
      phone: "",
      consent: true,
    }),
  );
  data.append(
    "files",
    new File(["test"], "brief.pdf", { type: "application/pdf" }),
  );
  expect((await submitProjectEnquiry(data)).ok).toBe(true);
  expect(sendEmail).toHaveBeenCalledWith(
    expect.objectContaining({
      attachments: [
        expect.objectContaining({
          filename: "brief.pdf",
          content: Buffer.from("test"),
        }),
      ],
    }),
  );
  data.set(
    "payload",
    JSON.stringify({ ...fields, resourceTitle: "Catalogue" }),
  );
  expect((await submitResourceAccessRequest(data)).ok).toBe(true);
  expect(sendEmail).toHaveBeenCalledWith(
    expect.objectContaining({ text: expect.stringContaining("Catalogue") }),
  );
});

it("escapes user content and enforces remote limits", async () => {
  const data = quick();
  data.set("email", "escape@example.com");
  data.set("message", "<script>alert(1)</script>");
  expect((await submitQuickEnquiry(data)).ok).toBe(true);
  expect(vi.mocked(sendEmail).mock.calls[0][0].html).toContain(
    "&lt;script&gt;",
  );
  vi.mocked(recordEnquiry).mockResolvedValueOnce(null);
  data.set("email", "limit@example.com");
  expect((await submitQuickEnquiry(data)).ok).toBe(false);
  expect(sendEmail).toHaveBeenCalledTimes(2);
});

it("saves partnership interests before notifying both parties", async () => {
  vi.stubEnv("PARTNER_APPLICATION_DELIVERY_ENABLED", "true");
  const form = quick();
  form.set("email", "partner@example.com");
  form.set("company", "Example");
  form.set("location", "Delhi");
  form.set("categories", opportunities[0][0]);
  form.set("phone", "+91 90000 00000");
  form.set("website", "bot");
  expect(await sendPartnerEnquiry(form)).toHaveProperty("error");
  expect(recordEnquiry).not.toHaveBeenCalled();
  form.set("website", "");
  for (const field of ["phone", "message"]) {
    const value = form.get(field)!;
    for (const empty of ["", "   "]) {
      form.set(field, empty);
      expect(await sendPartnerEnquiry(form)).toHaveProperty("error");
    }
    form.set(field, value);
  }
  expect(recordEnquiry).not.toHaveBeenCalled();
  expect(sendEmail).not.toHaveBeenCalled();
  expect(await sendPartnerEnquiry(form)).toEqual({ sent: true });
  expect(recordEnquiry).toHaveBeenCalledWith(
    "partnership enquiry",
    "partner@example.com",
    expect.arrayContaining([["Interests", opportunities[0][1]]]),
  );
  expect(sendEmail).toHaveBeenCalledTimes(2);
});
it("rejects a filled resource honeypot without saving or emailing", async () => {
  const form = new FormData();
  form.set(
    "payload",
    JSON.stringify({
      name: "Anne",
      company: "ABC",
      workEmail: "anne@example.com",
      country: "India",
      role: "Designer",
      projectType: "Office",
      website: "spam",
    }),
  );
  expect((await submitResourceAccessRequest(form)).ok).toBe(false);
  expect(recordEnquiry).not.toHaveBeenCalled();
  expect(sendEmail).not.toHaveBeenCalled();
});
it("keeps a saved enquiry when the customer mailbox rejects delivery", async () => {
  const form = quick();
  form.set("email", "other-customer@example.com");
  vi.mocked(sendEmail)
    .mockImplementationOnce(async () => ({}) as never)
    .mockRejectedValueOnce(new Error("Rejected"));
  expect((await submitQuickEnquiry(form)).ok).toBe(true);
  await vi.waitFor(() =>
    expect(updateDelivery).toHaveBeenCalledWith(12, true, false),
  );
});
