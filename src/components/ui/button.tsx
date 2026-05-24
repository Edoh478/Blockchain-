import * as React from "react"
import { cn } from "../../lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-semibold ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          {
            'bg-blue-700 text-white hover:bg-blue-800 shadow-[0_1px_2px_rgba(29,78,216,0.16)]': variant === 'default',
            'bg-red-500 text-slate-50 hover:bg-red-500/90': variant === 'destructive',
            'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950': variant === 'outline',
            'bg-slate-100 text-slate-900 hover:bg-slate-100/80': variant === 'secondary',
            'text-slate-600 hover:bg-slate-100 hover:text-slate-900': variant === 'ghost',
            'h-10 px-4 py-2': size === 'default',
            'h-9 rounded-md px-3': size === 'sm',
            'h-11 rounded-md px-8': size === 'lg',
            'h-10 w-10': size === 'icon',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
