import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    labelClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, className, labelClassName, id, ...props }, ref) => {
        const generatedId = React.useId();
        const inputId = id ?? generatedId;
        const errorId = `${inputId}-error`;

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={inputId}
                        className={cn(
                            'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2',
                            labelClassName
                        )}
                    >
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={cn(
                        'w-full px-4 py-2.5 rounded-xl',
                        'bg-white/5 border border-white/20',
                        'text-white placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent',
                        'smooth-transition',
                        error && 'border-red-500 focus:ring-red-400',
                        className
                    )}
                    {...props}
                />
                {error && (
                    <p id={errorId} role="alert" className="mt-1 text-sm text-red-500 dark:text-red-400">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
