import React from 'react';
import { cn } from '@/lib/utils';

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  className?: string;
}

export const AuthCard: React.FC<AuthCardProps> = ({ 
  children, 
  title, 
  subtitle, 
  className 
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-animated">
      <div className={cn(
        "glass rounded-xl shadow-glass max-w-md w-full p-8 animate-scale-in",
        className
      )}>
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground mt-2">
              {subtitle}
            </p>
          )}
        </div>
        
        {children}
      </div>
    </div>
  );
};