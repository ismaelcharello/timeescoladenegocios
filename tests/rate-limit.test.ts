import assert from "node:assert/strict";
import test from "node:test";
const { checkRateLimit, requestIp, rateLimitKey } = await import(new URL("../lib/rate-limit.ts", import.meta.url).href);

test("permite até o limite e bloqueia a próxima tentativa na mesma janela", () => {
  const key = `teste-${Math.random()}`;
  for (let i = 0; i < 3; i += 1) {
    const result = checkRateLimit(key, 3, 60_000);
    assert.equal(result.allowed, true, `tentativa ${i + 1} deveria passar`);
  }
  const blocked = checkRateLimit(key, 3, 60_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
});

test("chaves diferentes têm contadores independentes", () => {
  const a = `teste-a-${Math.random()}`;
  const b = `teste-b-${Math.random()}`;
  assert.equal(checkRateLimit(a, 1, 60_000).allowed, true);
  assert.equal(checkRateLimit(a, 1, 60_000).allowed, false);
  assert.equal(checkRateLimit(b, 1, 60_000).allowed, true);
});

test("libera de novo depois que a janela expira", () => {
  const key = `teste-janela-${Math.random()}`;
  assert.equal(checkRateLimit(key, 1, 10).allowed, true);
  assert.equal(checkRateLimit(key, 1, 10).allowed, false);
  const start = Date.now();
  while (Date.now() - start < 20) { /* aguarda a janela expirar */ }
  assert.equal(checkRateLimit(key, 1, 10).allowed, true);
});

test("requestIp lê cf-connecting-ip e cai num valor padrão sem o header", () => {
  const withHeader = new Request("https://example.com", { headers: { "cf-connecting-ip": "203.0.113.9" } });
  assert.equal(requestIp(withHeader), "203.0.113.9");
  const withoutHeader = new Request("https://example.com");
  assert.equal(requestIp(withoutHeader), "ip-desconhecido");
});

test("rateLimitKey usa a identidade quando existe, senão o IP", () => {
  const request = new Request("https://example.com", { headers: { "cf-connecting-ip": "198.51.100.4" } });
  assert.equal(rateLimitKey("rota", request, "user-123"), "rota:user-123");
  assert.equal(rateLimitKey("rota", request, null), "rota:198.51.100.4");
});
