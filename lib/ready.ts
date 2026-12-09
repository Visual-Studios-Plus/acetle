/** The page intros wait for the loading screen to lift. */
let ready = false;
const waiting = new Set<() => void>();

export function markReady() {
  if (ready) return;
  ready = true;
  waiting.forEach((run) => run());
  waiting.clear();
}

/** Runs now if the loader is done, otherwise when it is. Returns a cancel function. */
export function whenReady(run: () => void) {
  if (ready) {
    run();
    return () => {};
  }
  waiting.add(run);
  return () => void waiting.delete(run);
}
