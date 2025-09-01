import React from 'react';
import { cn } from '@/lib/utils';

interface SparklineChartProps {
  data: number[];
  className?: string;
  color?: 'success' | 'danger' | 'primary';
  height?: number;
  width?: number;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  className,
  color = 'primary',
  height = 32,
  width = 64
}) => {
  if (!data || data.length < 2) {
    return (
      <div 
        className={cn("flex items-center justify-center bg-muted/20 rounded", className)}
        style={{ width, height }}
      >
        <span className="text-xs text-muted-foreground">No data</span>
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  
  // Create SVG path
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = range === 0 ? height / 2 : height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const pathData = `M${points}`;
  
  // Determine trend
  const firstValue = data[0];
  const lastValue = data[data.length - 1];
  const isPositive = lastValue >= firstValue;
  
  const colors = {
    success: 'hsl(var(--success))',
    danger: 'hsl(var(--danger))',
    primary: 'hsl(var(--primary))'
  };

  const strokeColor = color === 'success' ? colors.success : 
                     color === 'danger' ? colors.danger : 
                     isPositive ? colors.success : colors.danger;

  return (
    <div className={cn("sparkline", className)}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        
        {/* Fill area */}
        <path
          d={`${pathData} L${width},${height} L0,${height} Z`}
          fill={`url(#gradient-${color})`}
          className="transition-all duration-300"
        />
        
        {/* Line */}
        <path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />
        
        {/* Last point */}
        <circle
          cx={width}
          cy={range === 0 ? height / 2 : height - ((lastValue - min) / range) * height}
          r="2"
          fill={strokeColor}
          className="transition-all duration-300"
        />
      </svg>
    </div>
  );
};