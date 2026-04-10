import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Trash2, Clock } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { type LocalHistoryItem } from "@/hooks/use-local-history";
import { cn } from "@/lib/utils";

interface HistorySidebarProps {
  history: LocalHistoryItem[];
  onSelect: (item: LocalHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function HistorySidebar({ history, onSelect, onDelete, onClear }: HistorySidebarProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="bg-card/80 backdrop-blur shadow-lg gap-2 border-border" data-testid="button-history">
          <History className="w-4 h-4" /> 履歴
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] bg-card border-border">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <History className="w-5 h-5" />
              分析履歴
            </span>
            {history.length > 0 && (
              <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground hover:text-destructive" data-testid="button-clear-history">
                <Trash2 className="w-4 h-4 mr-1" /> 全削除
              </Button>
            )}
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-100px)] mt-6 pr-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mb-4 opacity-50" />
              <p>履歴がありません</p>
              <p className="text-sm">分析を実行すると自動保存されます</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "p-4 rounded-lg border border-border bg-background/50 cursor-pointer",
                    "hover:bg-background/80 hover:border-primary/30 transition-all group"
                  )}
                  onClick={() => onSelect(item)}
                  data-testid={`history-item-${item.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground line-clamp-2 mb-1">
                        {item.currentIssues.substring(0, 80)}...
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        目標: {item.futureState.substring(0, 50)}...
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {format(new Date(item.createdAt), 'yyyy/MM/dd HH:mm', { locale: ja })}
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          {item.result.length} 件
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      data-testid={`button-delete-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
