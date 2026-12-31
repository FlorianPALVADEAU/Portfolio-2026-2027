import { afterEach, describe, expect, it, vi } from "vitest";
import { forwardChat } from ".";

const API = "http://api.test";
const ID = "0123456789abcdef0123456789abcdef";

const request = (method: string, path: string, init: RequestInit = {}) =>
  new Request(`http://site.test/api/chat/${path}`, { method, ...init });

function stubApi(reply: () => Promise<Response>) {
  const api = vi.fn<typeof fetch>(reply);
  vi.stubGlobal("fetch", api);
  return api;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("forwardChat", () => {
  it("relays an allowed call with its query and its status", async () => {
    const api = stubApi(async () => Response.json(["Who are you?"], { status: 200 }));

    const reply = await forwardChat(request("GET", "suggestions?lang=en"), ["suggestions"], API);

    expect(api.mock.calls[0]?.[0]).toBe(`${API}/suggestions?lang=en`);
    expect(await reply.json()).toEqual(["Who are you?"]);
  });

  it("shows the key to the API", async () => {
    vi.stubEnv("CHAT_API_KEY", "secret");
    const api = stubApi(async () => Response.json([]));

    await forwardChat(request("GET", "suggestions"), ["suggestions"], API);

    expect(api.mock.calls[0]?.[1]?.headers).toEqual({ Authorization: "Bearer secret" });
  });

  it("tells the API which visitor is asking, over what the visitor claims", async () => {
    vi.stubEnv("CHAT_API_KEY", "secret");
    const api = stubApi(async () => Response.json({}));
    const headers = { "x-forwarded-for": "5.6.7.8", "x-visitor": "9.9.9.9" };

    await forwardChat(
      request("POST", "conversations", { body: "{}", headers }),
      ["conversations"],
      API,
    );

    expect(api.mock.calls[0]?.[1]?.headers).toMatchObject({ "X-Visitor": "5.6.7.8" });
  });

  it.each([
    ["GET", ["docs"]],
    ["GET", ["conversations"]],
    ["DELETE", ["conversations", ".."]],
    ["POST", ["conversations", "not-an-id", "messages"]],
  ])("refuses %s %s without calling the API", async (method, path) => {
    const api = stubApi(async () => new Response());

    const reply = await forwardChat(request(method, path.join("/")), path, API);

    expect(reply.status).toBe(404);
    expect(api).not.toHaveBeenCalled();
  });

  it("answers 404 when no API is configured", async () => {
    expect((await forwardChat(request("GET", "suggestions"), ["suggestions"], "")).status).toBe(
      404,
    );
  });

  it("refuses an oversized message", async () => {
    stubApi(async () => new Response());
    const path = ["conversations", ID, "messages"];

    const reply = await forwardChat(
      request("POST", path.join("/"), { body: "x".repeat(5_000) }),
      path,
      API,
    );

    expect(reply.status).toBe(413);
  });

  it.each([
    ["messages", "1.2.3.4", ["conversations", ID, "messages"]],
    ["new conversations", "1.2.3.5", ["conversations"]],
  ])("limits the %s of one address", async (_label, address, path) => {
    stubApi(async () => new Response("{}"));
    const send = () =>
      forwardChat(
        request("POST", path.join("/"), { body: "{}", headers: { "x-forwarded-for": address } }),
        path,
        API,
      );

    for (let i = 0; i < 100; i++) expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(429);
  });

  it("hides why the API could not be reached", async () => {
    stubApi(() => Promise.reject(new Error("ECONNREFUSED 10.0.0.1")));

    const reply = await forwardChat(request("GET", "suggestions"), ["suggestions"], API);

    expect(reply.status).toBe(502);
    expect(await reply.json()).toEqual({ detail: "unreachable" });
  });
});
