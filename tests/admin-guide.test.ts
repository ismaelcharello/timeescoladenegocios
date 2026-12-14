import assert from "node:assert/strict";
import test from "node:test";
const { hasSeenAdminGuide, adminGuideStorageKey, ADMIN_GUIDE_SEEN_VALUE, ADMIN_GUIDE_COURSES, ADMIN_GUIDE_EVENTS } = await import(
  new URL("../lib/admin-guide.ts", import.meta.url).href
);

test("sem valor salvo, o guia ainda não foi visto neste aparelho", () => {
  assert.equal(hasSeenAdminGuide(null), false);
  assert.equal(hasSeenAdminGuide(undefined), false);
});

test("só o marcador exato conta como visto; lixo não esconde o guia", () => {
  assert.equal(hasSeenAdminGuide(ADMIN_GUIDE_SEEN_VALUE), true);
  assert.equal(hasSeenAdminGuide("true"), false);
  assert.equal(hasSeenAdminGuide(""), false);
});

test("cada guia tem sua própria chave de armazenamento", () => {
  assert.equal(adminGuideStorageKey("cursos"), "time-admin-guide-cursos-seen");
  assert.equal(adminGuideStorageKey("eventos"), "time-admin-guide-eventos-seen");
  assert.notEqual(adminGuideStorageKey("cursos"), adminGuideStorageKey("eventos"));
});

test("os guias de cursos e eventos têm título e pelo menos um passo", () => {
  for (const guide of [ADMIN_GUIDE_COURSES, ADMIN_GUIDE_EVENTS] as Array<{ id: string; title: string; steps: string[] }>) {
    assert.ok(guide.title.length > 0);
    assert.ok(guide.steps.length > 0);
    for (const step of guide.steps) assert.ok(step.length > 0);
  }
});
