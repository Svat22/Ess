import { Link } from "wouter";
import { Flame, Hammer } from "lucide-react";

export function ForgeHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-md rounded-full group-hover:bg-primary/40 transition-all duration-300" />
            <div className="relative bg-gradient-to-br from-primary to-orange-700 p-2 rounded-lg border border-orange-400/20 group-hover:rotate-3 transition-transform duration-300">
              <Hammer className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-xl tracking-wider text-foreground">
              IRON<span className="text-primary">HEART</span>
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">
              Forge & Hammer
            </span>
          </div>
        </Link>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-950/30 border border-orange-900/50 text-orange-200 text-xs font-mono">
            <Flame className="w-3 h-3 text-orange-500 animate-pulse" />
            <span>FORGE STATUS: ACTIVE</span>
          </div>
        </div>
      </div>
    </header>
  );
}
