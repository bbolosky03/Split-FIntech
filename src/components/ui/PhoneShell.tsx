import { cn } from "@/lib/utils"
import { forwardRef, HTMLAttributes } from "react"

export interface PhoneShellProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const PhoneShell = forwardRef<HTMLDivElement, PhoneShellProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center p-4">
        <div
          ref={ref}
          className={cn(
            "relative w-[390px] h-[844px] bg-ink-soft rounded-[40px] shadow-2xl",
            "border-8 border-ink overflow-hidden",
            "before:absolute before:inset-0 before:rounded-[32px] before:bg-ink-soft",
            "after:absolute after:top-0 after:left-1/2 after:-translate-x-1/2 after:w-32 after:h-6 after:bg-ink after:rounded-b-3xl",
            className
          )}
          {...props}
        >
          <div className="relative w-full h-full overflow-auto">
            {children}
          </div>
        </div>
      </div>
    )
  }
)

PhoneShell.displayName = "PhoneShell"

export { PhoneShell }
