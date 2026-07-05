import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

describe('Button', () => {
    it('renders its children', () => {
        render(<Button>Click me</Button>);
        expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
    });

    it('fires onClick when pressed', async () => {
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Go</Button>);
        await userEvent.click(screen.getByRole('button', { name: 'Go' }));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClick when disabled', async () => {
        const onClick = vi.fn();
        render(
            <Button onClick={onClick} disabled>
                Nope
            </Button>
        );
        const btn = screen.getByRole('button', { name: 'Nope' });
        expect(btn).toBeDisabled();
        await userEvent.click(btn);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('applies variant and size classes plus any custom className', () => {
        render(
            <Button variant="danger" size="lg" className="custom-x">
                Danger
            </Button>
        );
        const btn = screen.getByRole('button', { name: 'Danger' });
        expect(btn.className).toContain('custom-x');
        // size lg maps to text-lg
        expect(btn.className).toContain('text-lg');
    });

    it('forwards native button attributes such as type', () => {
        render(<Button type="submit">Submit</Button>);
        expect(screen.getByRole('button', { name: 'Submit' })).toHaveAttribute('type', 'submit');
    });
});
