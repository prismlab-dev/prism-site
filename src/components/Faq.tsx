import { useRef, useState } from "react";
import { gsap, useGSAP, reduceMotion } from "@/lib/gsap";

const items = [
  {
    q: "Quanto tempo leva?",
    a: "Landing em até 2 semanas, institucional em 3 a 5, loja ou projeto sob medida conforme o escopo combinado na proposta.",
  },
  { q: "O site fica meu?", a: "[Resposta: propriedade do site, domínio e código.]" },
  { q: "Preciso pagar a hospedagem com vocês?", a: "[Resposta: hospedagem própria ou plano de cuidado.]" },
  { q: "Consigo editar textos e fotos sozinho?", a: "[Resposta: como o cliente edita o conteúdo.]" },
  { q: "Atendem fora de São Paulo e fora do Brasil?", a: "[Resposta: atendimento remoto, em português e inglês.]" },
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  const scope = useRef<HTMLElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const rm = reduceMotion();
      const dur = first.current ? 0 : rm ? 0.15 : 0.3;
      first.current = false;
      gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel, i) => {
        const isOpen = i === open;
        gsap.to(panel, { height: isOpen ? "auto" : 0, duration: dur, ease: "power2.out", overwrite: true });
      });
      if (!rm)
        gsap.utils.toArray<HTMLElement>("[data-plus]").forEach((plus, i) => {
          gsap.to(plus, { rotate: i === open ? 45 : 0, duration: dur, ease: "power2.out", overwrite: true });
        });
    },
    { scope, dependencies: [open] },
  );

  return (
    <section ref={scope} id="faq" className="py-24 md:py-[140px]">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 md:grid-cols-[5fr_7fr] md:gap-20 md:px-10">
        <h2 className="font-display text-[clamp(40px,5vw,64px)] font-semibold leading-none tracking-[-0.03em]">
          Perguntas
          <br />
          <span className="text-muted">frequentes.</span>
        </h2>
        <div className="border-t border-line">
          {items.map((it, i) => (
            <div key={it.q} className="border-b border-line">
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={open === i}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-6 py-[26px] text-left text-[20px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  {it.q}
                  <span
                    data-plus
                    aria-hidden="true"
                    className="inline-flex h-[26px] min-w-[26px] flex-none items-center justify-center rounded-[7px] border border-b-2 border-line bg-surface font-mono text-[12px] text-muted"
                  >
                    +
                  </span>
                </button>
              </h3>
              <div
                data-panel
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                inert={open !== i}
                className="h-0 overflow-hidden"
                style={i === 0 ? { height: "auto" } : undefined}
              >
                <p className="pb-[26px] leading-[1.6] text-muted">{it.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
