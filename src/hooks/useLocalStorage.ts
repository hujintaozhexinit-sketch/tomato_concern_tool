import { useEffect, useState } from "react";

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw) as T;
        const isPlainObj = (v: unknown) => v !== null && typeof v === "object" && !Array.isArray(v);
        if (isPlainObj(initial) && isPlainObj(parsed)) {
          return { ...(initial as object), ...(parsed as object) } as T;
        }
        return parsed;
      }
    } catch {
      /* 忽略损坏的数据 */
    }
    return initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 存储不可用时静默 */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
