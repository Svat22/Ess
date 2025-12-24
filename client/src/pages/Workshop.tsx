import { useWorkshopState, useCreateWeapon, useSellWeapon, useBuyMaterial } from "@/hooks/use-workshop";
import { useLocation } from "wouter";
import { ForgeCard } from "@/components/ForgeCard";
import { MaterialBadge } from "@/components/MaterialBadge";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  Sword, 
  Hammer, 
  Anvil, 
  CircleDashed,
  ArrowRight,
  TrendingUp,
  Trophy,
  Flame,
  Coins,
  ShoppingCart,
  Axe,
  Shield
} from "lucide-react";
import { useState } from "react";
import { Blueprint } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Workshop() {
  const { data: state, isLoading } = useWorkshopState();
  const { mutate: createWeapon, isPending } = useCreateWeapon();
  const { mutate: sellWeapon } = useSellWeapon();
  const { mutate: buyMaterial } = useBuyMaterial();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(null);

  if (isLoading || !state) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-primary gap-4">
        <Loader2 className="w-12 h-12 animate-spin" />
        <p className="font-display tracking-widest animate-pulse">STOKING THE FIRES...</p>
      </div>
    );
  }

  const handleStartForging = () => {
    if (!selectedBlueprint) return;

    // Check materials
    const requiredMaterial = state.materials.find(m => m.id === selectedBlueprint.requiredMaterialId);
    if (!requiredMaterial || requiredMaterial.quantity < selectedBlueprint.requiredMaterialCount) {
      toast({
        title: "Insufficient Materials",
        description: `You need ${selectedBlueprint.requiredMaterialCount} ${requiredMaterial?.name || 'materials'} to forge this.`,
        variant: "destructive",
      });
      return;
    }

    createWeapon(
      { 
        blueprintId: selectedBlueprint.id, 
        name: `${selectedBlueprint.name} of the Novice` // Initial name
      },
      {
        onSuccess: (weapon) => {
          toast({
            title: "Blueprint Prepared",
            description: "The metal is heating up. To the anvil!",
            className: "border-primary bg-background text-foreground",
          });
          setLocation(`/forge/${weapon.id}`);
        },
        onError: (err) => {
          toast({
            title: "Forging Failed",
            description: err.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleSell = (id: number, name: string, value: number) => {
    sellWeapon(id, {
      onSuccess: () => {
        toast({
          title: "Weapon Sold",
          description: `You sold ${name} for ${value} coins.`,
        });
      }
    });
  };

  const handleBuy = (id: number, name: string) => {
    const quantity = 5;
    const cost = 100;
    
    if (!state.player || state.player.coins < cost) {
      toast({
        title: "Insufficient Coins",
        description: `You need ${cost} coins to buy ${quantity}x ${name}.`,
        variant: "destructive",
      });
      return;
    }

    buyMaterial({ id, quantity, cost }, {
      onSuccess: () => {
        toast({
          title: "Material Purchased",
          description: `You bought ${quantity}x ${name} for ${cost} coins.`,
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <section className="relative h-[40vh] min-h-[400px] flex items-center justify-center overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-950/20 to-background z-0" />
        {/* Abstract background elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[120px]" />
        
        <div className="container relative z-10 text-center space-y-6 max-w-2xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h1 className="text-5xl md:text-7xl font-black font-display text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 tracking-tight drop-shadow-sm">
              MASTER <span className="text-primary">SMITH</span>
            </h1>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-lg text-muted-foreground font-light max-w-lg mx-auto"
          >
            The forge awaits your hammer. Select a blueprint, gather your materials, and craft legendary weapons that will be sung about for ages.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex flex-col items-center gap-4"
          >
            {state.activeWeapon ? (
              <Button 
                onClick={() => setLocation(`/forge/${state.activeWeapon!.id}`)}
                variant="forge" 
                size="xl"
                className="group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Flame className="w-5 h-5 animate-pulse" />
                  Resume Forging
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </Button>
            ) : (
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-secondary/50 border border-secondary text-secondary-foreground text-sm font-mono">
                <CircleDashed className="w-4 h-4 animate-spin-slow" />
                Select a blueprint below to begin
              </div>
            )}
            
            {/* Player Balance Display */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 font-display font-bold">
              <Trophy className="w-4 h-4" />
              <span>{state.player?.coins || 0} COINS</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="container mx-auto px-4 -mt-12 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inventory & Materials */}
          <div className="lg:col-span-4 space-y-6">
            <ForgeCard 
              title="Inventory" 
              icon={<BoxIcon className="w-5 h-5" />} 
              description="Your crafted weapons"
              className="h-fit"
            >
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {state.recentWeapons.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-border/50 rounded-xl">
                    <Anvil className="w-10 h-10 text-muted-foreground/20 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Inventory is empty</p>
                  </div>
                ) : (
                  state.recentWeapons.map((weapon) => (
                    <div key={weapon.id} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/20 border border-border/50 hover:border-primary/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-md ${
                          weapon.quality >= 80 ? 'bg-red-500/10 text-red-500' : 
                          weapon.quality >= 50 ? 'bg-purple-500/10 text-purple-500' :
                          weapon.quality >= 20 ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'
                        }`}>
                          {weapon.type === 'sword' && <Sword className="w-3.5 h-3.5" />}
                          {weapon.type === 'axe' && <Axe className="w-3.5 h-3.5" />}
                          {weapon.type === 'shield' && <Shield className="w-3.5 h-3.5" />}
                          {weapon.type === 'dagger' && <Sword className="w-3.5 h-3.5 rotate-180 scale-75" />}
                        </div>
                        <div>
                          <p className={`font-medium text-xs leading-tight ${
                            weapon.quality >= 80 ? 'text-red-500' :
                            weapon.quality >= 50 ? 'text-purple-500' :
                            weapon.quality >= 20 ? 'text-blue-500' :
                            'text-green-500'
                          }`}>
                            {weapon.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className={`text-[10px] font-mono font-bold ${
                              weapon.quality >= 80 ? 'text-red-500' :
                              weapon.quality >= 50 ? 'text-purple-500' :
                              weapon.quality >= 20 ? 'text-blue-500' :
                              'text-green-500'
                            }`}>
                              {weapon.quality}% Qual.
                            </p>
                            <span className="text-[9px] px-1 rounded bg-primary/10 text-primary uppercase font-bold tracking-tighter">
                              {weapon.type}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <p className="text-[10px] font-bold text-amber-500">{weapon.value} Coins</p>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-6 text-[10px] px-2 hover:bg-amber-500/10 text-amber-500"
                          onClick={() => handleSell(weapon.id, weapon.name, weapon.value)}
                        >
                          <Coins className="w-3 h-3 mr-1" /> SELL
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ForgeCard>

            <ForgeCard 
              title="Shop" 
              icon={<ShoppingCart className="w-5 h-5" />} 
              description="Buy materials"
            >
              <div className="space-y-3">
                {state.materials.length === 0 ? (
                  <p className="text-muted-foreground italic text-center py-8">No materials found.</p>
                ) : (
                  state.materials.map((mat) => (
                    <div key={mat.id} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/20 border border-border/50">
                      <MaterialBadge material={mat} className="flex-1 border-0 bg-transparent" />
                      <Button 
                        size="sm" 
                        variant="secondary"
                        className="h-8 text-[10px]"
                        onClick={() => handleBuy(mat.id, mat.name)}
                      >
                        Buy 5x (100c)
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </ForgeCard>
          </div>

          {/* Right Column: Blueprints & Active Selection */}
          <div className="lg:col-span-8">
            <ForgeCard 
              title="Blueprints" 
              icon={<ScrollIcon className="w-5 h-5" />}
              description="Choose a weapon to forge"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.blueprints.map((bp) => {
                  const isSelected = selectedBlueprint?.id === bp.id;
                  const reqMat = state.materials.find(m => m.id === bp.requiredMaterialId);
                  const hasEnough = (reqMat?.quantity || 0) >= bp.requiredMaterialCount;

                  return (
                    <motion.div 
                      key={bp.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "cursor-pointer rounded-xl p-5 border-2 transition-all relative overflow-hidden group",
                        isSelected 
                          ? "bg-primary/5 border-primary shadow-lg shadow-primary/10" 
                          : "bg-background border-border hover:border-primary/50"
                      )}
                      onClick={() => setSelectedBlueprint(bp)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-lg bg-secondary text-secondary-foreground">
                          {bp.type === 'sword' && <Sword className="w-6 h-6" />}
                          {bp.type === 'axe' && <Axe className="w-6 h-6" />}
                          {bp.type === 'shield' && <Shield className="w-6 h-6" />}
                          {bp.type === 'dagger' && <Sword className="w-6 h-6 rotate-180 scale-75" />}
                        </div>
                        {hasEnough ? (
                          <span className="text-xs font-mono text-green-500 bg-green-500/10 px-2 py-1 rounded">Ready</span>
                        ) : (
                          <span className="text-xs font-mono text-destructive bg-destructive/10 px-2 py-1 rounded">Missing Mats</span>
                        )}
                      </div>
                      
                      <h3 className="font-display font-bold text-xl mb-1 text-foreground">{bp.name}</h3>
                      <div className="flex items-center gap-2 text-sm mb-4">
                        <TrendingUp className={`w-4 h-4 ${
                          bp.baseDifficulty >= 25 ? 'text-red-500' :
                          bp.baseDifficulty >= 20 ? 'text-yellow-500' :
                          bp.baseDifficulty >= 10 ? 'text-yellow-500' :
                          bp.baseDifficulty >= 5 ? 'text-blue-500' :
                          'text-green-500'
                        }`} />
                        <span className={
                          bp.baseDifficulty >= 25 ? 'text-red-500 font-bold' :
                          bp.baseDifficulty >= 20 ? 'text-yellow-500 font-bold' :
                          bp.baseDifficulty >= 10 ? 'text-yellow-500' :
                          bp.baseDifficulty >= 5 ? 'text-blue-500' :
                          'text-green-500'
                        }>
                          Difficulty: {bp.baseDifficulty}/100
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border/50">
                        <span className="text-xs font-mono text-muted-foreground">REQUIRED</span>
                        <div className="flex items-center gap-2 text-sm">
                          <span className={hasEnough ? "text-foreground" : "text-destructive"}>
                            {bp.requiredMaterialCount}x {reqMat?.name || "Unknown Material"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            (Have: {reqMat?.quantity || 0})
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="absolute inset-0 ring-2 ring-primary ring-inset rounded-xl pointer-events-none" />
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Action Bar */}
              <div className="mt-8 flex justify-end items-center gap-4 pt-6 border-t border-border/30">
                {selectedBlueprint && (
                  <div className="text-right mr-auto">
                    <p className="text-sm font-medium text-foreground">Selected: {selectedBlueprint.name}</p>
                    <p className="text-xs text-muted-foreground">Ready to begin forging process</p>
                  </div>
                )}
                
                <Button 
                  size="lg" 
                  disabled={!selectedBlueprint || isPending}
                  onClick={handleStartForging}
                  className={cn(
                    "min-w-[200px] font-display tracking-wide", 
                    !selectedBlueprint && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing...
                    </>
                  ) : (
                    <>
                      <Hammer className="mr-2 h-4 w-4" /> Start Forging
                    </>
                  )}
                </Button>
              </div>
            </ForgeCard>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple Icon Wrappers
function BoxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22v-9" />
    </svg>
  );
}

function ScrollIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2h8a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z" />
      <path d="M8 6h.01" />
      <path d="M16 6h.01" />
      <path d="M12 6h.01" />
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
    </svg>
  );
}

function AxeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9" />
      <path d="M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z" />
    </svg>
  );
}
