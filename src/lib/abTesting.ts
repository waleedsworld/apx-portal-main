/**
 * Lightweight, dependency-free A/B testing primitives.
 *
 * Provides deterministic variant assignment (so a given unit always sees the
 * same variant for a given experiment), persistence via localStorage, and a
 * pluggable event sink for exposure/conversion tracking.
 */

export type Variant = string;

export interface ExperimentConfig<V extends Variant = Variant> {
    /** Stable, unique identifier for the experiment. */
    key: string;
    /** The candidate variants. The first entry acts as the control/fallback. */
    variants: readonly V[];
    /**
     * Optional relative weights aligned to `variants`. When omitted, variants
     * are split evenly. Weights need not sum to any particular value.
     */
    weights?: readonly number[];
}

export type ABEventType = 'exposure' | 'conversion';

export interface ABEvent {
    type: ABEventType;
    /** Experiment key. */
    experiment: string;
    /** Assigned variant for the unit at emit time. */
    variant: Variant;
    /** Epoch milliseconds when the event was emitted. */
    timestamp: number;
    /** The anonymous unit id the event is attributed to. */
    unitId: string;
    /** Arbitrary structured payload (e.g. conversion value, target id). */
    metadata?: Record<string, unknown>;
}

export type ABEventSink = (event: ABEvent) => void;

const ASSIGNMENTS_KEY = 'ab.assignments';
const ANON_ID_KEY = 'ab.anonId';

const hasWindow = typeof window !== 'undefined';

/**
 * cyrb53 string hash — a fast, well-distributed non-cryptographic hash.
 * Returns a non-negative 53-bit integer. Used only for stable bucketing.
 */
export function hashString(str: string, seed = 0): number {
    let h1 = 0xdeadbeef ^ seed;
    let h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function safeGet(key: string): string | null {
    if (!hasWindow) return null;
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSet(key: string, value: string): void {
    if (!hasWindow) return;
    try {
        window.localStorage.setItem(key, value);
    } catch {
        /* storage unavailable (private mode / quota) — assignment stays in-session */
    }
}

function randomId(): string {
    const cryptoObj = hasWindow ? window.crypto : undefined;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
        return cryptoObj.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns a stable anonymous identifier for the current browser, creating and
 * persisting one on first use. Callers may override the unit (e.g. a logged-in
 * user id) by passing an explicit `unitId` to `assignVariant`.
 */
export function getAnonId(): string {
    const existing = safeGet(ANON_ID_KEY);
    if (existing) return existing;
    const id = randomId();
    safeSet(ANON_ID_KEY, id);
    return id;
}

function readAssignments(): Record<string, Variant> {
    const raw = safeGet(ASSIGNMENTS_KEY);
    if (!raw) return {};
    try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? (parsed as Record<string, Variant>) : {};
    } catch {
        return {};
    }
}

function writeAssignment(key: string, variant: Variant): void {
    const all = readAssignments();
    all[key] = variant;
    safeSet(ASSIGNMENTS_KEY, JSON.stringify(all));
}

/** Deterministically pick a variant from weighted buckets given a hash value. */
function pickWeighted<V extends Variant>(
    config: ExperimentConfig<V>,
    hash: number,
): V {
    const { variants, weights } = config;
    if (variants.length === 0) {
        throw new Error(`Experiment "${config.key}" has no variants`);
    }
    const effectiveWeights =
        weights && weights.length === variants.length
            ? weights.map((w) => (w > 0 ? w : 0))
            : variants.map(() => 1);
    const total = effectiveWeights.reduce((sum, w) => sum + w, 0);
    if (total <= 0) return variants[0];

    // Map hash into [0, total) deterministically.
    const point = (hash % 1_000_000) / 1_000_000 * total;
    let cumulative = 0;
    for (let i = 0; i < variants.length; i++) {
        cumulative += effectiveWeights[i];
        if (point < cumulative) return variants[i];
    }
    return variants[variants.length - 1];
}

/**
 * Assigns (and persists) a variant for an experiment. Assignment is
 * deterministic in `unitId` + experiment key, so the same unit is always
 * bucketed identically — and any previously persisted assignment wins to keep
 * a unit's experience stable across sessions and config re-orderings.
 */
export function assignVariant<V extends Variant>(
    config: ExperimentConfig<V>,
    unitId: string = getAnonId(),
): V {
    const stored = readAssignments()[config.key];
    if (stored && config.variants.includes(stored as V)) {
        return stored as V;
    }
    const hash = hashString(`${config.key}:${unitId}`);
    const variant = pickWeighted(config, hash);
    writeAssignment(config.key, variant);
    return variant;
}

/** Clears the persisted assignment for one experiment (useful for QA). */
export function clearAssignment(key: string): void {
    const all = readAssignments();
    if (key in all) {
        delete all[key];
        safeSet(ASSIGNMENTS_KEY, JSON.stringify(all));
    }
}

/** Default event sink: logs in dev, no-op in production. */
export const consoleSink: ABEventSink = (event) => {
    if (import.meta.env?.DEV) {
        // eslint-disable-next-line no-console
        console.info(
            `[ab] ${event.type} · ${event.experiment}=${event.variant}`,
            event.metadata ?? {},
        );
    }
};

/** Convenience factory for building a well-formed event. */
export function createEvent(
    type: ABEventType,
    experiment: string,
    variant: Variant,
    unitId: string,
    metadata?: Record<string, unknown>,
): ABEvent {
    return {
        type,
        experiment,
        variant,
        unitId,
        timestamp: Date.now(),
        metadata,
    };
}
