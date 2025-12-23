import { useEffect, useState, useRef, useMemo } from "react";
import { useRoute, useLocation } from "wouter";
import { useWorkshopState, useUpdateWeaponProgress } from "@/hooks/use-workshop";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Flame, 
  Hammer, 
  Droplets, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Trophy, 
  Coins,
  Sword as SwordIcon,
  Axe as AxeIcon,
  Shield as ShieldIcon,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// --- HELPERS ---

function WeaponVisual({ type, temp, isDipping }: { type: string, temp: number, isDipping: boolean }) {
  const color = `hsl(${200 - temp * 1.6}, 90%, ${50 + (100 - temp) / 3}%)`;
  const glow = temp > 35 ? (temp > 70 ? 'rgba(249,115,22,0.8)' : 'rgba(249,115,22,0.4)') : 'rgba(59,130,246,0.6)';
  
  const iconProps = {
    className: "w-32 h-32 transition-colors duration-300",
    style: { 
      color,
      filter: `drop-shadow(0 0 ${temp / 4}px ${glow})`,
    }
  };

  return (
    <motion.div 
      className="relative"
      animate={{ 
        y: isDipping ? 60 : 0,
        rotate: isDipping ? [0, -1, 1, 0] : 0,
        scale: isDipping ? 0.95 : 1
      }}
      transition={{ 
        y: { type: "spring", stiffness: 150, damping: 15 },
        rotate: { repeat: Infinity, duration: 0.15 }
      }}
    >
      {type === 'axe' && <AxeIcon {...iconProps} />}
      {type === 'dagger' && <SwordIcon {...iconProps} className={cn(iconProps.className, "rotate-180 scale-75")} />}
      {type === 'shield' && <ShieldIcon {...iconProps} />}
      {type === 'sword' && <SwordIcon {...iconProps} />}
      
      {/* Heat Haze / Bubbles */}
      {isDipping && temp > 30 && (
        <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 bg-white/60 rounded-full"
              animate={{ 
                y: [-20, -100], 
                x: [0, (i - 4) * 10],
                opacity: [1, 0],
                scale: [1, 2]
              }}
              transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.08 }}
              style={{ left: `${20 + Math.random() * 60}%` }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

// --- STAGE COMPONENTS ---

// Stage 1: Heating (Clicker)
// Goal: Raise temperature to target zone
function HeatingStage({ onComplete, onMistake, difficulty }: { onComplete: (score: number) => void, onMistake: () => void, difficulty: number }) {
  const [temp, setTemp] = useState(20);
  // Scale target zone based on difficulty - less aggressive
  const targetWidth = Math.max(6, 12 - (difficulty / 8));
  const targetMin = 75;
  const targetMax = targetMin + targetWidth;
  const coolingRate = 0.4 + (difficulty / 60);
  
  // Game loop for cooling
  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(t => Math.max(20, t - coolingRate));
    }, 100);
    return () => clearInterval(timer);
  }, [coolingRate]);

  const stoke = () => {
    setTemp(t => Math.min(100, t + 6));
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
        <h2 className="text-3xl font-display font-black text-orange-500 tracking-tighter uppercase">Phase 1: Heating</h2>
        <p className="text-muted-foreground text-sm">Raise the heat to the <span className="text-orange-400 font-bold">STRIKING ZONE</span>.</p>
      </div>

      <div className="relative w-full h-72 bg-slate-950 rounded-3xl border-4 border-slate-900 overflow-hidden shadow-2xl">
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-orange-950/10" />
        
        {/* Target Zone Indicator */}
        <div 
          className="absolute left-0 right-0 bg-orange-500/20 border-y-2 border-orange-500/50 z-10 transition-all"
          style={{ bottom: `${targetMin}%`, height: `${targetMax - targetMin}%` }}
        >
          <div className="absolute inset-0 animate-pulse bg-orange-500/10" />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-orange-200 font-black tracking-[0.2em]">STRIKE ZONE</span>
        </div>

        {/* Liquid Metal Fill */}
        <motion.div 
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-950 via-red-600 to-orange-400"
          animate={{ height: `${temp}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 25 }}
        >
           <div className="absolute top-0 left-0 right-0 h-4 bg-white/20 blur-sm" />
        </motion.div>
        
        {/* Bubbles / Heat effect */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay animate-pulse" />
      </div>

      <div className="flex gap-4 w-full">
        <Button 
          variant="outline" 
          className="flex-1 h-20 text-xl font-black border-orange-500/20 hover:bg-orange-500/10 border-b-4 active:translate-y-1"
          onClick={stoke}
        >
          <Flame className="mr-2 w-8 h-8 text-orange-500" /> STOKE
        </Button>
        <Button 
          className="flex-1 h-20 text-xl font-black bg-orange-600 hover:bg-orange-500 border-b-4 border-orange-800 active:translate-y-1"
          onClick={finish}
        >
          BEGIN <ArrowLeft className="ml-2 w-6 h-6 rotate-180" />
        </Button>
      </div>
    </div>
  );
}

// Stage 2: Hammering (Timing)
// Goal: Click when target aligns
function HammeringStage({ onComplete, onProgress, difficulty }: { onComplete: () => void, onProgress: (gain: number) => void, difficulty: number }) {
  const [hits, setHits] = useState(0);
  const requiredHits = 5 + Math.floor(difficulty / 10); // Slightly less hits
  const [targetPos, setTargetPos] = useState(50); // 0-100%
  const directionRef = useRef(1); // 1 or -1
  const speed = 2.2 + (difficulty / 10); // Less extreme scaling
  const perfectZoneWidth = Math.max(1.5, 5.5 - (difficulty / 12));
  const [isStriking, setIsStriking] = useState(false);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    let animationId: number;
    
    const animate = () => {
      setTargetPos(prev => {
        let next = prev + (directionRef.current * speed);
        if (next >= 98) { directionRef.current = -1; next = 98; }
        if (next <= 2) { directionRef.current = 1; next = 2; }
        return next;
      });
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [speed]);

  const strike = () => {
    setIsStriking(true);
    setTimeout(() => setIsStriking(false), 200);

    const diff = Math.abs(targetPos - 50);
    const isPerfect = diff < perfectZoneWidth;

    // Generate sparks
    const sparkCount = isPerfect ? 16 : 8;
    const newSparks = Array.from({ length: sparkCount }).map((_, i) => ({
      id: Date.now() + i,
      x: (Math.random() - 0.5) * 80,
      y: (Math.random() - 0.5) * 80
    }));
    setSparks(prev => [...prev, ...newSparks].slice(-40));

    let quality = 0;
    if (diff < perfectZoneWidth) quality = 25; 
    else if (diff < perfectZoneWidth * 2.5) quality = 15;
    else if (diff < perfectZoneWidth * 4) quality = 8;
    else quality = 2;

    onProgress(quality);
    
    setHits(h => {
      const next = h + 1;
      if (next >= requiredHits) onComplete();
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-12 max-w-md w-full mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-black text-slate-200 tracking-tighter uppercase">Phase 2: Shaping</h2>
        <p className="text-muted-foreground text-sm">Strike the center. Speed: <span className="text-primary font-bold">{(speed).toFixed(1)}x</span></p>
      </div>

      <motion.div 
        animate={{ 
          x: isStriking ? [-10, 10, -8, 8, -5, 5, 0] : 0,
          rotate: isStriking ? [-1.5, 1.5, -1, 0] : 0
        }}
        transition={{ duration: 0.25 }}
        className="relative w-full h-36 flex items-center justify-center bg-slate-950/50 rounded-3xl border-2 border-white/5 p-4"
      >
        {/* The Anvil Track */}
        <div className="absolute w-[90%] h-6 bg-slate-900 rounded-full border-2 border-slate-800 overflow-hidden inner-shadow">
           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent animate-pulse" />
        </div>

        {/* Center Target with Glow */}
        <div 
          className="absolute bg-primary/20 border-x-4 border-primary/60 z-0 shadow-[0_0_40px_rgba(249,115,22,0.5)]" 
          style={{ width: `${perfectZoneWidth * 2}%`, height: '90%' }}
        >
           <div className="absolute inset-0 animate-pulse bg-primary/10" />
        </div>
        
        {/* Moving Marker */}
        <motion.div 
          className="absolute top-0 bottom-0 w-10 bg-white shadow-[0_0_50px_rgba(255,255,255,1)] z-10 rounded-full flex items-center justify-center"
          style={{ left: `${targetPos}%`, transform: 'translateX(-50%)', height: '100%' }}
        >
          <div className="w-2 h-2/3 bg-primary/80 rounded-full" />
        </motion.div>

        {/* Hammer Strike Animation */}
        <AnimatePresence>
          {isStriking && (
            <motion.div
              initial={{ opacity: 1, scale: 0.1, y: -150, rotate: -60 }}
              animate={{ opacity: 0, scale: 3, y: 0, rotate: 0 }}
              className="absolute pointer-events-none z-20"
            >
              <Hammer className="w-32 h-32 text-white fill-white drop-shadow-[0_0_30px_rgba(255,255,255,0.9)]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spark Particles */}
        {sparks.map(spark => (
          <motion.div
            key={spark.id}
            initial={{ opacity: 1, x: 0, y: 0, scale: 1.5 }}
            animate={{ 
              opacity: 0, 
              x: spark.x * 10, 
              y: spark.y * 10,
              scale: 0
            }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute w-2 h-2 bg-yellow-400 rounded-full pointer-events-none shadow-[0_0_15px_rgba(250,204,21,1)]"
            style={{ left: '50%', top: '50%' }}
          />
        ))}
      </motion.div>

      <div className="w-full space-y-3">
        <div className="flex justify-between text-[10px] font-mono font-black tracking-[0.3em] text-muted-foreground uppercase">
          <span>Integrity</span>
          <span>{hits}/{requiredHits} Strikes</span>
        </div>
        <div className="h-6 bg-slate-950 rounded-full border-2 border-white/5 p-1.5 shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-red-600 to-primary rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]"
            initial={{ width: 0 }}
            animate={{ width: `${(hits / requiredHits) * 100}%` }}
          />
        </div>
      </div>

      <Button 
        size="xl"
        variant="destructive"
        className="w-full h-28 text-3xl font-black tracking-[0.2em] active:scale-90 transition-transform bg-gradient-to-b from-red-600 to-red-800 border-b-[12px] border-red-950 shadow-2xl hover:brightness-110"
        onClick={strike}
      >
        <Zap className="mr-4 w-10 h-10 animate-pulse text-yellow-300" /> STRIKE!
      </Button>
    </div>
  );
}

// Stage 3: Quenching (Balance)
// Goal: Keep temperature in optimal zone while avoiding cooling too fast
function QuenchingStage({ onComplete, difficulty, weaponType }: { onComplete: (score: number) => void, difficulty: number, weaponType: string }) {
  const [temp, setTemp] = useState(100);
  const [isDipping, setIsDipping] = useState(false);
  const [totalCoolingTime, setTotalCoolingTime] = useState(0);
  const [steam, setSteam] = useState<{ id: number; x: number; scale: number; opacity: number }[]>([]);
  const completedRef = useRef(false);
  
  const targetWidth = Math.max(6, 16 - (difficulty / 6));
  const targetMin = 15 + (difficulty / 10);
  const targetMax = targetMin + targetWidth;
  const coolingSpeed = 3.5 + (difficulty / 15); 
  const reheatingSpeed = 1.4 + (difficulty / 50);
  const maxAllowedCoolingTime = Math.max(3.5, 11 - (difficulty / 8));

  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(t => {
        const change = isDipping ? -coolingSpeed : reheatingSpeed;
        const next = Math.max(0, Math.min(100, t + change));
        if (isDipping && t > 35) {
          const count = Math.floor(Math.random() * 5) + 3;
          const newSteam = Array.from({ length: count }).map(() => ({
            id: Math.random(),
            x: Math.random() * 80 + 10,
            scale: Math.random() * 3 + 0.7,
            opacity: Math.random() * 0.7 + 0.4
          }));
          setSteam(s => [...s, ...newSteam].slice(-60));
        }
        return next;
      });
      if (isDipping) setTotalCoolingTime(c => c + 0.05);
    }, 50);
    return () => clearInterval(timer);
  }, [isDipping, coolingSpeed, reheatingSpeed]);

  useEffect(() => {
    const steamTimer = setInterval(() => setSteam(s => s.slice(8)), 300);
    return () => clearInterval(steamTimer);
  }, []);

  const canFinish = temp >= targetMin && temp <= targetMax && !isDipping;
  const isPerfect = canFinish && Math.abs(temp - (targetMin + targetWidth / 2)) < 2;
  const inZone = temp >= targetMin && temp <= targetMax;

  const handleFinish = () => {
    if (!completedRef.current && canFinish) {
      completedRef.current = true;
      const penalty = totalCoolingTime > maxAllowedCoolingTime ? -30 : 0;
      const score = 100 + penalty;
      onComplete(score >= 90 ? 25 : score >= 70 ? 12 : 0);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 max-w-md w-full mx-auto">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-display font-black text-blue-400 tracking-tighter uppercase">Phase 3: Quenching</h2>
        <div className="space-y-1">
          <p className="text-muted-foreground text-sm">Hold DIP to cool the <span className="font-black capitalize">{weaponType}</span> down.</p>
          <p className="text-[11px] text-blue-300 font-mono uppercase tracking-widest">Target: {Math.round(targetMin)}° - {Math.round(targetMax)}°C</p>
        </div>
      </div>

      <div className="relative w-full h-96 bg-gradient-to-b from-slate-950 to-blue-950 rounded-3xl border-4 border-blue-900 overflow-hidden shadow-[0_0_80px_rgba(59,130,246,0.2)]">
         {/* Water gradient background */}
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(30,144,255,0.2),transparent)]" />
         <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(15,23,42,0.3),rgba(15,23,42,0.1))]" />
         
         {/* Temperature indicator bar on left */}
         <div className="absolute left-4 top-4 bottom-4 w-3 bg-slate-900 rounded-full border border-blue-500/30 z-5">
           <motion.div
             className="absolute left-0 right-0 bg-gradient-to-t from-orange-500 via-red-500 to-transparent rounded-full"
             animate={{ height: `${temp}%` }}
             transition={{ type: "spring", stiffness: 100, damping: 20 }}
           />
           <div className="absolute -right-12 text-[10px] font-mono text-blue-300 font-black top-1/2 -translate-y-1/2">{Math.round(temp)}°</div>
         </div>

         {/* Zone background - positioned correctly to match temperature scale */}
         <motion.div 
           className="absolute left-0 right-0 transition-all duration-300 z-0 border-y-2"
           style={{ 
             bottom: `${targetMin}%`, 
             height: `${targetMax - targetMin}%`,
             backgroundColor: inZone ? 'rgba(34, 197, 94, 0.20)' : 'rgba(34, 197, 94, 0.08)',
             borderColor: inZone ? 'rgba(74, 222, 128, 1)' : 'rgba(74, 222, 128, 0.5)',
             boxShadow: inZone ? '0 0 30px rgba(74, 222, 128, 0.4)' : 'none'
           }}
         >
           <div className="absolute inset-0" style={{ backgroundColor: inZone ? 'rgba(74, 222, 128, 0.15)' : 'rgba(74, 222, 128, 0.05)' }} />
           <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[11px] font-black text-green-300 uppercase tracking-widest">TARGET ZONE</span>
         </motion.div>

         {/* Bucket Visual - Shows cooling action */}
         <motion.div 
           className="absolute bottom-8 left-1/2 -translate-x-1/2 z-25 pointer-events-none"
           animate={{ y: isDipping ? [0, -15, 0] : 0, scaleY: isDipping ? [1, 0.8, 1] : 1 }}
           transition={{ repeat: isDipping ? Infinity : 0, duration: isDipping ? 0.4 : 0 }}
         >
           {/* Bucket container */}
           <div className="relative w-16 h-14 bg-gradient-to-b from-blue-400 to-blue-600 rounded-b-lg border-2 border-blue-500/60 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
             {/* Bucket handle */}
             <div className="absolute -top-4 left-2 right-2 h-8 border-2 border-blue-400 rounded-t-3xl" />
             {/* Water ripple inside */}
             {isDipping && (
               <motion.div 
                 className="absolute inset-0 bg-blue-300/40 opacity-60"
                 animate={{ scale: [1, 1.1, 1] }}
                 transition={{ repeat: Infinity, duration: 0.3 }}
               />
             )}
           </div>
           {/* Water drops falling */}
           {isDipping && (
             <>
               {[0, 1, 2].map((i) => (
                 <motion.div
                   key={`drop-${i}`}
                   className="absolute w-1.5 h-1.5 bg-blue-300 rounded-full pointer-events-none"
                   initial={{ y: -5, opacity: 1 }}
                   animate={{ y: 40, opacity: 0 }}
                   transition={{ delay: i * 0.15, duration: 0.6, repeat: Infinity }}
                   style={{ left: `${25 + i * 20}%` }}
                 />
               ))}
             </>
           )}
         </motion.div>

         {/* Dynamic Weapon Visual with better positioning */}
         <div className="absolute inset-0 flex items-center justify-center z-20 pt-8">
            <div className="text-center space-y-3">
              <WeaponVisual type={weaponType} temp={temp} isDipping={isDipping} />
              {inZone && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-xs font-black text-green-300 uppercase tracking-widest">
                  {isPerfect ? "✦ PERFECT TEMP ✦" : "STABILIZING..."}
                </motion.div>
              )}
            </div>
         </div>

         {/* Enhanced Steam Particles */}
         <AnimatePresence>
           {steam.map(s => (
             <motion.div
               key={s.id}
               initial={{ opacity: s.opacity, y: 250, x: 0, scale: s.scale * 0.3 }}
               animate={{ opacity: 0, y: -50, x: (Math.random() - 0.5) * 100, scale: s.scale * 2.5 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.8, ease: "easeOut" }}
               className="absolute w-20 h-20 bg-gradient-to-t from-white/20 to-transparent rounded-full blur-3xl pointer-events-none"
               style={{ left: `${s.x}%`, zIndex: 40 }}
             />
           ))}
         </AnimatePresence>
         
         {/* Water ripple lines */}
         <div className="absolute bottom-20 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />
         <div className="absolute bottom-12 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-300/20 to-transparent" />
         
         {/* Large temperature display */}
         <div className="absolute top-6 right-6 text-center z-50 pointer-events-none">
           <span className="font-mono text-5xl font-black text-white drop-shadow-[0_0_30px_rgba(59,130,246,0.8)]">
             {Math.round(temp)}°
           </span>
           <div className="text-[9px] font-mono text-blue-300 uppercase tracking-[0.2em] mt-1">Celsius</div>
         </div>
      </div>

      <div className="w-full space-y-4">
        <div className="flex items-center gap-2 justify-center text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          <div className={cn("w-2 h-2 rounded-full", inZone ? "bg-green-500 animate-pulse" : "bg-slate-700")} />
          <span>{inZone ? "IN SAFE ZONE" : "ADJUST TEMPERATURE"}</span>
        </div>

        {totalCoolingTime > maxAllowedCoolingTime && (
          <motion.div 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-xs font-black text-white text-center flex items-center justify-center gap-2 bg-red-600/80 py-2.5 rounded-2xl border-2 border-red-400 shadow-lg"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> Overcooling damage detected
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Button 
            size="xl"
            className={cn(
              "h-20 text-lg font-black transition-all active:scale-95 border-b-[10px] shadow-lg",
              isDipping 
                ? "bg-gradient-to-b from-blue-700 to-blue-900 border-blue-950 translate-y-1 shadow-blue-500/50" 
                : "bg-gradient-to-b from-blue-600 to-blue-700 border-blue-800 hover:from-blue-500 hover:to-blue-600"
            )}
            onMouseDown={() => setIsDipping(true)}
            onMouseUp={() => setIsDipping(false)}
            onMouseLeave={() => setIsDipping(false)}
            onTouchStart={() => setIsDipping(true)}
            onTouchEnd={() => setIsDipping(false)}
            data-testid="button-dip"
          >
            <Droplets className={cn("mr-2 w-6 h-6", isDipping && "animate-bounce")} />
            {isDipping ? "COOLING" : "DIP"}
          </Button>

          <Button 
            size="xl"
            variant="forge"
            disabled={!canFinish}
            onClick={handleFinish}
            className={cn(
              "h-20 text-lg font-black transition-all border-b-[10px] shadow-lg",
              canFinish 
                ? "bg-gradient-to-b from-green-600 to-green-800 border-green-900 animate-pulse shadow-green-500/30 hover:brightness-120" 
                : "bg-slate-700 border-slate-800 opacity-40 cursor-not-allowed grayscale"
            )}
            data-testid="button-finish-quench"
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
  const blueprint = useMemo(() => state?.blueprints.find(b => b.id === weapon?.blueprintId), [state, weapon]);

  const [currentStage, setCurrentStage] = useState<'heating' | 'hammering' | 'quenching' | 'finished'>(
    (weapon?.status as any) || 'heating'
  );

  // Sync stage with weapon status on load or update
  useEffect(() => {
    if (weapon && weapon.status !== 'finished' && weapon.status !== currentStage) {
      setCurrentStage(weapon.status as any);
    } else if (weapon?.status === 'finished') {
      setCurrentStage('finished');
    }
  }, [weapon?.id, weapon?.status, weapon?.id]);

  // Guard against accessing finished weapons or non-existent weapons
  if (!weapon) return <div className="p-10 text-center">Loading forge session...</div>;
  if (weapon.status === 'finished' && currentStage !== 'finished') return <div className="p-10 text-center">Redirecting...</div>;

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
                difficulty={blueprint?.baseDifficulty || 0}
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
                difficulty={blueprint?.baseDifficulty || 0}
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
                difficulty={blueprint?.baseDifficulty || 0}
                weaponType={blueprint?.type || 'sword'}
                onComplete={(score) => handleStageComplete('quenching', score > 80 ? 20 : score > 50 ? 10 : 0)} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
