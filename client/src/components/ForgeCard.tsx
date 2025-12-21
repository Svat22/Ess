import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ForgeCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  icon?: ReactNode;
  description?: string;
}

export function ForgeCard({ children, className, title, icon, description }: ForgeCardProps) {
  return (
    <div className={cn(
      "relative bg-card rounded-xl border border-border/50 overflow-hidden group",
      "shadow-lg shadow-black/40 transition-all duration-300",
      "hover:shadow-xl hover:border-primary/30",
      className
    )}>
      {/* Texture overlay */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] pointer-events-none" />
      
      {/* Header gradient */}
      {(title || icon) && (
        <div className="relative z-10 p-4 border-b border-border/50 bg-gradient-to-r from-background to-card">
          <div className="flex items-center gap-3">
            {icon && <div className="text-primary">{icon}</div>}
            <div>
              {title && <h3 className="text-lg font-bold font-display text-foreground tracking-wide uppercase">{title}</h3>}
              {description && <p className="text-xs text-muted-foreground font-mono">{description}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 p-4 sm:p-6">
        {children}
      </div>

      {/* Hover glow effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
}
