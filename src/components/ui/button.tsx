import { cn } from '../../lib/utils';
import Link from 'next/link';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  asChild?: boolean;
  href?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  onClick,
  disabled = false,
  type = 'button',
  asChild,
  href,
}: ButtonProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary': return 'bg-[#059669] text-white hover:bg-[#047857]';
      case 'secondary': return 'bg-slate-100 text-slate-900 hover:bg-slate-200';
      case 'outline': return 'border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900';
      case 'ghost': return 'hover:bg-slate-100 hover:text-slate-900 text-slate-700';
      case 'danger': return 'bg-red-600 text-white hover:bg-red-700';
      default: return '';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'h-9 px-3 text-xs';
      case 'md': return 'h-10 px-4 py-2 text-sm';
      case 'lg': return 'h-11 px-8 text-base';
      default: return 'h-10 px-4 py-2 text-sm';
    }
  };

  const baseClasses = cn(
    'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    getVariantClasses(),
    getSizeClasses(),
    className
  );

  // When asChild is true, render children wrapped in a Link if href is provided on the child
  if (asChild && children) {
    const child = children as React.ReactElement<{ href?: string; className?: string; children?: React.ReactNode }>;
    if (child?.props?.href) {
      return (
        <Link href={child.props.href} className={baseClasses}>
          {child.props.children as React.ReactNode}
        </Link>
      );
    }
  }

  return (
    <button
      className={baseClasses}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  );
}
