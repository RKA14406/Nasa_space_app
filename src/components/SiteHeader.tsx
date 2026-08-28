"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionToggle } from "./MotionProvider";
import { assetPath } from "@/lib/site";

const links = [
  { href: "/#mission", label: "Mission" },
  { href: "/#journey", label: "Journey" },
  { href: "/#jordan", label: "Jordan" },
  { href: "/#leads", label: "Local Leads" },
  { href: "/2025", label: "2025 Archive" }
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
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
    const visibleSections = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.add(entry.target);
        else visibleSections.delete(entry.target);
      });
      const section = Array.from(visibleSections).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      setActiveSection(section?.id === "frontier" ? "mission" : section?.id || "");
    }, { rootMargin: "-18% 0px -62% 0px" });
    if (pathname === "/") document.querySelectorAll("main > section").forEach((section) => observer.observe(section));
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll, { passive: true });
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, [pathname]);

  const current = (href: string) => pathname === "/" ? href === `/#${activeSection}` ? "location" as const : undefined : href === pathname ? "page" as const : undefined;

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
        <Link className="brand-link" href="/" aria-label="NASA Space Apps Challenge Jordan 2026 home" onClick={() => setOpen(false)}>
          <Image src={assetPath("/images/brand/space-apps-color-white.svg")} width={178} height={72} alt="NASA Space Apps Challenge" priority />
          <span className="brand-link__local">Jordan / 2026</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href} aria-current={current(link.href)}>{link.label}</Link>
          ))}
        </nav>

        <div className="header-actions"><MotionToggle /><Link className="header-register" href="/register" aria-current={pathname === "/register" ? "page" : undefined}>
          Register <ArrowUpRight aria-hidden="true" size={17} />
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
        <Link className="button button--primary" href="/register" onClick={() => setOpen(false)}>
          Register for 2026 <ArrowUpRight aria-hidden="true" size={18} />
        </Link>
      </nav>
      <div ref={progressRef} className="reading-progress" aria-hidden="true" />
    </header>
  );
}
