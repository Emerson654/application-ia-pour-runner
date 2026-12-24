export const eveille = <T,>(f: () => Promise<T>): Promise<T> => f();
