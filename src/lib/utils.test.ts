import { describe, it, expect } from 'vitest';
import { cn, formatDate, formatDateTime, formatCurrency } from './utils';

describe('cn', () => {
    it('merges plain class names', () => {
        expect(cn('a', 'b')).toBe('a b');
    });

    it('drops falsy values', () => {
        expect(cn('a', false, undefined, null, 'b')).toBe('a b');
    });

    it('resolves conflicting tailwind classes so the last one wins', () => {
        expect(cn('px-2', 'px-4')).toBe('px-4');
    });

    it('supports conditional object syntax', () => {
        expect(cn('base', { active: true, hidden: false })).toBe('base active');
    });
});

describe('formatDate', () => {
    it('formats an ISO date as "Mon D, YYYY"', () => {
        // Use a midday timestamp to avoid timezone rollover to the previous day.
        expect(formatDate('2025-01-15T12:00:00Z')).toBe('Jan 15, 2025');
    });

    it('formats a date-time string', () => {
        expect(formatDate('2025-12-31T12:00:00Z')).toBe('Dec 31, 2025');
    });
});

describe('formatDateTime', () => {
    it('includes a comma separating the date and time parts', () => {
        const result = formatDateTime('2025-06-01T09:30:00Z');
        expect(result).toContain('Jun');
        expect(result).toContain('2025');
        // en-US long form puts a comma between date and time.
        expect(result).toMatch(/,/);
    });
});

describe('formatCurrency', () => {
    it('formats whole dollars with a symbol and two decimals', () => {
        expect(formatCurrency(1000)).toBe('$1,000.00');
    });

    it('formats zero', () => {
        expect(formatCurrency(0)).toBe('$0.00');
    });

    it('rounds fractional cents to two decimals', () => {
        expect(formatCurrency(19.999)).toBe('$20.00');
    });

    it('formats negative amounts', () => {
        expect(formatCurrency(-42.5)).toBe('-$42.50');
    });
});
