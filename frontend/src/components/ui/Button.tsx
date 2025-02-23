import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

const variantClass: Record<string, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
};

export default function Button({ variant = 'primary', className, children, ...props }: ButtonProps) {
  return (
    <button {...props} className={`${variantClass[variant]}${className ? ` ${className}` : ''}`}>
      {children}
    </button>
  );
}
