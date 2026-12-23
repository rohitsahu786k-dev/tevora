import { it, expect } from "vitest";
import { confirmationContent } from "@/lib/cms/thank-you";

it("maps only the published SCF confirmation fields", () => {
  const data = confirmationContent({
    heading: "Thank you!",
    badge: "Received",
    notes: "internal",
    email: "private",
    image:
      "https://onespaceadmin.onepws.com/wp-content/uploads/2026/12/receipt.webp",
  });
  expect(data.heading).toBe("Thank you!");
  expect(data.badge).toBe("Received");
  expect(data.image).toContain("receipt.webp");
  expect(data).not.toHaveProperty("notes");
  expect(data).not.toHaveProperty("email");
});
it("retains the receipt illustration when settings are unavailable or invalid", () => {
  for (const image of [
    null,
    "",
    "https://unrelated.example.com/image.png",
    "https://onespaceadmin.onepws.com/wp-content/uploads/../image.png",
    "javascript:alert(1)",
  ]) {
    expect(confirmationContent({ image }).image).toBe("");
  }
  expect(confirmationContent(null).heading).toBe("Thank you.");
});
