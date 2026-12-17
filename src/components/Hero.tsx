import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, SplitText, EASE, reduceMotion, finePointer } from "@/lib/gsap";

const pedidos = [
  "site para minha clínica",
  "loja com Pix e frete",
  "portfólio bilíngue",
  "landing para lançamento",
];

const sugestoes = [
  { label: "Institucional bilíngue", meta: "R$ 5.900" },
  { label: "SEO local: aparecer em “clínica perto de mim”", meta: "incluso" },
  { label: "Botão de WhatsApp com agendamento", meta: "incluso" },
];

const SPECTRUM = ["#ff5e6c", "#ff9f43", "#f5d547", "#4fd1c5", "#4f8dff", "#9b8cff"];

const kbd =
  "inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-[7px] border border-b-2 px-[7px] font-mono text-[12px]";

type P = { x: number; y: number; z: number; ox: number; oy: number; vx: number; vy: number; c: string; s: number };

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const scroll = useRef(0);
  const touched = useRef(false);
  const [w, setW] = useState(0);
  const [typed, setTyped] = useState(pedidos[0]);
  const [sel, setSel] = useState(0);

  // Campo de partículas em 3D falso: a profundidade dá parallax ao cursor, o cursor empurra
  // (mola + amortecimento) e a rolagem atravessa o campo.
  useEffect(() => {
    const c = field.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || reduceMotion()) return;
    let raf = 0;
    let W = 0;
    let H = 0;
    let pts: P[] = [];
    const mouse = { x: -9999, y: -9999, tx: 0, ty: 0, cx: 0, cy: 0 };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      W = c.offsetWidth;
      H = c.offsetHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: W < 700 ? 260 : 640 }, (_, i) => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        c: i % 7 === 0 ? SPECTRUM[i % SPECTRUM.length] : "#ffffff",
        s: Math.random() * 1.4 + 0.4,
      }));
    };
    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.tx = (mouse.x / W - 0.5) * 2;
      mouse.ty = (mouse.y / H - 0.5) * 2;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
      mouse.tx = mouse.ty = 0;
    };
    const draw = (t: number) => {
      mouse.cx += (mouse.tx - mouse.cx) * 0.05;
      mouse.cy += (mouse.ty - mouse.cy) * 0.05;
      const drift = t * 0.00012 + scroll.current * 0.9; // o campo vem na direção da câmera
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        const z = (p.z + drift) % 1;
        const depth = 0.25 + z * 1.6;
        const sx = W / 2 + p.x * W * 0.6 * depth - mouse.cx * 60 * depth;
        const sy = H / 2 + p.y * H * 0.6 * depth - mouse.cy * 40 * depth;
        const dx = sx + p.ox - mouse.x;
        const dy = sy + p.oy - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          const f = (1 - d2 / 16000) * 2.2;
          const d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx = (p.vx - p.ox * 0.04) * 0.86;
        p.vy = (p.vy - p.oy * 0.04) * 0.86;
        p.ox += p.vx;
        p.oy += p.vy;
        const fade = Math.min(z * 4, (1 - z) * 6, 1);
        ctx.globalAlpha = fade * (0.25 + 0.5 * z) * (0.75 + 0.25 * Math.sin(t / 700 + p.s * 9));
        ctx.fillStyle = p.c;
        const r = p.s * depth;
        ctx.fillRect(sx + p.ox, sy + p.oy, r, r);
      }
      raf = requestAnimationFrame(draw);
    };
    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    // Só desenha com o hero na tela.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    });
    io.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Demo do produto: digita o pedido, apaga, digita o próximo.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const wait = (ms: number) => new Promise<void>((r) => (timer = window.setTimeout(r, ms)));
    const rm = reduceMotion();
    (async () => {
      let i = 0;
      while (!cancelled) {
        const s = pedidos[i];
        if (rm) setTyped(s);
        else
          for (let k = 1; k <= s.length && !cancelled; k++) {
            setTyped(s.slice(0, k));
            await wait(38 + Math.random() * 50);
          }
        await wait(rm ? 2600 : 1800);
        if (!rm)
          for (let k = s.length; k >= 0 && !cancelled; k--) {
            setTyped(s.slice(0, k));
            await wait(16);
          }
        i = (i + 1) % pedidos.length;
        setW(i);
        await wait(250);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // A seleção anda sozinha até alguém mexer.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!touched.current) setSel((n) => (n + 1) % sugestoes.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  // Realce que desliza (com mola) entre as sugestões.
  useGSAP(
    () => {
      const row = root.current?.querySelectorAll<HTMLElement>("[data-sug]")[sel];
      if (!row) return;
      gsap.to(".hero-hl", {
        y: row.offsetTop,
        height: row.offsetHeight,
        duration: reduceMotion() ? 0 : 0.6,
        ease: "elastic.out(1, 0.75)",
      });
    },
    { scope: root, dependencies: [sel] },
  );

  useGSAP(
    () => {
      if (reduceMotion()) {
        gsap.from(".hero-in, .hero-box, .hero-title", { opacity: 0, duration: 0.3 });
        return;
      }
      const split = SplitText.create(".hero-title", { type: "lines,chars", mask: "lines" });
      gsap
        .timeline()
        .from(split.chars, { yPercent: 120, rotate: 8, stagger: 0.018, ease: EASE.expo, duration: 1.2 })
        .from(".hero-fan", { opacity: 0, scale: 0.6, duration: 1.8, ease: EASE.out }, 0)
        .from(".hero-in", { opacity: 0, y: 16, stagger: 0.08, duration: 0.8 }, 0.5)
        .from(".hero-box", { opacity: 0, y: 120, duration: 1.4, ease: EASE.expo }, 0.6);

      // Rolagem (reversível): o texto recua e desfoca, a caixa se endireita e avança.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
            onUpdate: (s) => (scroll.current = s.progress),
          },
        })
        .to(".hero-copy", { yPercent: -35, scale: 0.92, opacity: 0, ease: "none" }, 0)
        .fromTo(".hero-box-inner", { rotationX: 22, scale: 0.94 }, { rotationX: 0, scale: 1.06, ease: "none" }, 0)
        .to(".hero-fan", { rotate: 25, scale: 1.4, opacity: 0.2, ease: "none" }, 0);

      // Leque respirando.
      gsap.to(".hero-fan-inner", { rotate: 12, duration: 9, ease: "sine.inOut", repeat: -1, yoyo: true });

      if (!finePointer()) return;
      // Parallax em camadas guiado pelo cursor.
      const layers = gsap.utils.toArray<HTMLElement>("[data-depth]").map((el) => ({
        d: Number(el.dataset.depth),
        x: gsap.quickTo(el, "x", { duration: 1, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration: 1, ease: "power3" }),
      }));
      const move = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        for (const l of layers) {
          l.x(nx * l.d);
          l.y(ny * l.d);
        }
      };
      window.addEventListener("pointermove", move);
      return () => {
        window.removeEventListener("pointermove", move);
      };
    },
    { scope: root },
  );

  const pick = (i: number) => {
    touched.current = true;
    setSel(i);
  };

  return (
    <section
      ref={root}
      id="inicio"
      className="dark relative min-h-screen overflow-hidden bg-ground pt-[120px] text-ink md:pt-[234px]"
    >
      <canvas ref={field} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div
        aria-hidden="true"
        className="hero-fan pointer-events-none absolute -bottom-[120px] left-1/2 h-[520px] w-[1100px] -translate-x-1/2 opacity-45 blur-[70px]"
      >
        <div data-depth="-40" className="h-full w-full">
          <div
            className="hero-fan-inner h-full w-full origin-bottom"
            style={{
              background:
                "conic-gradient(from 240deg at 50% 100%, transparent 0deg, var(--color-spectrum-1) 20deg, var(--color-spectrum-2) 40deg, var(--color-spectrum-3) 60deg, var(--color-spectrum-4) 80deg, var(--color-spectrum-5) 100deg, var(--color-spectrum-6) 120deg, transparent 140deg)",
            }}
          />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 text-center md:px-10">
        <div className="hero-copy">
          <div data-depth="14">
            <h1 className="hero-title font-display text-[48px] leading-[0.95] font-semibold tracking-[-0.03em] md:text-[104px]">
              Seu atalho
              <br />
              para um site que vende.
            </h1>
          </div>
          <p className="hero-in mx-auto mt-7 max-w-[560px] text-[18px] leading-[1.45] text-muted md:text-[20px]">
            Sites sob medida, em português e inglês, desenhados e programados por quem vai cuidar
            deles depois. Rápidos, achados no Google, prontos para o celular.
          </p>
          <div className="hero-in mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="#orcamento"
              className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-6 font-medium text-ground transition-opacity [@media(hover:hover)]:hover:opacity-85"
            >
              Montar meu orçamento
            </a>
            <a
              href="#precos"
              className="inline-flex h-12 items-center justify-center rounded-full border border-line px-6 font-medium text-ink transition-colors [@media(hover:hover)]:hover:border-ink"
            >
              Ver preços
            </a>
          </div>
          <p className="hero-in mt-[18px] font-mono text-[12px] text-muted">
            resposta em até 1 dia útil · sem compromisso
          </p>
        </div>

        <div className="hero-box relative mx-auto mt-16 max-w-[760px] [perspective:1200px] md:mt-24">
          <div data-depth="-22">
            <div className="hero-box-inner origin-bottom">
              <div
                aria-hidden="true"
                className="absolute inset-x-[30px] -top-2.5 h-[60px] opacity-70 blur-[40px]"
                style={{ background: "var(--spectrum)" }}
              />
              <div
                className="relative rounded-t-[18px] border border-b-0 border-transparent text-left"
                style={{
                  background:
                    "linear-gradient(var(--color-surface),var(--color-surface)) padding-box, linear-gradient(180deg,transparent 40%,var(--color-surface)) border-box, var(--spectrum) border-box",
                }}
              >
                <div className="flex items-center gap-3 border-b border-line px-[22px] py-5 text-[17px] md:text-[20px]">
                  <span className="sr-only" aria-live="polite">
                    {pedidos[w]}
                  </span>
                  <span aria-hidden="true" className="min-h-[1lh] text-ink">
                    {typed}
                  </span>
                  <span className="-ml-2 inline-block h-[22px] w-0.5 animate-pulse bg-ink motion-reduce:animate-none" />
                  <span className={`${kbd} ml-auto border-line bg-surface text-muted`}>esc</span>
                </div>
                <div
                  className="p-2.5"
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") pick((sel + 1) % sugestoes.length);
                    if (e.key === "ArrowUp") pick((sel + sugestoes.length - 1) % sugestoes.length);
                  }}
                >
                  <p className="px-3.5 py-2 font-mono text-[11px] text-muted">Sugestões da Prism · ↑ ↓</p>
                  <div className="relative">
                    <div aria-hidden className="hero-hl absolute inset-x-0 top-0 rounded-[10px] bg-ink/[0.07]" />
                    {sugestoes.map((s, i) => {
                      const on = sel === i;
                      return (
                        <button
                          type="button"
                          key={s.label}
                          data-sug
                          aria-pressed={on}
                          onPointerEnter={() => finePointer() && pick(i)}
                          onClick={() => pick(i)}
                          className="relative flex w-full items-center gap-3.5 rounded-[10px] px-3.5 py-3 text-left text-[14px] focus-visible:outline-2 focus-visible:outline-ink md:text-[15px]"
                        >
                          <span
                            className={`size-7 flex-none rounded-lg border transition-colors duration-300 ${on ? "border-ink bg-ink" : "border-line bg-ink/[0.06]"}`}
                          />
                          {s.label}
                          <span className="ml-auto shrink-0 text-[13px] text-muted">{s.meta}</span>
                          <span
                            className={`${kbd} border-ink bg-ink text-ground transition-[opacity,transform] duration-300 ${on ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
                          >
                            ↵
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
