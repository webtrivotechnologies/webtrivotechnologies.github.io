/** Tiny pub/sub so service cards can pre-select the service in the contact form. */
type Listener = (service: string) => void;
const listeners = new Set<Listener>();
let pending: string | null = null;

export function selectService(service: string) {
  pending = service;
  listeners.forEach((listener) => listener(service));
}

export function consumePendingService() {
  const value = pending;
  pending = null;
  return value;
}

export function onServiceSelected(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
