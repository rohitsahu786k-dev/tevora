import { expect, it, vi, afterEach } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ClientReviews } from "@/components/home/customer-stories";

afterEach(() => vi.unstubAllGlobals());

it("removes the section when no customer has approved a testimonial", () => {
  vi.stubGlobal("React", React);
  const html = renderToStaticMarkup(
    React.createElement(ClientReviews, { quotes: [] }),
  );
  expect(html).toBe("");
});

it("uses approved CMS quotes, escapes text and hides controls for a single quote", () => {
  vi.stubGlobal("React", React);
  const html = renderToStaticMarkup(
    React.createElement(ClientReviews, {
      quotes: [
        {
          quote: "Test <sample>",
          credit: "Test attribution",
          role: "Test role",
        },
      ],
    }),
  );
  expect(html).toContain("Test &lt;sample&gt;");
  expect(html).toContain("Test attribution");
  expect(html).toContain(">Testimonials</span>");
  expect(html).not.toContain("Sample review");
  expect(html).not.toContain("Next testimonial");
  expect(html).not.toContain("Illustrative project briefs");
});

it("keeps the carousel keyboard accessible without visible navigation buttons", () => {
  vi.stubGlobal("React", React);
  const html = renderToStaticMarkup(
    React.createElement(ClientReviews, {
      quotes: [
        { quote: "First quote", credit: "First client", role: "" },
        ...Array.from({ length: 4 }, (_, i) => ({
          quote: "Review " + i,
          credit: "Client " + i,
          role: "",
        })),
      ],
    }),
  );
  expect(html).toContain("First quote");
  expect(html).toContain('tabindex="0"');
  expect(html).not.toContain("<button");
  expect(html).not.toContain("Pause autoplay");
});

it("shows supplied ratings and locations without a review form", () => {
  vi.stubGlobal("React", React);
  const quotes = [
    {
      quote: "Excellent",
      credit: "Client",
      role: "Manager",
      location: "Delhi, India",
      rating: 4,
    },
  ];
  const render = (rating?: number) =>
    renderToStaticMarkup(
      React.createElement(ClientReviews, {
        quotes: [{ ...quotes[0]!, rating }],
      }),
    );
  expect(render(4)).toContain("4 out of 5 stars");
  expect(render(4)).toContain("Delhi, India");
  expect(render()).not.toContain("out of 5 stars");
  expect(render()).not.toContain("Write a review");
});

it("distinguishes illustrative cards from approved client statements", () => {
  vi.stubGlobal("React", React);
  const html = renderToStaticMarkup(
    React.createElement(ClientReviews, {
      quotes: [
        {
          sampleAvatar: 0,
          quote: "Example",
          credit: "Example client",
          role: "",
        },
      ],
    }),
  );
  expect(html).toContain(">Testimonials</span>");
  expect(html).not.toContain("Demo testimonials");
  expect(html).toContain("Sample review");
  expect(html).not.toContain("fictional names");
  expect(html.replace(/<[^>]+>/g, "")).toContain("What our clients say");
});
