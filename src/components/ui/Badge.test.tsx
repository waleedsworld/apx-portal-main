import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge, { getStatusBadgeVariant } from './Badge';

describe('Badge', () => {
    it('renders its content', () => {
        render(<Badge>Active</Badge>);
        expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('applies the success variant styling', () => {
        render(<Badge variant="success">Done</Badge>);
        expect(screen.getByText('Done').className).toContain('green');
    });
});

describe('getStatusBadgeVariant', () => {
    it('maps known success statuses (case-insensitive)', () => {
        expect(getStatusBadgeVariant('Active')).toBe('success');
        expect(getStatusBadgeVariant('completed')).toBe('success');
        expect(getStatusBadgeVariant('PAID')).toBe('success');
    });

    it('maps danger statuses', () => {
        expect(getStatusBadgeVariant('blocked')).toBe('danger');
        expect(getStatusBadgeVariant('declined')).toBe('danger');
    });

    it('maps warning statuses', () => {
        expect(getStatusBadgeVariant('open')).toBe('warning');
        expect(getStatusBadgeVariant('pending')).toBe('warning');
    });

    it('maps info statuses', () => {
        expect(getStatusBadgeVariant('processing')).toBe('info');
        expect(getStatusBadgeVariant('inprogress')).toBe('info');
    });

    it('falls back to default for unknown statuses', () => {
        expect(getStatusBadgeVariant('whatever')).toBe('default');
    });
});
