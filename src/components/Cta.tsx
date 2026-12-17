import { useRef } from "react";
import { gsap, useGSAP, SplitText, EASE, reduceMotion } from "@/lib/gsap";

const btn =
  "inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition-[filter] duration-200 hover:brightness-115";

export default function Cta() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduceMotion()) return;
      const split = SplitText.create("[data-cta-title]", { type: "chars", mask: "chars" });
      gsap.from(split.chars, {
        yPercent: 110,
        stagger: 0.025,
        duration: 1,
        ease: EASE.expo,
        scrollTrigger: { trigger: scope.current, start: "top 70%" },
      });
      // Mergulho: o título vem de muito perto da câmera e assenta; o brilho se abre atrás. Reversível.
      gsap
        .timeline({ scrollTrigger: { trigger: scope.current, start: "top 90%", end: "top 30%", scrub: 1 } })
        .fromTo(
          "[data-cta-dive]",
          { scale: 1.25, rotationX: -8, opacity: 0.2, transformPerspective: 1200 },
          { scale: 1, rotationX: 0, opacity: 1, ease: "power2.out" },
          0,
        )
        .fromTo("[data-cta-glow]", { scaleX: 0.6, scaleY: 1.4 }, { scaleX: 1.05, scaleY: 1, ease: "power2.out" }, 0)
        .from("[data-cta-rest]", { y: 30, opacity: 0, ease: "power2.out" }, 0.4);
      gsap.fromTo(
        "[data-cta-glow]",
        { opacity: 0.45 },
        { opacity: 0.75, duration: 4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.6 },
      );
    },
    { scope },
  );

  return (
    <section ref={scope} id="contato" className="dark overflow-hidden px-4 pt-28 pb-28 text-center sm:px-10 sm:pt-40 sm:pb-36">
      <div className="mx-auto max-w-[1200px]">
        <div data-cta-dive className="relative">
          <div
            data-cta-glow
            aria-hidden
            className="pointer-events-none absolute inset-x-[10%] top-[27.5%] h-[45%] opacity-60 blur-[70px]"
            style={{ background: "var(--spectrum)" }}
          />
          <h2
            data-cta-title
            className="relative font-display text-[56px] font-semibold leading-[0.95] tracking-[-0.03em] sm:text-[80px] lg:text-[104px]"
          >
            Seu próximo cliente
            <br />
            já está procurando.
          </h2>
        </div>
        <div data-cta-rest>
          <p className="mx-auto mt-8 max-w-[480px] text-lg text-muted sm:text-[21px]">
            Conte sobre o seu negócio. Respondemos em até 1 dia útil com os próximos passos.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a className={`${btn} bg-ink text-ground`} href="https://wa.me/553172311208" target="_blank" rel="noopener noreferrer">
              Falar no WhatsApp
            </a>
            <a className={`${btn} border border-line text-ink`} href="mailto:contato@madebyprism.app">
              Mandar e-mail
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
