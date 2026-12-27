import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";

export interface Global3000PackModule {
  calc?: CalcToolDef[];
  interactive?: InteractiveToolDef[];
}

const packCache = new Map<string, Promise<Global3000PackModule>>();

/**
 * Dynamically imports a single ~50-tool implementation pack on demand so
 * 3,000+ new tools never bloat the initial hub or homepage JavaScript bundle.
 */
export function loadGlobal3000Pack(packId: string): Promise<Global3000PackModule> {
  const cached = packCache.get(packId);
  if (cached) return cached;

  const loader = import(`./packs/${packId}`).then((mod) => ({
    calc: (mod.calc as CalcToolDef[] | undefined) ?? [],
    interactive: (mod.interactive as InteractiveToolDef[] | undefined) ?? [],
  }));
  packCache.set(packId, loader);
  return loader;
}
