import assert from "node:assert/strict";
import test from "node:test";
const { resolveEventAccess } = await import(new URL("../lib/event-access-policy.ts", import.meta.url).href);

test("acesso global (admin/coordenação) sempre pode tudo, com ou sem papel no evento", () => {
  for (const role of [null, "organizer", "checkin", "partner"] as const) {
    const access = resolveEventAccess(true, role);
    assert.equal(access.canManageTeam, true, `canManageTeam falhou para papel=${role}`);
    assert.equal(access.canCheckIn, true, `canCheckIn falhou para papel=${role}`);
    assert.equal(access.canViewReport, true, `canViewReport falhou para papel=${role}`);
  }
});

test("sem acesso global e sem papel no evento: nada liberado", () => {
  const access = resolveEventAccess(false, null);
  assert.deepEqual(access, { role: null, canManageTeam: false, canCheckIn: false, canViewReport: false });
});

test("organizer local: gerencia a equipe, faz check-in e vê relatório — mesmo sem ser admin global", () => {
  const access = resolveEventAccess(false, "organizer");
  assert.equal(access.canManageTeam, true);
  assert.equal(access.canCheckIn, true);
  assert.equal(access.canViewReport, true);
});

test("checkin local: faz check-in e vê relatório, mas NÃO gerencia a equipe do evento", () => {
  const access = resolveEventAccess(false, "checkin");
  assert.equal(access.canManageTeam, false, "um colaborador de check-in não pode adicionar outros colaboradores");
  assert.equal(access.canCheckIn, true);
  assert.equal(access.canViewReport, true);
});

test("partner (sócio) local: só vê relatório — NÃO libera entrada de ninguém", () => {
  const access = resolveEventAccess(false, "partner");
  assert.equal(access.canManageTeam, false);
  assert.equal(access.canCheckIn, false, "um sócio não deveria conseguir confirmar presença de ninguém");
  assert.equal(access.canViewReport, true);
});
