import assert from "node:assert/strict";
import test from "node:test";
const { friendlyErrorMessage } = await import(new URL("../lib/friendly-error.ts", import.meta.url).href);

test("falha de rede do Chrome (TypeError 'Failed to fetch') vira mensagem de sem conexão, não o texto cru", () => {
  const msg = friendlyErrorMessage(new TypeError("Failed to fetch"), "Não foi possível salvar.");
  assert.match(msg, /sem conexão/i);
  assert.doesNotMatch(msg, /failed to fetch/i);
});

test("falha de rede do Firefox e do Safari também viram a mesma mensagem", () => {
  assert.match(friendlyErrorMessage(new TypeError("NetworkError when attempting to fetch resource."), "x"), /sem conexão/i);
  assert.match(friendlyErrorMessage(new TypeError("Load failed"), "x"), /sem conexão/i);
});

test("navigator.onLine false força a mensagem de sem conexão mesmo com outro tipo de erro", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { value: { onLine: false }, configurable: true });
  try {
    assert.match(friendlyErrorMessage(new Error("qualquer coisa"), "x"), /sem conexão/i);
  } finally {
    if (original) Object.defineProperty(globalThis, "navigator", original);
  }
});

test("erro de API com mensagem em português (resposta recebida, mas com status de erro) é preservado", () => {
  assert.equal(friendlyErrorMessage(new Error("Você já atingiu o limite de convidados."), "fallback"), "Você já atingiu o limite de convidados.");
});

test("erro sem mensagem usável ou que não é Error cai no fallback", () => {
  assert.equal(friendlyErrorMessage(new Error(""), "Não foi possível salvar."), "Não foi possível salvar.");
  assert.equal(friendlyErrorMessage("string qualquer", "Não foi possível salvar."), "Não foi possível salvar.");
  assert.equal(friendlyErrorMessage(undefined, "Não foi possível salvar."), "Não foi possível salvar.");
});

test("TypeError que não é sobre rede (ex.: bug de código) não é mascarado como sem conexão", () => {
  const msg = friendlyErrorMessage(new TypeError("Cannot read properties of undefined (reading 'foo')"), "fallback");
  assert.doesNotMatch(msg, /sem conexão/i);
  assert.match(msg, /Cannot read properties/);
});
