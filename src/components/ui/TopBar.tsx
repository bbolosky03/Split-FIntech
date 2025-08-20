"use client";
import { cn } from "@/lib/utils"
import { forwardRef, HTMLAttributes } from "react"
import { useRouter } from "next/navigation"
import { Settings } from "lucide-react"

export interface TopBarProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  showLogo?: boolean
  showSettings?: boolean
}

const TopBar = forwardRef<HTMLDivElement, TopBarProps>(
  ({ className, title, showLogo = true, showSettings = true, ...props }, ref) => {
    const router = useRouter()

    return (
      <div
        ref={ref}
        className={cn(
          "sticky top-0 z-50 w-full bg-ink-soft/80 backdrop-blur-md border-b border-ink-sub/20",
          "px-4 py-3 flex items-center justify-between",
          className
        )}
        {...props}
      >
        {showLogo && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center">
              <span className="text-lg font-bold text-ink-on">S</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-ink-on">SplitPay</h1>
              <p className="text-xs text-ink-sub">Smart Finance</p>
            </div>
          </div>
        )}
        
        {title && !showLogo && (
          <h1 className="text-lg font-semibold text-ink-on">{title}</h1>
        )}
        
        <div className="flex items-center space-x-3">
          {showSettings && (
            <button
              onClick={() => router.push("/settings")}
              className="p-2 text-ink-sub hover:text-ink-on transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <div className="w-2 h-2 bg-warn rounded-full"></div>
            <div className="w-2 h-2 bg-danger rounded-full"></div>
          </div>
        </div>
      </div>
    )
  }
)

TopBar.displayName = "TopBar"

export { TopBar }
