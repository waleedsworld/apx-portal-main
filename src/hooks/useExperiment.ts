import { useCallback, useEffect, useMemo } from 'react';
import { useABTest } from '../context/ABTestContext';
import type { ExperimentConfig, Variant } from '../lib/abTesting';

export interface UseExperimentResult<V extends Variant> {
    /** The variant assigned to the current unit. */
    variant: V;
    /** Convenience predicate: `isVariant('b')`. */
    isVariant: (candidate: V) => boolean;
    /** Fire a conversion event for this experiment's assigned variant. */
    convert: (metadata?: Record<string, unknown>) => void;
}

/**
 * Resolve an experiment's variant for the current unit and automatically emit a
 * single exposure event on mount. Returns the variant plus helpers for
 * branching and recording conversions.
 *
 * @example
 *   const { variant, isVariant, convert } = useExperiment({
 *       key: 'signup_cta',
 *       variants: ['control', 'bold'] as const,
 *   });
 *   return <Button onClick={() => convert()}>{isVariant('bold') ? 'Start now' : 'Sign up'}</Button>;
 */
export function useExperiment<V extends Variant>(
    config: ExperimentConfig<V>,
): UseExperimentResult<V> {
    const { getVariant, trackExposure, trackConversion } = useABTest();

    // Config objects are frequently defined inline; key off its identity fields
    // so the assignment is stable across renders without demanding memoization
    // at the call site.
    const variantsKey = config.variants.join('|');
    const variant = useMemo(
        () => getVariant(config),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [getVariant, config.key, variantsKey],
    );

    useEffect(() => {
        trackExposure(config.key, variant);
    }, [trackExposure, config.key, variant]);

    const isVariant = useCallback((candidate: V) => candidate === variant, [variant]);

    const convert = useCallback(
        (metadata?: Record<string, unknown>) => {
            trackConversion(config.key, variant, metadata);
        },
        [trackConversion, config.key, variant],
    );

    return { variant, isVariant, convert };
}
