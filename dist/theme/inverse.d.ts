type Roles = Record<string, string>;
type Mode = "light" | "dark";
/** 반전 패널 역할 이름 — 생성 테마 · 프리셋 테마가 모두 갖는다 */
export declare const INVERSE_ROLES: readonly ["inverse", "inverse-foreground", "inverse-muted", "inverse-link", "inverse-focus"];
/** 한 모드의 반전 패널 역할 — own: 이 모드의 역할 · other: 같은 테마 반대 모드의 역할 */
export declare function inverseRoles(mode: Mode, own: Roles, other: Roles): Roles;
export {};
