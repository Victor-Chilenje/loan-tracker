type Listener = (payload?: any) => void;

const listeners = new Map<string, Set<Listener>>();

export function subscribe(event: string, fn: Listener) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event)!.add(fn);
  return () => {
    const set = listeners.get(event);
    if (set) set.delete(fn);
  };
}

export function emit(event: string, payload?: any) {
  const set = listeners.get(event);
  if (!set) return;
  for (const fn of Array.from(set)) {
    try {
      fn(payload);
    } catch (e) {
      // ignore listener errors
      // console.error(e);
    }
  }
}

export default { subscribe, emit };
