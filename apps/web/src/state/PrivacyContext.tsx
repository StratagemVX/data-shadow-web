import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ConsentPreferences,
  DecisionRecord,
  FieldClassification,
  NetworkInspectorEntry,
  PolicyRule,
  PrivacyReceipt,
  ReferenceCoefficient,
  SensitivityLevel,
  SyntheticProfile,
  TimelineStep,
} from '@datashadow/contracts';
import {
  classifyProfile,
  generateSyntheticProfile,
  measureUtf8Bytes,
} from '@datashadow/privacy-engine';
import {
  DEFAULT_CONSENT_PREFERENCES,
  DEFAULT_PRIVACY_POLICY,
} from '@datashadow/policy-engine';
import {
  type LocalEligibilityOutput,
  type LocalSavingsProjectionOutput,
  type ReconstructedHybridEstimateResult,
  type ReconstructedRecommendationResult,
} from '@datashadow/computation-engine';

export type ExecutionOutcome =
  | { kind: 'idle' }
  | { kind: 'local-eligibility'; output: LocalEligibilityOutput }
  | { kind: 'local-savings'; output: LocalSavingsProjectionOutput }
  | { kind: 'recommendations'; output: ReconstructedRecommendationResult }
  | { kind: 'hybrid-estimate'; output: ReconstructedHybridEstimateResult }
  | { kind: 'deferred-offline'; message: string; operationId: string }
  | { kind: 'blocked'; message: string; operationId: string }
  | { kind: 'error'; message: string; operationId: string };

export interface SanitizedExecutionRecord {
  id: string;
  timestamp: string;
  operationId: string;
  operationName: string;
  decision: DecisionRecord;
  baselineBytes: number;
  transmittedBytes: number;
  dataReductionPercent: number;
  receipt: PrivacyReceipt;
  timeline: TimelineStep[];
  resultSummary: string;
}

export interface CachedReferenceState {
  cachedAt: string;
  coefficients: ReferenceCoefficient[];
}

export interface AuthUser {
  id: string;
  username: string;
}

const PUBLIC_REF_STORAGE_KEY = 'datashadow_public_ref_cache_v1';
const THEME_STORAGE_KEY = 'datashadow_theme_v1';

interface PrivacyContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  profile: SyntheticProfile;
  setProfile: React.Dispatch<React.SetStateAction<SyntheticProfile>>;
  regenerateProfile: (presetIndex?: number) => void;
  sensitivityOverrides: Partial<Record<string, SensitivityLevel>>;
  setFieldOverride: (fieldName: string, level: SensitivityLevel | undefined) => void;
  classifications: FieldClassification[];
  baselineBytes: number;
  activePolicy: PolicyRule;
  setActivePolicy: React.Dispatch<React.SetStateAction<PolicyRule>>;
  consent: ConsentPreferences;
  updateConsent: (patch: Partial<ConsentPreferences>) => Promise<void>;
  browserOnline: boolean;
  simulatedOffline: boolean;
  setSimulatedOffline: (offline: boolean) => void;
  effectiveOnline: boolean;
  revalidationRequired: boolean;
  confirmRevalidation: () => void;
  cachedReference: CachedReferenceState | null;
  refreshPublicReferenceCache: () => Promise<void>;
  clearPublicReferenceCache: () => void;
  networkLogs: NetworkInspectorEntry[];
  appendNetworkLog: (entry: NetworkInspectorEntry) => void;
  executionHistory: SanitizedExecutionRecord[];
  appendExecutionRecord: (record: SanitizedExecutionRecord) => void;
  latestOutcome: ExecutionOutcome;
  setLatestOutcome: React.Dispatch<React.SetStateAction<ExecutionOutcome>>;
  latestDecision: DecisionRecord | null;
  setLatestDecision: React.Dispatch<React.SetStateAction<DecisionRecord | null>>;
  latestReceipt: PrivacyReceipt | null;
  setLatestReceipt: React.Dispatch<React.SetStateAction<PrivacyReceipt | null>>;
  latestTimeline: TimelineStep[];
  setLatestTimeline: React.Dispatch<React.SetStateAction<TimelineStep[]>>;
  clearSessionData: () => void;
  authUser: AuthUser | null;
  csrfToken: string | null;
  refreshAuth: () => Promise<void>;
  setAuthState: (user: AuthUser | null, csrf: string | null) => void;
}

const PrivacyContext = createContext<PrivacyContextValue | null>(null);

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [profile, setProfile] = useState<SyntheticProfile>(() => generateSyntheticProfile(0));
  const [sensitivityOverrides, setSensitivityOverrides] = useState<
    Partial<Record<string, SensitivityLevel>>
  >({});
  const [activePolicy, setActivePolicy] = useState<PolicyRule>(DEFAULT_PRIVACY_POLICY);
  const [consent, setConsent] = useState<ConsentPreferences>(DEFAULT_CONSENT_PREFERENCES);
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOfflineState] = useState<boolean>(false);
  const [revalidationRequired, setRevalidationRequired] = useState<boolean>(false);

  const [cachedReference, setCachedReference] = useState<CachedReferenceState | null>(() => {
    try {
      const raw = window.localStorage.getItem(PUBLIC_REF_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CachedReferenceState) : null;
    } catch {
      return null;
    }
  });

  const [networkLogs, setNetworkLogs] = useState<NetworkInspectorEntry[]>([]);
  const [executionHistory, setExecutionHistory] = useState<SanitizedExecutionRecord[]>([]);
  const [latestOutcome, setLatestOutcome] = useState<ExecutionOutcome>({ kind: 'idle' });
  const [latestDecision, setLatestDecision] = useState<DecisionRecord | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<PrivacyReceipt | null>(null);
  const [latestTimeline, setLatestTimeline] = useState<TimelineStep[]>([]);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const refreshPublicReferenceCache = useCallback(async () => {
    if (!consent.allowOfflinePublicCache) return;
    try {
      const res = await fetch('/api/v1/reference-catalog');
      if (!res.ok) return;
      const data = (await res.json()) as CachedReferenceState;
      setCachedReference(data);
      window.localStorage.setItem(PUBLIC_REF_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Offline or API unreachable; preserve existing cached copy if present
    }
  }, [consent.allowOfflinePublicCache]);

  const clearPublicReferenceCache = useCallback(() => {
    setCachedReference(null);
    window.localStorage.removeItem(PUBLIC_REF_STORAGE_KEY);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        authenticated: boolean;
        user: AuthUser | null;
        csrfToken?: string;
      };
      if (data.authenticated && data.user) {
        setAuthUser(data.user);
        setCsrfToken(data.csrfToken ?? null);
        const settingsRes = await fetch('/api/v1/account/settings', {
          credentials: 'include',
        });
        if (settingsRes.ok) {
          const settings = (await settingsRes.json()) as ConsentPreferences;
          setConsent(settings);
        }
      } else {
        setAuthUser(null);
        setCsrfToken(null);
      }
    } catch {
      // Offline or API unreachable
    }
  }, []);

  useEffect(() => {
    const onOnline = () => {
      setBrowserOnline(true);
      setRevalidationRequired(true);
    };
    const onOffline = () => {
      setBrowserOnline(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    void refreshPublicReferenceCache();
    void refreshAuth();

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refreshAuth, refreshPublicReferenceCache]);

  const setSimulatedOffline = useCallback(
    (offline: boolean) => {
      const wasOffline = !browserOnline || simulatedOffline;
      setSimulatedOfflineState(offline);
      if (!offline && wasOffline) {
        setRevalidationRequired(true);
      }
    },
    [browserOnline, simulatedOffline]
  );

  const confirmRevalidation = useCallback(() => {
    setRevalidationRequired(false);
  }, []);

  const effectiveOnline = browserOnline && !simulatedOffline;

  const classifications = useMemo(
    () => classifyProfile(profile as unknown as Record<string, unknown>, sensitivityOverrides),
    [profile, sensitivityOverrides]
  );

  const baselineBytes = useMemo(() => measureUtf8Bytes(profile), [profile]);

  const regenerateProfile = useCallback((presetIndex?: number) => {
    setProfile(generateSyntheticProfile(presetIndex));
    setSensitivityOverrides({});
  }, []);

  const setFieldOverride = useCallback(
    (fieldName: string, level: SensitivityLevel | undefined) => {
      setSensitivityOverrides((prev) => {
        const next = { ...prev };
        if (level === undefined) {
          delete next[fieldName];
        } else {
          next[fieldName] = level;
        }
        return next;
      });
    },
    []
  );

  const updateConsent = useCallback(
    async (patch: Partial<ConsentPreferences>) => {
      const merged: ConsentPreferences = {
        ...consent,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      setConsent(merged);
      if (authUser && csrfToken && effectiveOnline) {
        await fetch('/api/v1/account/settings', {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({
            allowMinimizedRemoteRecommendations: merged.allowMinimizedRemoteRecommendations,
            allowHybridReferenceLookup: merged.allowHybridReferenceLookup,
            allowSanitizedActivityLogging: merged.allowSanitizedActivityLogging,
            allowOfflinePublicCache: merged.allowOfflinePublicCache,
          }),
        });
      }
    },
    [authUser, consent, csrfToken, effectiveOnline]
  );

  const appendNetworkLog = useCallback((entry: NetworkInspectorEntry) => {
    setNetworkLogs((prev) => [entry, ...prev].slice(0, 50));
  }, []);

  const appendExecutionRecord = useCallback((record: SanitizedExecutionRecord) => {
    setExecutionHistory((prev) => [record, ...prev].slice(0, 30));
  }, []);

  const clearSessionData = useCallback(() => {
    setProfile({
      fullName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      exactAddress: '',
      city: '',
      broadRegion: 'North America',
      monthlyIncome: 0,
      monthlySavings: 0,
      interests: ['privacy-tools'],
      referenceCategory: 'emergency-reserve-baseline',
      syntheticNationalId: '',
      customNote: '',
    });
    setSensitivityOverrides({});
    setNetworkLogs([]);
    setExecutionHistory([]);
    setLatestOutcome({ kind: 'idle' });
    setLatestDecision(null);
    setLatestReceipt(null);
    setLatestTimeline([]);
  }, []);

  const setAuthState = useCallback((user: AuthUser | null, csrf: string | null) => {
    setAuthUser(user);
    setCsrfToken(csrf);
  }, []);

  const value: PrivacyContextValue = {
    theme,
    toggleTheme,
    profile,
    setProfile,
    regenerateProfile,
    sensitivityOverrides,
    setFieldOverride,
    classifications,
    baselineBytes,
    activePolicy,
    setActivePolicy,
    consent,
    updateConsent,
    browserOnline,
    simulatedOffline,
    setSimulatedOffline,
    effectiveOnline,
    revalidationRequired,
    confirmRevalidation,
    cachedReference,
    refreshPublicReferenceCache,
    clearPublicReferenceCache,
    networkLogs,
    appendNetworkLog,
    executionHistory,
    appendExecutionRecord,
    latestOutcome,
    setLatestOutcome,
    latestDecision,
    setLatestDecision,
    latestReceipt,
    setLatestReceipt,
    latestTimeline,
    setLatestTimeline,
    clearSessionData,
    authUser,
    csrfToken,
    refreshAuth,
    setAuthState,
  };

  return <PrivacyContext.Provider value={value}>{children}</PrivacyContext.Provider>;
}

export function usePrivacy(): PrivacyContextValue {
  const ctx = useContext(PrivacyContext);
  if (!ctx) throw new Error('usePrivacy must be used inside PrivacyProvider');
  return ctx;
}
