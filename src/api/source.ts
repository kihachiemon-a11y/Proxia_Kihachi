import { store, type Store } from '../domain/build';

/** Interface for Proxia data sources. Current: local JSON. Future: EDINET / Ishare / Supabase. */
export interface ProxiaSource {
  readonly store: Store;
}

/** Local JSON source — reads from src/data/*.json via src/domain/build.ts. */
class LocalJsonSource implements ProxiaSource {
  get store(): Store { return store; }
}

/** Factory: returns the configured source. VITE_DATA_SOURCE defaults to 'local'. */
function createSource(): ProxiaSource {
  const kind = import.meta.env.VITE_DATA_SOURCE ?? 'local';
  if (kind === 'local') return new LocalJsonSource();
  throw new Error(`未実装のデータ源です: ${kind}。現在は local のみ利用できます。`);
}

export const source: ProxiaSource = createSource();
