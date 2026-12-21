import { afterEach, describe, it, vi, expect } from "vitest";
import { readWordPress } from "@/lib/cms/read-wordpress";

describe("WordPress read resilience", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("retries a temporary server failure once", async () => {
    vi.useFakeTimers();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetch);
    const read = readWordPress("https://example.invalid", {});
    await vi.runAllTimersAsync();
    expect((await read).status).toBe(503);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("does not retry a missing page", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetch);
    expect((await readWordPress("https://example.invalid", {})).status).toBe(
      404,
    );
    expect(fetch).toHaveBeenCalledOnce();
  });
});
