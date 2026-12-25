import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'ui-btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'ui-btn-default bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive:
          'ui-btn-destructive bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline:
          'ui-btn-outline border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary:
          'ui-btn-secondary bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'ui-btn-ghost hover:bg-accent hover:text-accent-foreground',
        link: 'ui-btn-link text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'ui-btn-sm h-8 rounded-md px-3 text-xs',
        lg: 'ui-btn-lg h-10 rounded-md px-8',
        icon: 'ui-btn-icon h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = 'button', ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
