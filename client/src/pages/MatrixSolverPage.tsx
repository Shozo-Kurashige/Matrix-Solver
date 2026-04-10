import { useState, useEffect } from "react";
import { useAnalyzeMatrix } from "@/hooks/use-matrix";
import {
  useLocalHistory,
  type LocalHistoryItem,
} from "@/hooks/use-local-history";
import { MatrixChart } from "@/components/MatrixChart";
import { ActionItemsList } from "@/components/ActionItemsList";
import { HistorySidebar } from "@/components/HistorySidebar";
import { DetailDialog } from "@/components/DetailDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles, ArrowRight, Loader2, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { type MatrixDataPoint } from "@shared/schema";

export default function MatrixSolverPage() {
  const [currentIssues, setCurrentIssues] = useState("");
  const [futureState, setFutureState] = useState("");
  // ★変更点1：ペルソナ選択用のStateを追加
  const [persona, setPersona] = useState("consultant");

  const [lastResult, setLastResult] = useState<MatrixDataPoint[] | null>(null);
  const [selectedItem, setSelectedItem] = useState<MatrixDataPoint | null>(
    null,
  );
  const [detailOpen, setDetailOpen] = useState(false);

  const { history, saveAnalysis, deleteItem, clearHistory } = useLocalHistory();
  const analyzeMutation = useAnalyzeMatrix();

  const handleAnalyze = async () => {
    if (!currentIssues.trim() || !futureState.trim()) return;

    try {
      const response = await analyzeMutation.mutateAsync({
        currentIssues,
        futureState,
        // ★変更点2：APIにペルソナ情報を渡す
        persona,
      });
      const result = response.result as unknown as MatrixDataPoint[];
      setLastResult(result);

      saveAnalysis({
        currentIssues,
        futureState,
        result,
      });
    } catch (error) {
      console.error("Analysis failed", error);
    }
  };

  const handleReset = () => {
    setLastResult(null);
    setCurrentIssues("");
    setFutureState("");
    // personaはリセットせずそのままでOK
  };

  const handleHistorySelect = (item: LocalHistoryItem) => {
    setCurrentIssues(item.currentIssues);
    setFutureState(item.futureState);
    setLastResult(item.result);
  };

  const handleItemClick = (item: MatrixDataPoint) => {
    setSelectedItem(item);
    setDetailOpen(true);
  };

  const isFormValid = currentIssues.length > 10 && futureState.length > 10;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="fixed top-4 right-4 z-50">
        <HistorySidebar
          history={history}
          onSelect={handleHistorySelect}
          onDelete={deleteItem}
          onClear={clearHistory}
        />
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              Matrix Solver
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              ビジネス課題を実行可能な戦略に変換します。
              AIが入力を分析し、インパクトと実現可能性で施策を優先順位付けします。
            </p>
          </div>
          {lastResult && (
            <Button
              variant="outline"
              onClick={handleReset}
              className="gap-2"
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4" /> 最初からやり直す
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  コンテキストを定義
                </CardTitle>
                <CardDescription>
                  現在の状況と目指す姿を記述してください。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* ★変更点3：アドバイザー選択ドロップダウンを追加 */}
                <div className="space-y-3">
                  <Label
                    htmlFor="persona-select"
                    className="text-sm font-semibold text-foreground/80"
                  >
                    アドバイザーを選択（視点）
                  </Label>
                  <select
                    id="persona-select"
                    value={persona}
                    onChange={(e) => setPersona(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="consultant">
                      🦁 戦略コンサルタント (王道)
                    </option>
                    <option value="sme">🏢 中小企業診断士 (現実的)</option>
                    <option value="tax">💰 税理士・CFO (金勘定)</option>
                    <option value="cto">💻 CTO・DX専門家 (技術)</option>
                    <option value="wife">👹 奥様 (激怒モード)</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <Label
                    htmlFor="current-issues"
                    className="text-sm font-semibold text-foreground/80"
                  >
                    現状の課題・ボトルネック
                  </Label>
                  <Textarea
                    id="current-issues"
                    data-testid="input-current-issues"
                    placeholder="例: 売上が低下している、顧客離れが進んでいる、手作業のオンボーディングプロセス..."
                    className="min-h-[140px] resize-none bg-background border-input focus:ring-2 focus:ring-primary/20 transition-all"
                    value={currentIssues}
                    onChange={(e) => setCurrentIssues(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {currentIssues.length} 文字
                  </p>
                </div>

                <div className="space-y-3">
                  <Label
                    htmlFor="future-state"
                    className="text-sm font-semibold text-foreground/80"
                  >
                    あるべき姿・目標
                  </Label>
                  <Textarea
                    id="future-state"
                    data-testid="input-future-state"
                    placeholder="例: 売上20%アップ、離脱率5%以下、セルフサービスのオンボーディング..."
                    className="min-h-[140px] resize-none bg-background border-input focus:ring-2 focus:ring-primary/20 transition-all"
                    value={futureState}
                    onChange={(e) => setFutureState(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {futureState.length} 文字
                  </p>
                </div>

                <Button
                  onClick={handleAnalyze}
                  disabled={!isFormValid || analyzeMutation.isPending}
                  data-testid="button-analyze"
                  className="w-full h-12 text-lg font-semibold shadow-lg transition-all hover:-translate-y-0.5"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      分析中...
                    </>
                  ) : (
                    <>
                      マトリクスを生成 <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>

                {analyzeMutation.isError && (
                  <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
                    エラーが発生しました。もう一度お試しください。
                  </div>
                )}
              </CardContent>
            </Card>

            {!lastResult && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-6">
                  <h4 className="font-semibold text-primary mb-2">
                    より良い結果を得るためのヒント
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    具体的な指標を含めてください。「売上を上げる」ではなく「Q4のオーガニック経由の売上を20%増加させる」のように記述すると効果的です。
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-8">
            {lastResult ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
              >
                <Card className="border-border shadow-lg overflow-hidden">
                  <CardHeader className="bg-card border-b border-border">
                    <CardTitle>Business Impact / Feasibility Matrix</CardTitle>
                    <CardDescription>
                      提案された戦略施策の分布図
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 md:p-8 bg-background/50">
                    <MatrixChart data={lastResult} />
                  </CardContent>
                </Card>

                <ActionItemsList
                  data={lastResult}
                  onItemClick={handleItemClick}
                />
              </motion.div>
            ) : (
              <div className="h-full min-h-[500px] flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/30">
                <div className="text-center max-w-md px-4">
                  <div className="w-16 h-16 bg-card rounded-2xl shadow-lg border border-border flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-primary/60" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    分析準備完了
                  </h3>
                  <p className="text-muted-foreground">
                    左側のフォームに現状の課題と目標を入力して、戦略優先順位マトリクスを生成してください。
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <DetailDialog
        item={selectedItem}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
