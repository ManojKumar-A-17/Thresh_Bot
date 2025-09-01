import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface FancyInputProps extends Omit<React.ComponentProps<"input">, 'id'> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  helper?: string;
  id: string;
}

export const FancyInput = React.forwardRef<HTMLInputElement, FancyInputProps>(
  ({ className, label, icon: Icon, error, helper, id, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label 
          htmlFor={id}
          className="text-sm font-medium text-foreground"
        >
          {label}
        </Label>
        
        <div className="relative">
          {Icon && (
            <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          )}
          
          <Input
            id={id}
            ref={ref}
            className={cn(
              "glass border-border bg-input/50 backdrop-blur-sm transition-all duration-300",
              "focus:shadow-glow focus:bg-input/80 focus:border-primary/50",
              "hover:bg-input/70",
              Icon && "pl-10",
              error && "border-danger focus:border-danger focus:shadow-danger-glow",
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={
              error ? `${id}-error` : helper ? `${id}-helper` : undefined
            }
            {...props}
          />
        </div>
        
        {error && (
          <p 
            id={`${id}-error`}
            className="text-sm text-danger animate-fade-in"
            role="alert"
            aria-live="polite"
          >
            {error}
          </p>
        )}
        
        {helper && !error && (
          <p 
            id={`${id}-helper`}
            className="text-sm text-muted-foreground"
          >
            {helper}
          </p>
        )}
      </div>
    );
  }
);

FancyInput.displayName = "FancyInput";