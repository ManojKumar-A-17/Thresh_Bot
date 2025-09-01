import React from 'react';
import { cn } from '@/lib/utils';

interface PasswordStrengthMeterProps {
  password: string;
  className?: string;
}

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  { label: 'At least 6 characters', test: (p) => p.length >= 6 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  { label: 'One special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ 
  password, 
  className 
}) => {
  const metRequirements = requirements.filter(req => req.test(password));
  const strength = metRequirements.length;
  const percentage = (strength / requirements.length) * 100;

  const getStrengthColor = () => {
    if (strength < 2) return 'bg-danger';
    if (strength < 4) return 'bg-accent';
    return 'bg-success';
  };

  const getStrengthLabel = () => {
    if (strength < 2) return 'Weak';
    if (strength < 4) return 'Medium';
    return 'Strong';
  };

  if (!password) return null;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Password Strength</span>
          <span className={cn(
            "text-sm font-medium",
            strength < 2 && "text-danger",
            strength >= 2 && strength < 4 && "text-accent",
            strength >= 4 && "text-success"
          )}>
            {getStrengthLabel()}
          </span>
        </div>
        
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              getStrengthColor()
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      
      <div className="space-y-1">
        {requirements.map((req, index) => (
          <div 
            key={index}
            className={cn(
              "flex items-center text-xs transition-colors duration-200",
              req.test(password) ? "text-success" : "text-muted-foreground"
            )}
          >
            <div className={cn(
              "w-1.5 h-1.5 rounded-full mr-2 transition-colors duration-200",
              req.test(password) ? "bg-success" : "bg-muted"
            )} />
            {req.label}
          </div>
        ))}
      </div>
    </div>
  );
};