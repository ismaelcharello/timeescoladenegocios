import assert from "node:assert/strict";
import test from "node:test";
const { hasSeenMemberTutorial, MEMBER_TUTORIAL_STEPS, MEMBER_TUTORIAL_SEEN_VALUE } = await import(
  new URL("../lib/member-tutorial.ts", import.meta.url).href
);
type TutorialStep = { id: string; title: string; description: string; href: string };

test("sem valor salvo, o tutorial ainda não foi visto neste aparelho", () => {
  assert.equal(hasSeenMemberTutorial(null), false);
  assert.equal(hasSeenMemberTutorial(undefined), false);
});

test("só o marcador exato conta como visto; lixo não esconde o tutorial", () => {
  assert.equal(hasSeenMemberTutorial(MEMBER_TUTORIAL_SEEN_VALUE), true);
  assert.equal(hasSeenMemberTutorial("true"), false);
  assert.equal(hasSeenMemberTutorial(""), false);
  assert.equal(hasSeenMemberTutorial("0"), false);
});

test("os 4 passos seguem a ordem perfil -> cursos -> conexões -> eventos, cada um com destino", () => {
  assert.deepEqual(MEMBER_TUTORIAL_STEPS.map((step: TutorialStep) => step.id), ["perfil", "cursos", "conexoes", "eventos"]);
  for (const step of MEMBER_TUTORIAL_STEPS as TutorialStep[]) {
    assert.ok(step.title.length > 0);
    assert.ok(step.description.length > 0);
    assert.match(step.href, /^\/app\//);
  }
});
