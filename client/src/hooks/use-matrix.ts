import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// 履歴取得用のフック
export function useMatrixHistory() {
  return useQuery({
    queryKey: [api.matrix.list.path],
    queryFn: async () => {
      const res = await fetch(api.matrix.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch matrix history");
      return api.matrix.list.responses[200].parse(await res.json());
    },
  });
}

// 分析実行用のフック
export function useAnalyzeMatrix() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    // ★ persona を受け取れるように型定義を追加
    mutationFn: async (data: {
      currentIssues: string;
      futureState: string;
      persona?: string;
    }) => {
      const res = await fetch(api.matrix.analyze.path, {
        method: api.matrix.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data), // ←ここで persona も一緒に送られます
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Analysis failed");
      }

      return api.matrix.analyze.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.matrix.list.path] });
      toast({
        title: "分析完了！",
        description: "戦略マトリクスが生成されました。",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "分析失敗...",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
