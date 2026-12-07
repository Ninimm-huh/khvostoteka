"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { asset } from "@/lib/presentation";

export default function PawTrail({ hero = false, reverse = false }) {
  const trailRef = useRef(null);

  useEffect(() => {
    const paws = trailRef.current.querySelectorAll("img");
    if (!("IntersectionObserver" in window)) {
      paws.forEach((paw) => { paw.dataset.visible = "true"; });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (hero || reverse) {
          paws.forEach((paw) => { paw.dataset.visible = "true"; });
        } else {
          entry.target.dataset.visible = "true";
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.3, rootMargin: "0px 0px -8% 0px" });

    if (reverse) {
      observer.observe(paws[paws.length - 1]);
    } else if (hero) {
      observer.observe(trailRef.current);
    } else {
      paws.forEach((paw) => observer.observe(paw));
    }
    return () => observer.disconnect();
  }, [hero, reverse]);

  return (
    <div ref={trailRef} className={`paw-trail${hero ? " paw-trail--hero" : ""}`} aria-hidden="true">
      {[0, 1, 2, 3].map((step) => (
        <Image unoptimized key={step} className={`paw-trail-step paw-trail-step--${step + 1}`}
          src={asset("paw.svg")} alt="" width={142} height={135}
          style={{ "--step-delay": reverse ? `${(3 - step) * 450}ms` : hero ? `${[500, 0, 1300, 800][step]}ms` : "0ms" }} />
      ))}
    </div>
  );
}
