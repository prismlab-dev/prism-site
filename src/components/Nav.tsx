const links = [
  { label: "Incluso", href: "#incluso" },
  { label: "Processo", href: "#processo" },
  { label: "Preços", href: "#precos" },
  { label: "Orçamento", href: "#orcamento" },
  { label: "FAQ", href: "#faq" },
];

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, reduceMotion } from "@/lib/gsap";

/** Marca "Ousado 3": metade em tinta, metade no espectro. */
function Mark() {
  return (
    <svg width="34" height="28" viewBox="0 0 240 200" aria-hidden="true">
      <defs>
        <linearGradient id="prism-mark" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="240" y2="0">
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((o, i) => (
            <stop key={o} offset={o} style={{ stopColor: `var(--color-spectrum-${i + 1})` }} />
          ))}
        </linearGradient>
      </defs>
      <polygon points="0,200 120,0 120,136 82,200" className="fill-ink" />
      <polygon points="120,0 240,200 158,200 120,136" fill="url(#prism-mark)" />
    </svg>
  );
}

export default function Nav() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Blur aparece ao sair do topo; o tema segue a seção que está atrás; some ao descer e volta ao subir.
      const header = root.current!;
      const darks = document.querySelectorAll<HTMLElement>("section.dark, footer.dark");
      const retheme = () => {
        const y = header.offsetHeight / 2;
        const onDark = [...darks].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= y && r.bottom > y;
        });
        header.classList.toggle("dark", onDark);
      };
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: retheme, onRefresh: retheme });
      ScrollTrigger.create({
        start: 40,
        end: "max",
        onToggle: (s) => root.current!.toggleAttribute("data-scrolled", s.isActive),
      });
      if (reduceMotion()) return;
      gsap.from("nav > *", { y: -20, opacity: 0, stagger: 0.08, duration: 1, delay: 0.3 });
      const hide = gsap.to(root.current, { yPercent: -100, duration: 0.45, ease: "power3.inOut", paused: true });
      ScrollTrigger.create({
        start: 300,
        end: "max",
        onUpdate: (s) => (s.direction === 1 ? hide.play() : hide.reverse()),
        onLeaveBack: () => hide.reverse(),
      });
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      className="group dark fixed inset-x-0 top-0 z-50 !bg-transparent text-ink"
    >
      {/* Blur progressivo, sem cor: camadas cada vez mais borradas e mais curtas, como no labs.google. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[150%] opacity-0 transition-opacity duration-500 group-data-[scrolled]:opacity-100"
      >
        {[1, 2, 4, 8, 16].map((b, i) => (
          <div
            key={b}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${b}px)`,
              WebkitBackdropFilter: `blur(${b}px)`,
              maskImage: `linear-gradient(to bottom, #000 ${60 - i * 12}%, transparent ${100 - i * 15}%)`,
            }}
          />
        ))}
      </div>
      <nav
        aria-label="Principal"
        className="relative mx-auto flex max-w-[1440px] items-center justify-between px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] py-4 transition-[padding] duration-300 md:px-16 md:py-7 md:group-data-[scrolled]:py-4"
      >
        <a href="#inicio" className="flex w-fit items-center gap-3 font-display text-[24px] font-semibold tracking-[-0.02em] md:text-[26px]">
          <Mark />
          prism
        </a>
        <ul className="hidden gap-8 text-[14px] text-muted lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors [@media(hover:hover)]:hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#contato"
          className="inline-flex justify-self-end h-10 items-center rounded-full bg-[#ececef] px-5 text-[14px] font-medium text-[#111114] transition-[filter] md:h-12 md:px-6 md:text-[15px] [@media(hover:hover)]:hover:brightness-95"
        >
          Falar com a gente
        </a>
      </nav>
    </header>
  );
}
