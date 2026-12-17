import { useRef } from "react";
import { gsap, useGSAP, EASE, reduceMotion } from "@/lib/gsap";

const steps = [
  ["Conversa", "Entendemos o negócio, o público e o que o site precisa fazer."],
  ["Estratégia", "Palavras-chave, mensagens e o caminho até o contato, definidos juntos."],
  ["Design", "Você vê e aprova as telas antes de uma linha de código."],
  ["Construção", "Daniel e Luiz desenvolvem, testam no celular e medem a velocidade."],
  ["No ar e medindo", "Publicamos, ligamos o Google e acompanhamos os números."],
] as const;

export default function Steps() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const st = { trigger: root.current, start: "top 85%" };
      if (reduceMotion()) {
        gsap.from(".rv, .step", { opacity: 0, stagger: 0.08, scrollTrigger: st });
        return;
      }
      gsap.from(".rv", { y: 40, opacity: 0, stagger: 0.1, scrollTrigger: st });
      gsap
        .timeline({ scrollTrigger: { trigger: ".steps", start: "top 85%" } })
        .from(".step", { y: 80, opacity: 0, stagger: 0.1, ease: EASE.expo, duration: 1.2 })
        .from(".n", { opacity: 0.15, stagger: 0.1, duration: 0.6 }, 0.3);
    },
    { scope: root },
  );

  return (
    <section id="processo" ref={root} className="dark relative overflow-hidden py-[clamp(80px,10vw,130px)]">
      <div className="mx-auto max-w-[1240px] px-4 md:px-10">
        <h2 className="rv max-w-[760px] font-display text-[clamp(40px,5vw,64px)] font-medium leading-none tracking-[-0.03em]">
          Do primeiro café ao site no ar, em cinco passos
        </h2>
        <p className="rv mt-5 max-w-[560px] text-muted">
          Cada etapa tem prazo, entrega e uma conversa. Você sempre sabe onde o projeto está.
        </p>
        <ol className="steps mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {steps.map(([title, text], i) => {
            const inv = i === 2;
            return (
              <li
                key={title}
                className={`step flex min-h-[260px] flex-col justify-between rounded-[26px] p-[26px] lg:h-[380px] ${
                  i % 2 ? "lg:mt-10" : ""
                } ${inv ? "bg-ink text-ground" : "bg-surface"}`}
              >
                <span className={`n font-display text-[64px] leading-none ${inv ? "text-ground" : "text-muted"}`}>
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-medium leading-none tracking-[-0.03em]">{title}</h3>
                  <p className={`mt-2 text-sm ${inv ? "opacity-70" : "text-muted"}`}>{text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
