import { useRef } from "react";
import { gsap, useGSAP, SplitText, EASE, reduceMotion } from "@/lib/gsap";

const stats = [
  { n: "[3x]", label: "[mais pedidos de orçamento, cliente de arquitetura]" },
  { n: "[98]", label: "[nota média de desempenho no PageSpeed]" },
  { n: "[12]", label: "[sites entregues em português e inglês]" },
];

export default function Testimonials() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const rm = reduceMotion();
      if (!rm) {
        // Números sobem de trás de uma máscara; a citação acende palavra por palavra com a rolagem.
        gsap.from("[data-num]", {
          yPercent: 110,
          stagger: 0.1,
          ease: EASE.expo,
          duration: 1.3,
          scrollTrigger: { trigger: scope.current, start: "top 80%" },
        });
        const split = SplitText.create("blockquote", { type: "words" });
        gsap.from(split.words, {
          opacity: 0.1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: "blockquote", start: "top 85%", end: "bottom 50%", scrub: true },
        });
        return;
      }
      gsap.from("[data-card]", {
        opacity: 0,
        y: rm ? 0 : 32,
        duration: rm ? 0.3 : 0.9,
        ease: EASE.expo,
        stagger: 0.08,
        scrollTrigger: { trigger: scope.current, start: "top 85%", once: true },
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id="prova" className="dark py-24 md:py-[140px]">
      <div className="mx-auto max-w-[1200px] px-4 md:px-10">
        <div className="grid border-y border-line md:grid-cols-3">
          {stats.map((s, i) => (
            <div
              key={s.n}
              data-card
              className={`py-10 md:py-12 ${i < 2 ? "border-b border-line md:border-b-0 md:border-r" : ""} ${i === 0 ? "md:pr-8" : i === 1 ? "md:px-8" : "md:pl-8"}`}
            >
              <p className="overflow-hidden font-display text-[clamp(56px,8vw,96px)] font-semibold leading-none tracking-[-0.05em]">
                <span data-num className="block">
                  {s.n}
                </span>
              </p>
              <p className="mt-3 text-muted">{s.label}</p>
            </div>
          ))}
        </div>
        <figure data-card className="mt-16 md:mt-20">
          <blockquote className="max-w-[1000px] font-display text-[clamp(28px,3.4vw,44px)] leading-[1.15] tracking-[-0.025em]">
            "[Depoimento do cliente: o que mudou no negócio depois do site da Prism, em uma ou duas frases.]"
          </blockquote>
          <figcaption className="mt-6 text-muted">[Nome do cliente] · [Empresa, cidade]</figcaption>
        </figure>
      </div>
    </section>
  );
}
