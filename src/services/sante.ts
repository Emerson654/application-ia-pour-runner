/** Hors iPhone, Apple Santé n'existe pas. */
export const disponible = () => false;
export async function autoriser(): Promise<boolean> { return false; }
export async function synchroniser(): Promise<void> { /* rien à lire */ }
export const suivre = (_: () => void): (() => void) => () => undefined;
