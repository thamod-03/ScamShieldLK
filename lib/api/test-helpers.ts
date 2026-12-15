import { vi } from "vitest";

/** Stubs fetch with one canned JSON response and points the client at a fake API. */
export function mockApi(body: unknown, status = 200) {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.test/");
  const fetchMock = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export function mockApiFailure() {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.test");
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network down"); }));
}
