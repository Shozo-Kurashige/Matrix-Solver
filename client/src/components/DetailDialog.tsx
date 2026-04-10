import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { type MatrixDataPoint } from "@shared/schema";
import { api } from "@shared/routes";
import { cn } from "@/lib/utils";

interface DetailDialogProps {
  item: MatrixDataPoint | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Step {
  step: number;
  title: string;
  description: string;
}

export function DetailDialog({ item, open, onOpenChange }: DetailDialogProps) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && item) {
      console.log("[DetailDialog] Dialog opened for item:", item.name);
      fetchDetails();
    } else if (!open) {
      setSteps([]);
      setError(null);
    }
  }, [open, item]);

  const fetchDetails = async () => {
    if (!item) return;
    
    console.log("[DetailDialog] Fetching details for:", item.name);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(api.matrix.details.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          description: item.description,
          quadrant: item.quadrant,
          impact: item.y,
          feasibility: item.x,
        }),
        credentials: "include",
      });

      console.log("[DetailDialog] Response status:", res.status);

      if (!res.ok) throw new Error("Failed to fetch details");

      const data = await res.json();
      console.log("[DetailDialog] Response data:", data);
      setSteps(data.steps || []);
    } catch (err) {
      console.error("[DetailDialog] Error:", err);
      setError("詳細の取得に失敗しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const getQuadrantLabel = (quadrant: string) => {
    switch (quadrant) {
      case "quick-wins": return "Quick Win";
      case "strategic-bets": return "Strategic Bet";
      case "fill-ins": return "Fill-in";
      default: return "Drop";
    }
  };

  const getQuadrantColor = (quadrant: string) => {
    switch (quadrant) {
      case "quick-wins": return "bg-emerald-900/40 text-emerald-300 border-emerald-700/50";
      case "strategic-bets": return "bg-purple-900/40 text-purple-300 border-purple-700/50";
      case "fill-ins": return "bg-amber-900/40 text-amber-300 border-amber-700/50";
      default: return "bg-slate-800/60 text-slate-300 border-slate-600/50";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-display flex items-center gap-3">
            {item?.name}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="flex flex-col gap-3 pt-2">
              {item && (
                <>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={cn("border", getQuadrantColor(item.quadrant))}>
                      {getQuadrantLabel(item.quadrant)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Impact: {item.y}% | Feasibility: {item.x}%
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] mt-4">
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-primary" />
              具体的な実行ステップ
            </h4>
            
            {loading ? (
              <div className="flex items-center gap-3 p-4 rounded-lg border border-border bg-background/50">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">具体的な手順をAIが思考中...</span>
                </div>
              </div>
            ) : error ? (
              <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm">
                {error}
              </div>
            ) : steps.length > 0 ? (
              steps.map((step) => (
                <div
                  key={step.step}
                  className="p-4 rounded-lg border border-border bg-background/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                      {step.step}
                    </div>
                    <div className="flex-1">
                      <h5 className="font-semibold text-foreground mb-1">{step.title}</h5>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-lg border border-border bg-background/50 text-center text-muted-foreground">
                ステップを読み込み中...
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
