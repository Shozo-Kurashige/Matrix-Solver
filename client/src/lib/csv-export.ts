import { type MatrixDataPoint } from "@shared/schema";

export function exportToCSV(data: MatrixDataPoint[], filename: string = "matrix-analysis") {
  const headers = ["ID", "Name", "Description", "Quadrant", "Impact (%)", "Feasibility (%)"];
  
  const quadrantLabels: Record<string, string> = {
    "quick-wins": "Quick Win",
    "strategic-bets": "Strategic Bet",
    "fill-ins": "Fill-in",
    "drop": "Drop",
  };

  const rows = data.map((item) => [
    item.id,
    `"${item.name.replace(/"/g, '""')}"`,
    `"${(item.description || "").replace(/"/g, '""')}"`,
    quadrantLabels[item.quadrant] || item.quadrant,
    item.y,
    item.x,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
