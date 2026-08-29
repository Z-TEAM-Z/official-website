interface RouteLifecycleGlobal {
  __zteamRouteCleanups?: Set<() => void>;
}

const globalScope = globalThis as typeof globalThis & RouteLifecycleGlobal;
const cleanups = (globalScope.__zteamRouteCleanups ??= new Set<() => void>());

const registerRouteCleanup = (cleanup: () => void): (() => void) => {
  cleanups.add(cleanup);
  return () => cleanups.delete(cleanup);
};

const runRouteCleanups = (): void => {
  for (const cleanup of [...cleanups].reverse()) {
    try {
      cleanup();
    } catch (error) {
      console.error('[route-lifecycle] cleanup failed', error);
    }
  }

  cleanups.clear();
};

export type RouteCleanup = () => void;
export { registerRouteCleanup, runRouteCleanups };
