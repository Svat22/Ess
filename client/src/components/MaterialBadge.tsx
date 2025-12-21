import { cn } from "@/lib/utils";
import { type Material } from "@shared/schema";
import { Box, Diamond, Hammer } from "lucide-react";

interface MaterialBadgeProps {
  material: Material;
  className?: string;
}

export function MaterialBadge({ material, className }: MaterialBadgeProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'metal': return <Hammer className="w-3 h-3" />;
      case 'gem': return <Diamond className="w-3 h-3" />;
      default: return <Box className="w-3 h-3" />;
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'text-amber-400 bg-amber-950/50 border-amber-800';
      case 'rare': return 'text-blue-300 bg-blue-950/50 border-blue-800';
      default: return 'text-slate-300 bg-slate-900/50 border-slate-700';
    }
  };

  return (
    <div className={cn(
      "flex items-center justify-between gap-2 px-3 py-2 rounded-md border",
      getRarityColor(material.rarity),
      className
    )}>
      <div className="flex items-center gap-2">
        {getIcon(material.type)}
        <span className="font-medium text-sm">{material.name}</span>
      </div>
      <span className="font-mono text-xs opacity-80">x{material.quantity}</span>
    </div>
  );
}
