import { SelectHTMLAttributes } from 'react';

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export default function Select({ className, children, ...props }: SelectProps) {
  return (
    <select {...props} className={`input${className ? ` ${className}` : ''}`}>
      {children}
    </select>
  );
}
