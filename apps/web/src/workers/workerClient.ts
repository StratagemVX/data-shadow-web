import type { SyntheticProfile } from '@datashadow/contracts';
import {
  computeLocalHybridPart,
  executeLocalEligibility,
  executeLocalSavingsProjection,
  type LocalEligibilityOutput,
  type LocalPrivateIntermediate,
  type LocalSavingsProjectionOutput,
} from '@datashadow/computation-engine';

let workerInstance: Worker | null = null;

function getWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./privacy.worker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return workerInstance;
}

function runInWorker<T>(
  action: 'local-eligibility' | 'local-savings-projection' | 'hybrid-local-part',
  profile: SyntheticProfile,
  fallback: () => T
): Promise<T> {
  const worker = getWorker();
  if (!worker) {
    return Promise.resolve(fallback());
  }

  return new Promise<T>((resolve) => {
    const id = `${action}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const cleanup = () => {
      window.clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };

    const timer = window.setTimeout(() => {
      cleanup();
      resolve(fallback());
    }, 1500);

    function onError() {
      cleanup();
      workerInstance = null;
      resolve(fallback());
    }

    function onMessage(event: MessageEvent<{ id: string; ok: boolean; result?: T; error?: string }>) {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.ok && event.data.result !== undefined) {
        resolve(event.data.result);
      } else {
        resolve(fallback());
      }
    }

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id, action, profile });
  });
}

export function runEligibilityWorker(profile: SyntheticProfile): Promise<LocalEligibilityOutput> {
  return runInWorker('local-eligibility', profile, () => executeLocalEligibility(profile));
}

export function runSavingsWorker(profile: SyntheticProfile): Promise<LocalSavingsProjectionOutput> {
  return runInWorker('local-savings-projection', profile, () =>
    executeLocalSavingsProjection(profile)
  );
}

export function runHybridLocalPartWorker(
  profile: SyntheticProfile
): Promise<LocalPrivateIntermediate> {
  return runInWorker('hybrid-local-part', profile, () => computeLocalHybridPart(profile));
}
