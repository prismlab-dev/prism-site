import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip, useGSAP);

gsap.defaults({ ease: "power3.out", duration: 0.9 });

/** Eases do projeto (mesmas curvas dos tokens CSS). */
export const EASE = {
  out: "power3.out",
  inOut: "power3.inOut",
  expo: "expo.out",
} as const;

/** true quando o visitante pediu menos movimento; use para pular transforms e manter só opacidade. */
export const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** true em telas com mouse de verdade. */
export const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Fontes e ilhas hidratadas depois mudam a altura da página: recalcula os gatilhos.
if (typeof window !== "undefined") {
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
  // Rolagem suave só nos links de âncora (o scroll-behavior global brigava com o ScrollTrigger).
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]:not([href="#"])');
    const to = a && document.querySelector(a.getAttribute("href")!);
    if (!to) return;
    e.preventDefault();
    to.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
  });
}

export { gsap, ScrollTrigger, SplitText, Draggable, Flip, useGSAP };
