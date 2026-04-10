import { motion, AnimatePresence } from "framer-motion";
import { type MatrixDataPoint } from "@shared/schema";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface MatrixChartProps {
  data: MatrixDataPoint[];
  className?: string;
}

export function MatrixChart({ data, className }: MatrixChartProps) {
  const quadrants = [
    {
      label: "Strategic Bets",
      desc: "High Impact, Low Feasibility",
      position: "top-0 left-0",
      bg: "bg-purple-900/30 border-b border-r border-purple-700/40",
      text: "text-purple-300",
      type: "strategic-bets"
    },
    {
      label: "Quick Wins",
      desc: "High Impact, High Feasibility",
      position: "top-0 right-0",
      bg: "bg-emerald-900/30 border-b border-l border-emerald-700/40",
      text: "text-emerald-300",
      type: "quick-wins"
    },
    {
      label: "Drop",
      desc: "Low Impact, Low Feasibility",
      position: "bottom-0 left-0",
      bg: "bg-slate-800/40 border-t border-r border-slate-600/40",
      text: "text-slate-400",
      type: "drop"
    },
    {
      label: "Fill-ins",
      desc: "Low Impact, High Feasibility",
      position: "bottom-0 right-0",
      bg: "bg-amber-900/30 border-t border-l border-amber-700/40",
      text: "text-amber-300",
      type: "fill-ins"
    },
  ];

  return (
    <div className={cn("relative aspect-square w-full max-w-2xl mx-auto rounded-xl overflow-hidden shadow-xl border border-border bg-card", className)}>
      
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
        {quadrants.map((q) => (
          <div key={q.label} className={cn("relative p-4 flex flex-col justify-start", q.bg)}>
            <div className={cn("font-display font-semibold text-xs sm:text-sm uppercase tracking-wide", q.text)}>
              {q.label}
            </div>
          </div>
        ))}
      </div>

      <div className="absolute left-4 bottom-4 top-4 w-px bg-transparent z-10 pointer-events-none flex flex-col justify-between text-xs font-medium text-muted-foreground py-8">
        <span>High</span>
        <span className="text-center -rotate-90 origin-center w-28 -ml-14">Business Impact</span>
        <span>Low</span>
      </div>
      <div className="absolute left-4 right-4 bottom-4 h-px bg-transparent z-10 pointer-events-none flex justify-between text-xs font-medium text-muted-foreground px-8">
        <span>Low</span>
        <span>Feasibility</span>
        <span>High</span>
      </div>

      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 border-l border-primary/20" />
        <div className="absolute left-0 right-0 top-1/2 h-0.5 border-t border-primary/20" />
      </div>

      <div className="absolute inset-8 z-20">
        <TooltipProvider>
          <AnimatePresence>
            {data.map((point) => (
              <Tooltip key={point.id}>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", damping: 12, stiffness: 200, delay: point.id * 0.05 }}
                    className={cn(
                      "absolute w-4 h-4 sm:w-6 sm:h-6 -ml-2 -mt-2 sm:-ml-3 sm:-mt-3 rounded-full border-2 border-background shadow-lg cursor-pointer hover:z-50 hover:scale-125 transition-transform flex items-center justify-center text-[8px] font-bold text-white",
                      point.quadrant === "quick-wins" && "bg-emerald-500",
                      point.quadrant === "strategic-bets" && "bg-purple-500",
                      point.quadrant === "fill-ins" && "bg-amber-500",
                      point.quadrant === "drop" && "bg-slate-500",
                    )}
                    style={{
                      left: `${point.x}%`,
                      bottom: `${point.y}%`,
                    }}
                  >
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[200px] text-center p-3">
                  <p className="font-semibold text-sm mb-1">{point.name}</p>
                  <div className="flex gap-2 text-xs text-muted-foreground justify-center">
                    <span>Impact: {point.y}%</span>
                    <span>Feasibility: {point.x}%</span>
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
          </AnimatePresence>
        </TooltipProvider>
      </div>
    </div>
  );
}
