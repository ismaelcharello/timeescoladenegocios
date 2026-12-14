"use client";

import { useEffect, useState } from "react";
import { MEMBER_TUTORIAL_SEEN_VALUE, MEMBER_TUTORIAL_STEPS, MEMBER_TUTORIAL_STORAGE_KEY, hasSeenMemberTutorial } from "@/lib/member-tutorial";
import { Icon } from "./icons";

/** Tutorial de primeiro acesso: 4 passos, dispensável, lembrado por aparelho (Fase C.1). */
export default function MemberTutorial() {
  const [visible, setVisible] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const avaliar = () => {
      try {
        if (!hasSeenMemberTutorial(window.localStorage.getItem(MEMBER_TUTORIAL_STORAGE_KEY))) setVisible(true);
      } catch {
        // Sem armazenamento o tutorial aparece de novo a cada visita; é aceitável.
      }
    };
    avaliar();
  }, []);

  function marcarComoVisto() {
    try {
      window.localStorage.setItem(MEMBER_TUTORIAL_STORAGE_KEY, MEMBER_TUTORIAL_SEEN_VALUE);
    } catch {
      // Sem armazenamento, só não aparece de novo até recarregar o local storage falhar; aceitável.
    }
    setVisible(false);
  }

  if (!visible) return null;

  const step = MEMBER_TUTORIAL_STEPS[stepIndex];
  const isLast = stepIndex === MEMBER_TUTORIAL_STEPS.length - 1;

  return (
    <div className="member-tutorial" role="dialog" aria-modal="true" aria-label="Boas-vindas à TIME">
      <button className="member-tutorial-backdrop" aria-label="Pular tutorial" onClick={marcarComoVisto} />
      <section>
        <button className="member-tutorial-close" aria-label="Pular tutorial" onClick={marcarComoVisto}>
          <Icon name="close" size={18} />
        </button>
        <span className="member-tutorial-icon" aria-hidden="true">
          <Icon name={step.id === "perfil" ? "profile" : step.id === "cursos" ? "courses" : step.id === "conexoes" ? "connections" : "events"} size={24} />
        </span>
        <p className="member-tutorial-progress">
          Passo {stepIndex + 1} de {MEMBER_TUTORIAL_STEPS.length}
        </p>
        <h2>{step.title}</h2>
        <p className="member-tutorial-description">{step.description}</p>
        <div className="member-tutorial-dots" aria-hidden="true">
          {MEMBER_TUTORIAL_STEPS.map((dot, index) => (
            <span key={dot.id} className={index === stepIndex ? "is-active" : ""} />
          ))}
        </div>
        <div className="member-tutorial-actions">
          <button type="button" className="member-tutorial-skip" onClick={marcarComoVisto}>
            Pular
          </button>
          <button
            type="button"
            className="member-tutorial-next"
            onClick={() => (isLast ? marcarComoVisto() : setStepIndex((index) => index + 1))}
          >
            {isLast ? "Começar agora" : "Avançar"}
          </button>
        </div>
      </section>
    </div>
  );
}
