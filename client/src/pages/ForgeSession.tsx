import { useEffect, useState, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useWorkshopState, useUpdateWeaponProgress } from "@/hooks/use-workshop";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Flame, Hammer, Droplets, ArrowLeft, CheckCircle2, AlertCircle, Trophy, Coins } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// --- STAGE COMPONENTS ---

// Stage 1: Heating (Clicker)
// Goal: Raise temperature to target zone
function HeatingStage({ onComplete, onMistake, difficulty }: { onComplete: (score: number) => void, onMistake: () => void, difficulty: number }) {
  const [temp, setTemp] = useState(20);
  // Scale target zone based on difficulty
  const targetWidth = Math.max(5, 15 - (difficulty / 10));
  const targetMin = 80;
  const targetMax = targetMin + targetWidth;
  const coolingRate = 0.5 + (difficulty / 200);
  
  // Game loop for cooling
  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(t => Math.max(20, t - coolingRate));
    }, 100);
    return () => clearInterval(timer);
  }, [coolingRate]);

  const stoke = () => {
    setTemp(t => Math.min(100, t + 5));
  };

  const finish = () => {
    if (temp >= targetMin && temp <= targetMax) {
      onComplete(100); // Perfect score
    } else if (temp > targetMax) {
      onMistake(); // Overheated
      onComplete(50);
    } else {
      onMistake(); // Underheated
      onComplete(30);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 max-w-md w-full mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-display font-bold text-orange-500">Phase 1: Heating</h2>
        <p className="text-muted-foreground">Click <span className="text-foreground font-bold">STOKE</span> to keep the temperature in the <span className="text-orange-400 font-bold">GOLDEN ZONE</span>.</p>
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Difficulty: {difficulty}</div>
      </div>

      <div className="relative w-full h-64 bg-secondary/50 rounded-2xl border border-border overflow-hidden">
        {/* Target Zone Indicator */}
        <div 
          className="absolute left-0 right-0 bg-orange-500/20 border-y border-orange-500/50 z-10 transition-all"
          style={{ bottom: `${targetMin}%`, height: `${targetMax - targetMin}%` }}
        >
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono text-orange-300 font-bold">TARGET</span>
        </div>

        {/* Liquid Metal Fill */}
        <motion.div 
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-900 via-orange-600 to-yellow-300"
          animate={{ height: `${temp}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />
        
        {/* Bubbles effect */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay" />
      </div>

      <div className="flex gap-4 w-full">
        <Button 
          variant="outline" 
          className="flex-1 h-16 text-lg border-primary/20 hover:bg-primary/10"
          onClick={stoke}
        >
          <Flame className="mr-2 w-6 h-6 text-orange-500" /> STOKE
        </Button>
        <Button 
          className="flex-1 h-16 text-lg font-bold bg-orange-600 hover:bg-orange-500"
          onClick={finish}
        >
          NEXT PHASE <ArrowLeft className="ml-2 w-5 h-5 rotate-180" />
        </Button>
      </div>
    </div>
  );
}

// Stage 2: Hammering (Timing)
// Goal: Click when target aligns
function HammeringStage({ onComplete, onProgress, difficulty }: { onComplete: () => void, onProgress: (gain: number) => void, difficulty: number }) {
  const [hits, setHits] = useState(0);
  const requiredHits = 5 + Math.floor(difficulty / 20);
  const [targetPos, setTargetPos] = useState(50); // 0-100%
  const directionRef = useRef(1); // 1 or -1
  const speed = 1.5 + (difficulty / 100); // Scale marker speed
  const perfectZoneWidth = Math.max(2, 5 - (difficulty / 50));

  useEffect(() => {
    let animationId: number;
    
    const animate = () => {
      setTargetPos(prev => {
        let next = prev + (directionRef.current * speed);
        if (next >= 95) { directionRef.current = -1; next = 95; }
        if (next <= 5) { directionRef.current = 1; next = 5; }
        return next;
      });
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [speed]);

  const strike = () => {
    // Perfect hit zone centered at 50
    const diff = Math.abs(targetPos - 50);
    let quality = 0;
    
    if (diff < perfectZoneWidth) quality = 15; // Perfect hit
    else if (diff < perfectZoneWidth * 3) quality = 10; // Good hit
    else if (diff < perfectZoneWidth * 5) quality = 5; // Acceptable
    else quality = 2; // Poor but counts

    onProgress(quality);
    
    setHits(h => {
      const next = h + 1;
      if (next >= requiredHits) onComplete();
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-8 max-w-md w-full mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-display font-bold text-slate-300">Phase 2: Shaping</h2>
        <p className="text-muted-foreground">Strike when the marker aligns with the <span className="text-primary font-bold">CENTER</span>.</p>
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Difficulty: {difficulty}</div>
      </div>

      <div className="relative w-full h-24 bg-secondary/50 rounded-xl border-2 border-border overflow-hidden flex items-center justify-center">
        {/* Center Target */}
        <div 
          className="absolute bg-green-500/20 border-x-2 border-green-500/50 z-0" 
          style={{ width: `${perfectZoneWidth * 2}%`, height: '100%' }}
        />
        
        {/* Moving Marker */}
        <div 
          className="absolute top-0 bottom-0 w-4 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.8)] z-10"
          style={{ left: `${targetPos}%`, transform: 'translateX(-50%)' }}
        />
      </div>

      <div className="w-full">
        <div className="flex justify-between text-xs font-mono mb-1 text-muted-foreground">
          <span>PROGRESS</span>
          <span>{hits}/{requiredHits} HITS</span>
        </div>
        <Progress value={(hits / requiredHits) * 100} className="h-2" />
      </div>

      <Button 
        size="xl"
        variant="destructive"
        className="w-full h-24 text-2xl font-black tracking-widest active:scale-95 transition-transform"
        onClick={strike}
      >
        <Hammer className="mr-3 w-8 h-8" /> STRIKE!
      </Button>
    </div>
  );
}

// Stage 3: Quenching (Balance)
// Goal: Keep temperature in optimal zone while avoiding cooling too fast
function QuenchingStage({ onComplete, difficulty }: { onComplete: (score: number) => void, difficulty: number }) {
  const [temp, setTemp] = useState(100);
  const [isDipping, setIsDipping] = useState(false);
  const [totalCoolingTime, setTotalCoolingTime] = useState(0);
  const [steam, setSteam] = useState<{ id: number; x: number }[]>([]);
  const completedRef = useRef(false);
  
  const targetWidth = Math.max(10, 20 - (difficulty / 10));
  const targetMin = 20 + (difficulty / 10);
  const targetMax = targetMin + targetWidth;
  const coolingSpeed = 3 + (difficulty / 50);
  const reheatingSpeed = 1 + (difficulty / 100);
  const maxAllowedCoolingTime = Math.max(5, 15 - (difficulty / 10));

  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(t => {
        const change = isDipping ? -coolingSpeed : reheatingSpeed;
        const next = Math.max(0, Math.min(100, t + change));
        
        // Generate steam if dipping and hot
        if (isDipping && t > 40 && Math.random() > 0.7) {
          setSteam(s => [...s, { id: Date.now(), x: Math.random() * 60 + 20 }].slice(-10));
        }
        
        return next;
      });
      
      if (isDipping) {
        setTotalCoolingTime(c => c + 0.05);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [isDipping, coolingSpeed, reheatingSpeed]);

  useEffect(() => {
    const steamTimer = setInterval(() => {
      setSteam(s => s.slice(1));
    }, 1000);
    return () => clearInterval(steamTimer);
  }, []);

  const canFinish = temp >= targetMin && temp <= targetMax && !isDipping;

  const handleFinish = () => {
    if (!completedRef.current && canFinish) {
      completedRef.current = true;
      const penalty = totalCoolingTime > maxAllowedCoolingTime ? -30 : 0;
      const score = 100 + penalty;
      const bonus = score >= 90 ? 20 : score >= 70 ? 10 : 0;
      onComplete(bonus);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 max-w-md w-full mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-display font-bold text-blue-400">Phase 3: Quenching</h2>
        <p className="text-muted-foreground text-sm">
          Keep the blade in the <span className="text-green-400 font-bold">GREEN ZONE</span>. 
          Stability is key!
        </p>
      </div>

      <div className="relative w-full h-72 bg-slate-900 rounded-2xl border-4 border-slate-800 overflow-hidden shadow-2xl">
         {/* Water texture effect */}
         <div className="absolute inset-0 bg-blue-900/10 opacity-50 mix-blend-overlay" />
         
         {/* Target Zone */}
         <div 
           className="absolute left-0 right-0 bg-green-500/20 border-y-2 border-green-500/40 z-10"
           style={{ 
             bottom: `${targetMin}%`, 
             height: `${targetMax - targetMin}%` 
           }}
         >
           <div className="absolute inset-0 animate-pulse bg-green-500/5" />
           <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-green-400 font-bold tracking-widest">OPTIMAL TEMP</span>
         </div>

         {/* Steam Particles */}
         <AnimatePresence>
           {steam.map(s => (
             <motion.div
               key={s.id}
               initial={{ opacity: 0.8, y: 200, scale: 0.5 }}
               animate={{ opacity: 0, y: 0, scale: 2 }}
               exit={{ opacity: 0 }}
               className="absolute w-8 h-8 bg-white/40 rounded-full blur-xl"
               style={{ left: `${s.x}%` }}
             />
           ))}
         </AnimatePresence>
         
         {/* The Blade */}
         <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              className="w-12 rounded-t-full rounded-b-sm border-x border-t border-white/10"
              style={{ height: '75%', position: 'relative', top: isDipping ? '10%' : '0%' }}
              animate={{ 
                backgroundColor: `hsl(${200 - temp * 1.5}, 80%, ${50 + (100-temp)/4}%)`,
                boxShadow: `0 0 ${temp / 2}px ${temp > 40 ? 'rgba(249,115,22,0.6)' : 'rgba(59,130,246,0.6)'}`,
                y: isDipping ? 40 : 0
              }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none" />
            </motion.div>
         </div>
         
         {/* Water surface line */}
         <div className="absolute bottom-[20%] left-0 right-0 h-1 bg-blue-400/30 blur-sm z-20" />
         
         <div className="absolute top-6 left-0 right-0 text-center z-30">
           <span className="font-mono text-3xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
             {Math.round(temp)}°C
           </span>
         </div>
      </div>

      <div className="w-full space-y-6">
        {totalCoolingTime > maxAllowedCoolingTime && (
          <motion.div 
            initial={{ scale: 0.9 }}
            animate={{ scale: [0.9, 1.1, 1] }}
            className="text-xs font-bold text-destructive text-center flex items-center justify-center gap-2 bg-destructive/10 py-2 rounded-lg"
          >
            <AlertCircle className="w-4 h-4" /> FRAGILE STRUCTURE: OVERCOOLED
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Button 
            size="lg"
            className={cn(
              "h-20 text-xl font-black transition-all active:scale-95 border-b-4",
              isDipping 
                ? "bg-blue-800 border-blue-950 translate-y-1" 
                : "bg-blue-600 hover:bg-blue-500 border-blue-800 shadow-xl shadow-blue-500/20"
            )}
            onMouseDown={() => setIsDipping(true)}
            onMouseUp={() => setIsDipping(false)}
            onMouseLeave={() => setIsDipping(false)}
            onTouchStart={() => setIsDipping(true)}
            onTouchEnd={() => setIsDipping(false)}
          >
            <Droplets className={cn("mr-2 w-6 h-6", isDipping && "animate-bounce")} />
            {isDipping ? "DIPPING" : "DIP"}
          </Button>

          <Button 
            size="lg"
            variant="forge"
            disabled={!canFinish}
            onClick={handleFinish}
            className={cn(
              "h-20 text-xl font-black transition-all border-b-4",
              canFinish 
                ? "animate-pulse shadow-lg shadow-primary/40 border-primary-dark" 
                : "opacity-50 grayscale cursor-not-allowed"
            )}
          >
            <CheckCircle2 className="mr-2 w-6 h-6" /> FINISH
          </Button>
        </div>
      </div>
    </div>
  );
}

// --- MAIN PAGE COMPONENT ---

export default function ForgeSession() {
  const [, params] = useRoute("/forge/:id");
  const weaponId = params ? parseInt(params.id) : 0;
  const { data: state } = useWorkshopState();
  const { mutate: updateProgress } = useUpdateWeaponProgress();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Find the active weapon from state
  const weapon = state?.activeWeapon || (state?.recentWeapons.find(w => w.id === weaponId));

  const [currentStage, setCurrentStage] = useState<'heating' | 'hammering' | 'quenching' | 'finished'>(
    (weapon?.status as any) || 'heating'
  );

  // Sync stage with weapon status on load or update
  useEffect(() => {
    if (weapon && weapon.status !== 'finished' && weapon.status !== currentStage) {
      setCurrentStage(weapon.status as any);
    }
  }, [weapon?.id, weapon?.status]);

  if (!weapon) return <div className="p-10 text-center">Loading forge session...</div>;

  const handleStageComplete = (stageName: string, qualityBonus: number) => {
    // Determine next stage for transition
    let nextStage: 'heating' | 'hammering' | 'quenching' | 'finished' = 'heating';
    if (stageName === 'heating') nextStage = 'hammering';
    else if (stageName === 'hammering') nextStage = 'quenching';
    else if (stageName === 'quenching') nextStage = 'finished';

    updateProgress({
      id: weaponId,
      stage: nextStage,
      qualityGain: qualityBonus
    }, {
      onSuccess: () => {
        setCurrentStage(nextStage);
      }
    });
  };

  const handleProgress = (gain: number) => {
    updateProgress({
      id: weaponId,
      stage: currentStage,
      qualityGain: gain
    }, {
      onError: () => {
        toast({ title: "Miss!", variant: "destructive", duration: 500 });
      }
    });
  };

  if (currentStage === 'finished' || weapon.status === 'finished') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
        
        <motion.div 
          initial={{ scale: 0.5, opacity: 0, rotate: -5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="max-w-lg w-full bg-card border-2 border-primary/20 rounded-3xl p-10 text-center space-y-8 shadow-[0_0_50px_rgba(249,115,22,0.15)] relative z-10"
        >
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-28 h-28 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-primary/30 shadow-[0_0_20px_rgba(249,115,22,0.2)]"
          >
            <Trophy className="w-14 h-14 text-primary animate-bounce" />
          </motion.div>
          
          <div className="space-y-3">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-5xl font-display font-black text-foreground tracking-tighter"
            >
              WEAPON FORGED
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-2xl text-muted-foreground font-serif italic"
            >
              {weapon.name}
            </motion.p>
          </div>

          <div className="grid grid-cols-2 gap-6 py-8 border-y border-primary/10">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-1"
            >
              <div className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.2em]">FINAL QUALITY</div>
              <div className="text-5xl font-black text-primary drop-shadow-[0_0_10px_rgba(249,115,22,0.3)]">{weapon.quality}%</div>
              <div className="text-xs font-bold uppercase tracking-widest text-orange-400 mt-1">
                {weapon.quality >= 90 ? 'Legendary' : weapon.quality >= 70 ? 'Epic' : weapon.quality >= 50 ? 'Rare' : 'Common'}
              </div>
            </motion.div>
            
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="space-y-1 border-l border-primary/10 pl-6"
            >
              <div className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.2em]">ESTIMATED VALUE</div>
              <div className="text-5xl font-black text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">{weapon.value}</div>
              <div className="text-xs font-bold uppercase tracking-widest text-amber-600 mt-1 flex items-center justify-center gap-1">
                <Coins className="w-3 h-3" /> GOLD COINS
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <Button 
              size="xl" 
              className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 group relative overflow-hidden" 
              onClick={() => setLocation('/')}
            >
              <span className="relative z-10">Return to Workshop</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </Button>
          </motion.div>
        </motion.div>
        
        {/* Background Decorative Sparks */}
        <div className="absolute inset-0 pointer-events-none z-0">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary rounded-full"
              initial={{ 
                x: "50%", 
                y: "50%", 
                opacity: 0 
              }}
              animate={{ 
                x: `${50 + (Math.random() - 0.5) * 80}%`, 
                y: `${50 + (Math.random() - 0.5) * 80}%`, 
                opacity: [0, 1, 0],
                scale: [1, 2, 0]
              }}
              transition={{ 
                delay: 0.5 + Math.random() * 2, 
                duration: 2 + Math.random() * 2,
                repeat: Infinity 
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Bar */}
      <div className="h-16 border-b border-border bg-card/50 flex items-center px-4 justify-between">
        <Button variant="ghost" size="sm" onClick={() => setLocation('/')}>
          <ArrowLeft className="mr-2 w-4 h-4" /> Abandon
        </Button>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-muted-foreground font-mono">QUALITY</div>
            <div className={`font-bold text-lg ${weapon.quality > 80 ? 'text-primary' : 'text-foreground'}`}>
              {weapon.quality}%
            </div>
          </div>
          <div className="w-32">
            <Progress value={weapon.quality} className="h-2" />
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 container mx-auto flex items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {currentStage === 'heating' && (
            <motion.div 
              key="heating"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <HeatingStage 
                difficulty={state?.blueprints.find(b => b.id === weapon.blueprintId)?.baseDifficulty || 0}
                onComplete={(score) => handleStageComplete('heating', score >= 80 ? 15 : score >= 50 ? 5 : -5)} 
                onMistake={() => {}} 
              />
            </motion.div>
          )}

          {currentStage === 'hammering' && (
            <motion.div 
              key="hammering"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <HammeringStage 
                difficulty={state?.blueprints.find(b => b.id === weapon.blueprintId)?.baseDifficulty || 0}
                onProgress={handleProgress}
                onComplete={() => handleStageComplete('hammering', 0)} 
              />
            </motion.div>
          )}

          {currentStage === 'quenching' && (
            <motion.div 
              key="quenching"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <QuenchingStage 
                difficulty={state?.blueprints.find(b => b.id === weapon.blueprintId)?.baseDifficulty || 0}
                onComplete={(score) => handleStageComplete('quenching', score > 80 ? 20 : score > 50 ? 10 : 0)} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
