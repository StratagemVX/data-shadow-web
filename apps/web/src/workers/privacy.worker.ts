import type { SyntheticProfile } from '@datashadow/contracts';
import {
  computeLocalHybridPart,
  executeLocalEligibility,
  executeLocalSavingsProjection,
} from '@datashadow/computation-engine';

export type WorkerRequest =
  | { id: string; action: 'local-eligibility'; profile: SyntheticProfile }
  | { id: string; action: 'local-savings-projection'; profile: SyntheticProfile }
  | { id: string; action: 'hybrid-local-part'; profile: SyntheticProfile };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, action, profile } = event.data;
  try {
    if (action === 'local-eligibility') {
      self.postMessage({ id, ok: true, result: executeLocalEligibility(profile) });
      return;
    }
    if (action === 'local-savings-projection') {
      self.postMessage({ id, ok: true, result: executeLocalSavingsProjection(profile) });
      return;
    }
    if (action === 'hybrid-local-part') {
      self.postMessage({ id, ok: true, result: computeLocalHybridPart(profile) });
      return;
    }
    self.postMessage({ id, ok: false, error: 'Unsupported worker operation.' });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker computation failed.',
    });
  }
};
