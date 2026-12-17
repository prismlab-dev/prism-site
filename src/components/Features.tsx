import { useRef } from "react";
import { gsap, useGSAP, SplitText, reduceMotion } from "@/lib/gsap";

const tile = "tile relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[32px] p-[34px]";
const h3 = "font-display text-[34px] font-medium leading-none tracking-[-0.03em] mb-[10px]";
const bars = [30, 45, 40, 62, 75, 100];

export default function Features() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const st = { trigger: root.current, start: "top 85%" };
      if (reduceMotion()) {
        gsap.from(".rv, .tile", { opacity: 0, stagger: 0.08, scrollTrigger: st });
        return;
      }
      const split = SplitText.create(".feat-title", { type: "words" });
      gsap.from(split.words, {
        opacity: 0.12,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: ".feat-title", start: "top 85%", end: "top 45%", scrub: true },
      });
      gsap.from(".rv", { y: 40, opacity: 0, scrollTrigger: st });

      // Cada tile sobe de trás, em perspectiva, amarrado à rolagem (volta ao rolar para cima).
      gsap.utils.toArray<HTMLElement>(".tile").forEach((t, i) => {
        gsap.fromTo(
          t,
          { y: 120, scale: 0.9, opacity: 0, transformOrigin: "50% 100%" },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: t, start: `top ${100 + (i % 3) * 4}%`, end: "top 65%", scrub: 0.8 },
          },
        );
      });
      gsap.fromTo(
        ".meter",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0.02, ease: "none", scrollTrigger: { trigger: ".meter", start: "top 90%", end: "top 40%", scrub: true } },
      );
      gsap.from(".bar", {
        scaleY: 0,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: ".bars", start: "top 90%", end: "top 45%", scrub: true },
      });
      gsap.from(".funnel", {
        scaleX: 0,
        transformOrigin: "0 50%",
        stagger: 0.15,
        ease: "none",
        scrollTrigger: { trigger: ".funnel", start: "top 90%", end: "top 50%", scrub: true },
      });
      // A busca do Google flutua de leve.
      gsap.to(".serp", { y: -10, duration: 3.5, ease: "sine.inOut", repeat: -1, yoyo: true });

    },
    { scope: root },
  );

  return (
    <section id="incluso" ref={root} className="relative overflow-hidden bg-ground py-[clamp(80px,10vw,130px)]">
      <div className="mx-auto max-w-[1240px] px-4 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end md:gap-10">
          <h2 className="feat-title max-w-[760px] font-display text-[clamp(40px,5vw,64px)] font-medium leading-none tracking-[-0.03em]">
            Tudo isso já vem <span className="text-muted">no seu site.</span>
          </h2>
          <p className="rv max-w-[340px] text-muted">Incluso no preço de todo projeto. Nada aqui é cobrado à parte.</p>
        </div>

        <div className="bento mt-[60px] grid grid-cols-1 gap-[18px] md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div className={`${tile} min-h-[520px] bg-ink text-ground md:col-span-2 lg:col-span-1 lg:row-span-2 lg:min-h-[620px]`}>
            <div className="serp absolute inset-x-5 top-5 rounded-[22px] bg-ground px-[26px] py-[22px] text-[15px] text-ink md:inset-x-10 md:top-10">
              <span className="text-muted">Pesquisa Google</span>
              <div className="mb-[18px] mt-[6px] text-[22px]">dentista em Campinas</div>
              <div className="border-t border-line pt-[14px]">
                <b>Clínica Sorriso Pleno</b> · seusite.com.br
                <br />
                <span className="text-muted">Agende sua avaliação hoje pelo WhatsApp</span>
              </div>
            </div>
            <h3 className={h3}>Aparecer no Google</h3>
            <p className="max-w-[440px] opacity-70">
              SEO técnico, textos escritos por quem entende de busca e Google Meu Negócio configurado. Seu cliente
              procura, encontra você.
            </p>
          </div>

          <div className={`${tile} bg-surface`}>
            <svg className="absolute left-[30px] top-[28px]" width="150" height="88" viewBox="0 0 150 88" fill="none" aria-hidden="true">
              <path d="M12 80a63 63 0 0 1 126 0" className="stroke-line" strokeWidth="10" strokeLinecap="round" />
              <path
                className="meter stroke-ink"
                d="M12 80a63 63 0 0 1 126 0"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={0.1}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <text x="75" y="78" textAnchor="middle" className="fill-ink font-display text-[34px]">
                98
              </text>
            </svg>
            <h3 className={h3}>Abre em 0,8s</h3>
            <p className="text-sm text-muted">Nota PageSpeed acima de 90 em todo projeto.</p>
          </div>

          <div className={`${tile} bg-surface`}>
            <div
              className="absolute left-9 top-6 h-[128px] w-[74px] -rotate-6 rounded-2xl border-4 border-ink bg-ground px-2 py-[10px]"
              aria-hidden="true"
            >
              <div className="h-[26px] rounded-md bg-line" />
              <div className="mt-2 h-[5px] w-4/5 rounded bg-line" />
              <div className="mt-[5px] h-[5px] w-[55%] rounded bg-line" />
              <div className="mt-6 h-4 rounded-full bg-ink" />
            </div>
            <h3 className={h3}>No polegar</h3>
            <p className="max-w-[170px] text-sm text-muted">Desenhado primeiro para o celular, testado em aparelhos reais.</p>
          </div>

          <div className={`${tile} bg-ink text-ground`}>
            <span className="absolute left-[34px] top-[30px] flex items-center gap-2 rounded-full bg-ground px-5 py-3 text-sm font-semibold text-ink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z" />
              </svg>
              Chamar no WhatsApp
            </span>
            <h3 className={h3}>Um toque</h3>
            <p className="text-sm opacity-70">WhatsApp, ligação e rota sempre à mão.</p>
          </div>

          <div className={`${tile} bg-surface`}>
            <div className="absolute inset-x-[34px] top-[30px]">
              <div className="flex justify-between text-xs text-muted">
                <span>Visitas · 30 dias</span>
                <b className="text-ink">+42%</b>
              </div>
              <div className="bars mt-[10px] flex h-[70px] items-end gap-[6px]" aria-hidden="true">
                {bars.map((h, i) => (
                  <i
                    key={h}
                    className={`bar flex-1 origin-bottom rounded ${i === bars.length - 1 ? "bg-ink" : "bg-line"}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
            <h3 className={h3}>Medido</h3>
            <p className="text-sm text-muted">Relatório mensal de visitas e contatos, sem jargão.</p>
          </div>

          <div
            className={`${tile} min-h-[260px] gap-8 bg-surface md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-[50px]`}
          >
            <div>
              <h3 className={`${h3} !text-[clamp(34px,4vw,44px)]`}>De visita a cliente</h3>
              <p className="max-w-[440px] text-muted">
                Quem entende de marketing revisa cada tela antes de ir ao ar: título, ordem e botão certos para quem chega
                virar quem chama.
              </p>
            </div>
            <div className="grid gap-[10px] rounded-[22px] bg-ink px-7 py-[26px] text-sm text-ground">
              <div className="flex justify-between">
                <span>Chegou ao site</span>
                <b>1.000</b>
              </div>
              <div className="funnel h-[10px] rounded-[9px] bg-ground opacity-35" />
              <div className="flex justify-between">
                <span>Leu a oferta</span>
                <b>620</b>
              </div>
              <div className="funnel h-[10px] w-[62%] rounded-[9px] bg-ground opacity-60" />
              <div className="flex justify-between">
                <span>Chamou no WhatsApp</span>
                <b>94</b>
              </div>
              <div className="funnel h-[10px] w-[24%] rounded-[9px] bg-ground" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
