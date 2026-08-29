/**
 * Types for the build preflight, so tests/csp.test.ts can import it and assert
 * that it agrees with src/lib/csp.ts. The script itself is plain JS because it
 * runs before any TypeScript is compiled.
 */
export declare function apiBaseUrlProblem(value: string): string | null;
