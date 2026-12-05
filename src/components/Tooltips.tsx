"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

export function Tooltips() {
  const id = useId();
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number; left: boolean } | null>(null);

  useEffect(() => {
    let active: HTMLElement | null = null;
    let previousDescription: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;

    function hide() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (active) {
        if (previousDescription === null) active.removeAttribute("aria-describedby");
        else active.setAttribute("aria-describedby", previousDescription);
      }
      active = null;
      setTooltip(null);
    }

    function show(event: Event) {
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-tooltip], button[aria-label], a[aria-label]")
        : null;
      if (target === active) return;
      hide();
      const text = target?.getAttribute("data-tooltip") ?? target?.getAttribute("aria-label");
      if (!target || !text) return;
      active = target;
      previousDescription = target.getAttribute("aria-describedby");
      timer = setTimeout(() => {
        if (!target.isConnected) return hide();
        target.setAttribute("aria-describedby", [previousDescription, id].filter(Boolean).join(" "));
        function position() {
          if (!target?.isConnected) return hide();
          const rect = (target.querySelector("svg") ?? target).getBoundingClientRect();
          const left = window.innerWidth - rect.right < 256;
          const x = left ? rect.left - 12 : rect.right + 12;
          const y = rect.top + rect.height / 2;
          setTooltip((previous) => previous?.x === x && previous.y === y && previous.text === text && previous.left === left
            ? previous
            : { text: text!, x, y, left });
          frame = requestAnimationFrame(position);
        }
        position();
      }, 250);
    }

    function leave(event: MouseEvent) {
      if (active && event.relatedTarget instanceof Node && active.contains(event.relatedTarget)) return;
      hide();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") hide();
    }
    document.addEventListener("mouseover", show);
    document.addEventListener("mouseout", leave);
    document.addEventListener("focusin", show);
    document.addEventListener("focusout", hide);
    document.addEventListener("pointerdown", hide);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      hide();
      document.removeEventListener("mouseover", show);
      document.removeEventListener("mouseout", leave);
      document.removeEventListener("focusin", show);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [id]);

  if (!tooltip) return null;
  return createPortal(
    <div id={id} role="tooltip" className="pointer-events-none fixed z-[1000] w-max max-w-60 rounded-full border border-stone-200 bg-white px-3 py-2 text-center text-xs leading-5 text-stone-700 shadow-sm" style={{ left: tooltip.x, top: tooltip.y, transform: `translate(${tooltip.left ? "-100%" : "0"}, -50%)` }}>
      {tooltip.text}
    </div>,
    document.body,
  );
}
