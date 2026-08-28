// Scene-only loading keeps GSAP out of the registration form and static shell.
let core: Promise<typeof import("gsap")> | undefined;
export function loadGsap() {
  return core ??= import("gsap");
}

let scroll: Promise<typeof import("gsap/ScrollTrigger")> | undefined;
export function loadScrollTrigger() {
  return scroll ??= import("gsap/ScrollTrigger");
}
