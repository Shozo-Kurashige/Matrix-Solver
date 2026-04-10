import { type MatrixDataPoint } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Clock, XCircle, Download, ChevronRight } from "lucide-react";
import { exportToCSV } from "@/lib/csv-export";

interface ActionItemsListProps {
  data: MatrixDataPoint[];
  onItemClick?: (item: MatrixDataPoint) => void;
}

export function ActionItemsList({ data, onItemClick }: ActionItemsListProps) {
  const sortedData = [...data].sort((a, b) => b.y - a.y);

  const getQuadrantInfo = (quadrant: string) => {
    switch (quadrant) {
      case "quick-wins":
        return { 
          color: "bg-emerald-900/40 text-emerald-300 border-emerald-700/50",
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          label: "Quick Win"
        };
      case "strategic-bets":
        return { 
          color: "bg-purple-900/40 text-purple-300 border-purple-700/50", 
          icon: <AlertCircle className="w-4 h-4 text-purple-400" />,
          label: "Strategic Bet"
        };
      case "fill-ins":
        return { 
          color: "bg-amber-900/40 text-amber-300 border-amber-700/50", 
          icon: <Clock className="w-4 h-4 text-amber-400" />,
          label: "Fill-in"
        };
      default:
        return { 
          color: "bg-slate-800/60 text-slate-300 border-slate-600/50", 
          icon: <XCircle className="w-4 h-4 text-slate-400" />,
          label: "Drop"
        };
    }
  };

  if (data.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h3 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
          推奨アクションリスト
          <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs font-normal">
            インパクト順
          </Badge>
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportToCSV(data)}
          className="gap-2"
          data-testid="button-export-csv"
        >
          <Download className="w-4 h-4" />
          CSVでダウンロード
        </Button>
      </div>
      
      <div className="grid grid-cols-1 gap-3">
        {sortedData.map((item, index) => {
          const info = getQuadrantInfo(item.quadrant);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className={cn(
                  "p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                  "hover:shadow-lg transition-all border-l-4 bg-card cursor-pointer group",
                  "hover:bg-card/80"
                )}
                style={{ borderLeftColor: item.quadrant === 'quick-wins' ? '#10b981' : item.quadrant === 'strategic-bets' ? '#a855f7' : item.quadrant === 'fill-ins' ? '#f59e0b' : '#64748b' }}
                onClick={() => {
                  console.log("[ActionItemsList] Clicked item:", item.name, item);
                  onItemClick?.(item);
                }}
                data-testid={`action-item-${item.id}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-base text-foreground">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>Impact: {item.y}%</span>
                    <div className="w-px h-3 bg-border" />
                    <span>Feasibility: {item.x}%</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium", info.color)}>
                    {info.icon}
                    {info.label}
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
      
      <p className="text-xs text-muted-foreground text-center mt-4">
        各項目をクリックすると具体的な実行手順を確認できます
      </p>
    </div>
  );
}
