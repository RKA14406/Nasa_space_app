"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { assetPath } from "@/lib/site";
import { nav, registerAction } from "@/content/navigation";

// The nine links the client listed, in their order. REGISTER NOW is NOT one of
// them: the brief asks for a clear, fixed button, visually distinct from the
// nav, so it lives in `registerAction` and is rendered separately at every
// breakpoint. See CONTENT_SPEC §1.c.
const links = nav.map((item) => ({ href: item.href, label: item.label }));

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${total > 0 ? window.scrollY / total : 0})`;
      if (headerRef.current) headerRef.current.dataset.scrolled = String(window.scrollY > 24);
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, [pathname]);

  const current = (href: string) => {
    const target = href.replace(/\/$/, "") || "/";
    if (target === pathname) return "page" as const;
    // Deeper routes (e.g. /register/confirmation) still light their parent.
    return target !== "/" && pathname.startsWith(`${target}/`) ? "page" as const : undefined;
  };

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    if (!open) return () => {
      document.body.style.overflow = "";
    };

    const focusable = [menuButtonRef.current, ...Array.from(mobileNavRef.current?.querySelectorAll<HTMLElement>("a[href]") || [])].filter(Boolean) as HTMLElement[];
    const focusFrame = requestAnimationFrame(() => focusable[1]?.focus());
    const desktop = window.matchMedia("(min-width: 1101px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => menuButtonRef.current?.focus());
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = "";
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="site-header" data-open={open || undefined}>
      <div className="site-header__inner">
        <Link className="brand-link" href="/" aria-label="NASA Space Apps Challenge Jordan home, with MENA ORG as local organizer" onClick={() => setOpen(false)}>
          <Image src={assetPath("/images/brand/space-apps-color-white.svg")} width={178} height={72} alt="NASA Space Apps Challenge" priority />
          {/*
            The two official local event marks, organizer-supplied. They sit
            smaller than the global mark and behind a divider: ASSET_SOURCES.md
            records that "NASA Space Apps remains the primary event brand", and
            each locale mark carries its own SPACE APPS wordmark, so equal
            weighting would print the wordmark three times across the lockup.

            alt="" is deliberate. The link already has an aria-label naming the
            event; captioning each mark would make a screen reader read the
            brand three times to announce one link.
          */}
          <span className="brand-link__locales" aria-hidden="true">
            <Image src={assetPath("/images/brand/space-apps-amman.webp")} width={900} height={959} alt="" />
            <Image src={assetPath("/images/brand/space-apps-aqaba.webp")} width={900} height={917} alt="" />
          </span>
          <span className="brand-link__organizer" aria-hidden="true">
            <Image src={assetPath("/images/organizer/mena-logo-official.png")} width={512} height={768} alt="" />
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href} aria-current={current(link.href)}>{link.label}</Link>
          ))}
        </nav>

        <div className="header-actions"><Link className="header-register" href={registerAction.href} aria-current={pathname === "/register" ? "page" : undefined}>
          {registerAction.label} <ArrowUpRight aria-hidden="true" size={17} />
        </Link></div>

        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      <nav ref={mobileNavRef} id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>
        <div className="mobile-nav__index">LOCAL EVENT / JORDAN</div>
        {links.map((link, index) => (
          <Link href={link.href} key={link.href} aria-current={current(link.href)} onClick={() => setOpen(false)}>
            <span>{String(index + 1).padStart(2, "0")}</span>{link.label}
          </Link>
        ))}
        <Link className="button button--primary" href={registerAction.href} onClick={() => setOpen(false)}>
          {registerAction.label} <ArrowUpRight aria-hidden="true" size={18} />
        </Link>
      </nav>
      <div ref={progressRef} className="reading-progress" aria-hidden="true" />
    </header>
  );
}
