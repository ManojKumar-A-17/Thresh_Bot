import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface GradientButtonProps extends Omit<ButtonProps, 'variant'> {
  loading?: boolean;
  variant?: 'hero' | 'primary' | 'success' | 'danger';
}

export const GradientButton = React.forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = 'primary', loading, children, disabled, ...props }, ref) => {
    const variants = {
      hero: "bg-gradient-hero text-primary-foreground shadow-glow hover:shadow-lg hover:scale-105 border-0",
      primary: "bg-gradient-primary text-primary-foreground shadow-glow hover:shadow-lg hover:scale-105 border-0",
      success: "bg-success text-success-foreground shadow-success-glow hover:shadow-lg hover:scale-105 border-0",
      danger: "bg-danger text-danger-foreground shadow-danger-glow hover:shadow-lg hover:scale-105 border-0",
    };

    return (
      <Button
        className={cn(
          "relative overflow-hidden transition-all duration-300 font-semibold focus-ring",
          variants[variant],
          (loading || disabled) && "opacity-50 cursor-not-allowed scale-100 hover:scale-100",
          className
        )}
        disabled={disabled || loading}
        ref={ref}
        {...props}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-700"></div>
      </Button>
    );
  }
);

GradientButton.displayName = "GradientButton";