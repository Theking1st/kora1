import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const Card = ({ 
  children, 
  className, 
  variant = 'default',
  padding = 'md',
  ...props 
}: CardProps) => {
  const baseStyles = "rounded-2xl transition-all duration-300";
  
  const variants = {
    default: "bg-white border border-gray-200 shadow-sm hover:shadow-md",
    glass: "bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl hover:shadow-2xl",
    gradient: "bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-lg hover:shadow-xl",
    elevated: "bg-white shadow-xl hover:shadow-2xl border border-gray-100"
  };
  
  const paddings = {
    none: "p-0",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
    xl: "p-10"
  };

  return (
    <div
      className={cn(
        baseStyles,
        variants[variant],
        paddings[padding],
        className || ""
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const CardHeader = ({ 
  children, 
  className, 
  ...props 
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mb-4", className || "")}
    {...props}
  >
    {children}
  </div>
);

const CardContent = ({ 
  children, 
  className, 
  ...props 
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("", className || "")}
    {...props}
  >
    {children}
  </div>
);

const CardFooter = ({ 
  children, 
  className, 
  ...props 
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-6 pt-4 border-t border-gray-200", className || "")}
    {...props}
  >
    {children}
  </div>
);

export { Card, CardHeader, CardContent, CardFooter };
