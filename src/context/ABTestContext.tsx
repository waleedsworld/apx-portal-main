import React, { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import {
    assignVariant,
    consoleSink,
    createEvent,
    getAnonId,
    type ABEventSink,
    type ExperimentConfig,
    type Variant,
} from '../lib/abTesting';

interface ABTestContextValue {
    /** The stable anonymous unit id used for bucketing. */
    unitId: string;
    /** Resolve (and persist) the variant for an experiment. */
    getVariant: <V extends Variant>(config: ExperimentConfig<V>) => V;
    /** Emit an exposure event for an already-assigned experiment. */
    trackExposure: (
        experiment: string,
        variant: Variant,
        metadata?: Record<string, unknown>,
    ) => void;
    /** Emit a conversion event for an experiment. */
    trackConversion: (
        experiment: string,
        variant: Variant,
        metadata?: Record<string, unknown>,
    ) => void;
}

const ABTestContext = createContext<ABTestContextValue | undefined>(undefined);

interface ABTestProviderProps {
    children: React.ReactNode;
    /**
     * Optional override for the bucketing unit (e.g. a signed-in user id). When
     * omitted, a persisted anonymous id is used.
     */
    unitId?: string;
    /** Optional custom event sink. Defaults to a dev-only console logger. */
    sink?: ABEventSink;
}

export function ABTestProvider({ children, unitId, sink = consoleSink }: ABTestProviderProps) {
    const resolvedUnitId = useMemo(() => unitId ?? getAnonId(), [unitId]);
    const sinkRef = useRef(sink);
    sinkRef.current = sink;

    // De-dupe exposure events so a re-rendering component reports once.
    const seenExposures = useRef<Set<string>>(new Set());

    const getVariant = useCallback(
        <V extends Variant>(config: ExperimentConfig<V>): V =>
            assignVariant(config, resolvedUnitId),
        [resolvedUnitId],
    );

    const emit = useCallback(
        (
            type: 'exposure' | 'conversion',
            experiment: string,
            variant: Variant,
            metadata?: Record<string, unknown>,
        ) => {
            sinkRef.current(createEvent(type, experiment, variant, resolvedUnitId, metadata));
        },
        [resolvedUnitId],
    );

    const trackExposure = useCallback(
        (experiment: string, variant: Variant, metadata?: Record<string, unknown>) => {
            const dedupeKey = `${experiment}:${variant}`;
            if (seenExposures.current.has(dedupeKey)) return;
            seenExposures.current.add(dedupeKey);
            emit('exposure', experiment, variant, metadata);
        },
        [emit],
    );

    const trackConversion = useCallback(
        (experiment: string, variant: Variant, metadata?: Record<string, unknown>) => {
            emit('conversion', experiment, variant, metadata);
        },
        [emit],
    );

    const value = useMemo<ABTestContextValue>(
        () => ({ unitId: resolvedUnitId, getVariant, trackExposure, trackConversion }),
        [resolvedUnitId, getVariant, trackExposure, trackConversion],
    );

    return <ABTestContext.Provider value={value}>{children}</ABTestContext.Provider>;
}

export function useABTest(): ABTestContextValue {
    const context = useContext(ABTestContext);
    if (!context) {
        throw new Error('useABTest must be used within an ABTestProvider');
    }
    return context;
}
