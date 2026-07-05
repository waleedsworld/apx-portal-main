import { describe, it, expect } from 'vitest';
import { getDashboardRoute } from './AuthContext';
import type { UserRole } from '@/types';

describe('getDashboardRoute', () => {
    it.each<[UserRole, string]>([
        ['admin', '/admin/dashboard'],
        ['fm', '/fm/dashboard'],
        ['contractor', '/contractor/dashboard'],
        ['investor', '/investor/dashboard'],
        ['customer', '/customer/dashboard'],
    ])('routes %s to %s', (role, expected) => {
        expect(getDashboardRoute(role)).toBe(expected);
    });

    it('falls back to /login for an unknown role', () => {
        expect(getDashboardRoute('nobody' as UserRole)).toBe('/login');
    });
});
