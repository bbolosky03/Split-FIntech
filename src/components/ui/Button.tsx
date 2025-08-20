"use client";

import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  'data-testid'?: string;
}

export const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '',
  'data-testid': dataTestId,
  ...props 
}: ButtonProps) => {
  const baseClasses = 'font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-brand-500';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-brand-600 to-brand-400 text-white shadow-glow hover:shadow-glow/80',
    secondary: 'bg-surface-alt text-text-primary hover:bg-surface-raised focus:ring-surface-alt',
    outline: 'border border-border text-text-primary hover:bg-surface-alt focus:ring-border'
  };
  
  const sizeClasses = {
    sm: 'h-10 px-3 py-2 text-sm rounded-lg',
    md: 'h-12 px-4 py-3 text-base rounded-xl',
    lg: 'h-14 px-6 py-4 text-lg rounded-xl'
  };
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
  
  return (
    <button 
      className={classes}
      data-testid={dataTestId}
      {...props}
    >
      {children}
    </button>
  );
};
