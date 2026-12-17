import { useLayoutEffect, useRef, useState } from "react";
import { gsap, useGSAP, Flip, EASE, reduceMotion } from "@/lib/gsap";
import PlanCard from "./PlanCard";

const PLANS = [
  { name: "Landing", price: "R$ 2.900", desc: "Uma página para vender uma coisa muito bem.", items: ["Página única sob medida", "SEO e Core Web Vitals", "WhatsApp em destaque", "Pronta em 2 semanas"] },
  { name: "Institucional", price: "R$ 5.900", desc: "A casa da sua marca na internet.", items: ["Até 6 páginas", "SEO local completo", "Blog ou portfólio", "Painel de resultados"], featured: true },
  { name: "Loja ou sob medida", price: "a partir de R$ 11.900", desc: "Vendas online, sistemas e integrações.", items: ["Pagamentos e frete", "Área do cliente", "Integrações", "Treinamento"] },
];

const TYPES = [
  { value: 2900, name: "Landing", sub: "R$ 2.900" },
  { value: 5900, name: "Institucional", sub: "R$ 5.900" },
  { value: 11900, name: "Loja / sob medida", sub: "a partir de R$ 11.900" },
];

type Extra = { id: string; name: string; sub: string; pct?: number; fixed?: number };
const EXTRAS: Extra[] = [
  { id: "en", name: "Inglês", sub: "+30%", pct: 30 },
  { id: "host", name: "Hospedagem", sub: "12× R$ 149/mês", fixed: 12 * 149 },
  { id: "hours", name: "Alterações", sub: "10h · R$ 1.200", fixed: 1200 },
];

/** base × (1 + pct/100) + fixos. Ex.: 5900 + inglês + hospedagem = 7.670 + 1.788 = 9.458. */
function total(base: number, extras: Extra[]): number {
  const pct = extras.reduce((s, e) => s + (e.pct ?? 0), 0);
  const fixed = extras.reduce((s, e) => s + (e.fixed ?? 0), 0);
  return Math.round(base * (1 + pct / 100) + fixed);
}

const brl = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

const opt =
  "relative block cursor-pointer rounded-[var(--radius-lg)] border p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink";
const optOn = "border-ink bg-ink text-ground";
const optOff = "border-line bg-surface hover:border-ink";
const label = "text-xs uppercase tracking-[0.08em] text-muted";

export default function Pricing() {
  const scope = useRef<HTMLElement>(null);
  const totalEl = useRef<HTMLParagraphElement>(null);
  const [base, setBase] = useState(5900);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(["en", "host"]));

  const value = total(base, EXTRAS.filter((e) => picked.has(e.id)));
  const shown = useRef({ v: value });

  useGSAP(
    () => {
      const reduce = reduceMotion();
      if (reduce) {
        gsap.from("[data-plan]", { opacity: 0, stagger: 0.08, scrollTrigger: { trigger: "[data-plans]", start: "top 85%" } });
        return;
      }
      // Mergulho leve: o conjunto vem um pouco maior e inclinado e assenta com a rolagem (reversível).
      // Fica no contêiner.
      gsap.fromTo(
        "[data-plans]",
        { scale: 1.12, rotationX: -6, y: 40, opacity: 0.3, transformPerspective: 1200 },
        {
          scale: 1,
          rotationX: 0,
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: "[data-plans]", start: "top 95%", end: "top 40%", scrub: 1 },
        },
      );
    },
    { scope },
  );

  useGSAP(
    () => {
      gsap.to(shown.current, {
        v: value,
        duration: reduceMotion() ? 0 : 0.6,
        ease: EASE.expo,
        onUpdate: () => {
          if (totalEl.current) totalEl.current.textContent = brl(Math.round(shown.current.v));
        },
      });
    },
    { dependencies: [value], scope },
  );

  const chips = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const boxH = useRef(0);
  const tops = useRef(new Map<HTMLElement, number>());
  // Pills: posição e largura animadas fora do fluxo (absolute), então nada reflui no meio;
  // a caixa anima a própria altura quando muda o número de linhas. A nova entra com pop,
  // a removida encolhe enquanto as outras deslizam.
  useLayoutEffect(() => {
    const st = flipState.current;
    flipState.current = null;
    const box = chips.current;
    if (!st || !box) return;
    // Pill que troca de linha não atravessa as outras na diagonal: some e reaparece no lugar novo.
    const all = [...box.children] as HTMLElement[];
    const hop = all.filter((el) => {
      const before = tops.current.get(el);
      return before !== undefined && el.offsetParent && Math.abs(el.getBoundingClientRect().top - before) > 4;
    });
    const b = box.getBoundingClientRect();
    const hopAt = hop.map((el) => {
      const r = el.getBoundingClientRect(); // medido antes do Flip mexer no layout
      return { left: r.left - b.left, top: r.top - b.top, width: r.width };
    });
    gsap.fromTo(box, { height: boxH.current }, { height: box.offsetHeight, duration: 0.5, delay: 0.06, ease: "power3.out", clearProps: "height" });
    Flip.from(st, {
      targets: all.filter((el) => !hop.includes(el)),
      absolute: true,
      duration: 0.5,
      ease: "power3.out", // sem overshoot: com back.out a pill que troca de linha passava da linha de cima
      delay: 0.06,
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)", overwrite: true }),
      // A removida continua no DOM (só fica oculta), então o Flip a segura no lugar enquanto ela encolhe
      // e as outras já deslizam juntas.
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.14, ease: "power2.in", overwrite: true }),
    });
    if (hop.length) {
      // As outras viram absolute durante o Flip e a linha se esvazia; fixa a pill no lugar final
      // para ela não refluir para o início da linha.
      hop.forEach((el, i) => gsap.set(el, { position: "absolute", margin: 0, ...hopAt[i] }));
      gsap.fromTo(hop, { opacity: 0, scale: 0.6 }, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        delay: 0.12,
        ease: "back.out(2)",
        overwrite: true,
        onComplete: () => gsap.set(hop, { clearProps: "position,left,top,width,margin" }),
      });
    }
  });
  const snap = () => {
    if (!chips.current || reduceMotion()) return;
    const els = chips.current.children;
    flipState.current = Flip.getState(els); // posição visível agora, mesmo no meio de outra animação
    boxH.current = chips.current.getBoundingClientRect().height;
    tops.current = new Map(
      ([...els] as HTMLElement[]).filter((el) => el.offsetParent).map((el) => [el, el.getBoundingClientRect().top]),
    );
    Flip.killFlipsOf(els, true);
    gsap.set(els, { clearProps: "position,left,top,width,margin" });
    gsap.killTweensOf(chips.current);
    gsap.set(chips.current, { clearProps: "height" });
  };

  const flip = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const toggle = (id: string) => {
    snap();
    flip(id);
  };

  return (
    <section ref={scope} id="precos" className="bg-ground py-24 text-ink md:py-[140px]">
      <div className="mx-auto max-w-[1200px] px-4 md:px-10">
        <h2 className="text-center font-display text-[40px] leading-none font-semibold tracking-[-0.03em] md:text-[60px]">
          Três tamanhos. Um padrão.
        </h2>
        <p className="mx-auto mt-4 max-w-[520px] text-center text-muted">
          Preço fechado por projeto. Versão em inglês: +30% sobre o valor do site.
        </p>

        <div data-plans className="mt-16 grid items-center gap-5 md:grid-cols-[1fr_1.15fr_1fr]">
          {PLANS.map((p) => (
            <PlanCard key={p.name} term="único" {...p} />
          ))}
        </div>

        <div className="mt-10 grid rounded-[var(--radius-lg)] border border-line bg-surface md:grid-cols-3">
          <div className="border-b border-line px-[26px] py-[22px] md:border-r md:border-b-0">
            <p className={label}>Hospedagem e cuidado</p>
            <p className="mt-1.5 font-semibold">R$ 149/mês</p>
          </div>
          <div className="border-b border-line px-[26px] py-[22px] md:border-r md:border-b-0">
            <p className={label}>Alterações</p>
            <p className="mt-1.5 font-semibold">
              R$ 140/h <span className="font-normal text-muted">· 10h por R$ 1.200</span>
            </p>
          </div>
          <div className="px-[26px] py-[22px]">
            <p className={label}>Inglês</p>
            <p className="mt-1.5 font-semibold">+30%</p>
          </div>
        </div>

        <div id="orcamento" className="mt-24 grid items-start gap-10 md:mt-[140px] md:grid-cols-[7fr_5fr] md:gap-[60px]">
          <div>
            <h2 className="font-display text-[40px] leading-none font-semibold tracking-[-0.03em] md:text-[60px]">
              Escolha o que você precisa.
            </h2>
            <p className="mt-4 text-[21px] text-muted">O que estiver marcado entra na conta.</p>

            <form className="mt-12" onSubmit={(e) => e.preventDefault()}>
              <fieldset>
                <legend className={`${label} mb-3.5`}>Tipo de site</legend>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {TYPES.map((t) => {
                    const on = base === t.value;
                    return (
                      <label key={t.value} className={`${opt} ${on ? optOn : optOff}`}>
                        <input type="radio" name="tipo" value={t.value} checked={on} onChange={() => {
                          snap();
                          setBase(t.value);
                        }} className="sr-only" />
                        <span
                          aria-hidden
                          className={`absolute top-[18px] right-[18px] size-5 rounded-full border-[1.5px] bg-ground ${on ? "border-ground shadow-[inset_0_0_0_4px_var(--color-ink)]" : "border-line"}`}
                        />
                        <b className="mt-[34px] block font-display text-xl font-semibold tracking-[-0.03em]">{t.name}</b>
                        <span className={`text-sm ${on ? "text-ground/65" : "text-muted"}`}>{t.sub}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="mt-[30px]">
                <legend className={`${label} mb-3.5`}>Extras</legend>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {EXTRAS.map((x) => {
                    const on = picked.has(x.id);
                    return (
                      <label key={x.id} className={`${opt} ${on ? optOn : optOff}`}>
                        <input type="checkbox" checked={on} onChange={() => toggle(x.id)} className="sr-only" />
                        <span
                          aria-hidden
                          className={`absolute top-[18px] right-[18px] grid size-5 place-items-center rounded-md border-[1.5px] bg-ground text-ink ${on ? "border-ground" : "border-line"}`}
                        >
                          {on && (
                            <svg viewBox="0 0 20 20" className="size-4">
                              <path d="M5 10.5l3.2 3L15 7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                            </svg>
                          )}
                        </span>
                        <b className="mt-6 block">{x.name}</b>
                        <span className={`text-sm ${on ? "text-ground/65" : "text-muted"}`}>{x.sub}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </form>
          </div>

          <div className="dark rounded-3xl p-9 md:sticky md:top-28 md:mt-[150px]">
            <p className={label}>Seu projeto</p>
            <p
              ref={totalEl}
              aria-live="polite"
              className="mt-2.5 font-display text-[56px] leading-none font-semibold tracking-[-0.04em] tabular-nums md:text-[72px]"
            >
              {brl(value)}
            </p>
            <p className="mt-3 text-muted">
              {picked.has("host") ? "inclui 12 meses de hospedagem (R$ 149/mês)" : "sem hospedagem"}
            </p>
            <div ref={chips} className="relative mt-5 flex min-h-[34px] flex-wrap content-start items-start gap-2">
              <span
                data-flip-id="base"
                className="overflow-hidden whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[13px] font-medium text-ground"
              >
                {TYPES.find((t) => t.value === base)?.name}
              </span>
              {EXTRAS.map((e) => (
                <span
                  key={e.id}
                  data-flip-id={e.id}
                  className={`rounded-full border border-line px-3 py-1.5 text-[13px] text-muted ${picked.has(e.id) ? "" : "hidden"}`}
                >
                  + {e.name}
                </span>
              ))}
            </div>
            <div className="my-7 h-px bg-line" />
            <p className="text-sm leading-normal text-muted">
              Estimativa. O valor final vem na proposta, depois da conversa de diagnóstico.
            </p>
            <a
              href="#contato"
              className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 text-[15px] font-medium whitespace-nowrap text-ground transition-[filter] hover:brightness-[1.15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Enviar este orçamento
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
