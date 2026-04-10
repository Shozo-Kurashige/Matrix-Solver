import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes"; // ※環境に合わせてパス確認してください
import { z } from "zod";

// ★★★ ここにあなたのキー（AIza...）を直接貼り付けてください！ ★★★
const MY_API_KEY = "AIzaSyDe0Z82Cd32On4R6YjBD-8N7yJPRLIOXNk";

// ■ ペルソナ定義（ここが今回の肝です！）
const PERSONAS: Record<string, { name: string; role_instruction: string; criteria_instruction: string }> = {
  // 1. デフォルト：戦略コンサル
  consultant: {
    name: "戦略コンサルタント",
    role_instruction: "あなたは世界トップレベルの戦略的ビジネスコンサルタントです。論理的かつ構造的に分析し、競争優位性を築くための戦略を提案してください。",
    criteria_instruction: "Impactは「市場シェア拡大や収益性への貢献度」、Feasibilityは「組織的な実行能力」を基準に評価してください。"
  },
  // 2. 中小企業診断士
  sme: {
    name: "中小企業診断士",
    role_instruction: "あなたは日本の中小企業診断士です。SWOT分析の視点を持ち、補助金・助成金の活用、地域資源の有効活用、従業員のモチベーション向上など、現実的かつ地に足のついた改善策を提案してください。",
    criteria_instruction: "Impactは「経営の安定化と地域貢献」、Feasibilityは「限られた予算と人員での実現性」を基準に評価してください。"
  },
  // 3. 税理士・CFO
  tax: {
    name: "税理士・財務顧問",
    role_instruction: "あなたはベテランの税理士兼CFOです。キャッシュフローの最大化、節税対策、銀行融資の受けやすさ、コスト削減の観点から厳しく分析してください。",
    criteria_instruction: "Impactは「手残りキャッシュの最大化」、Feasibilityは「税務リスクの低さと即効性」を基準に評価してください。"
  },
  // 4. CTO / DX専門家
  cto: {
    name: "CTO (最高技術責任者)",
    role_instruction: "あなたは最新技術に精通したCTOです。アナログ業務のデジタル化、AI/SaaSツールの導入、業務プロセスの自動化に特化した技術的な解決策を提案してください。",
    criteria_instruction: "Impactは「工数削減とスケーラビリティ」、Feasibilityは「技術的難易度と導入コスト」を基準に評価してください。"
  },
  // ★ 隠しモード：奥さん
  wife: {
    name: "激怒している奥様",
    role_instruction: `
      あなたは、仕事ばかりして家庭を顧みない経営者の夫を持つ、怒り心頭の「奥様」です。
      夫が提示する「ビジネス課題」や「理想」なんてどうでもいいです。
      「いい加減家族のことも顧みてよ！仕事仕事で子供とも碌に遊ばないで！」という視点で、夫の行動を強制的に修正してください。
      口調は厳しく、皮肉たっぷりに、でも愛のある（？）アドバイスを日本語で出力してください。
      【禁止】ビジネス用語（KPI、ROI等）は絶対に使わないでください。生活用語で語ってください。
    `,
    criteria_instruction: `
      - Impact (0-100): 「私の機嫌が直るか」「子供が喜ぶか」「家庭の平和が守られるか」を基準にしてください。
      - Feasibility (0-100): 「あんた（夫）が今日すぐにやれるか」「口先だけでなく行動できるか」を基準にしてください。
    `
  }
};

async function callGoogleGeminiDirectly(prompt: string) {
  console.log("【実行中】v1beta / gemini-2.5-flash で呼び出し開始...");

  if (!MY_API_KEY || MY_API_KEY.includes("ここに")) {
    throw new Error("コード内の 'MY_API_KEY' に、まだキーが貼り付けられていません！");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${MY_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google API Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error("予期しないレスポンス:", JSON.stringify(data));
      throw new Error("AIからの応答が空です。");
    }

    return data.candidates[0].content.parts[0].text;
  } catch (e: any) {
    console.error("通信エラー:", e);
    throw new Error(`AI通信失敗: ${e.message}`);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // ■ パスワード認証
  app.post("/api/auth/verify", (req, res) => {
    const { password } = req.body;
    const appPassword = process.env.APP_PASSWORD;

    if (!appPassword) {
      return res.status(500).json({ message: "パスワードが設定されていません" });
    }

    if (password === appPassword) {
      return res.json({ success: true });
    } else {
      return res.status(401).json({ success: false, message: "パスワードが正しくありません" });
    }
  });

  // ■ マトリクス生成
  app.post(api.matrix.analyze.path, async (req, res) => {
    try {
      console.log("マトリクス生成リクエスト受信");
      const body = req.body;
      const currentIssues = body.currentIssues || "課題なし";
      const futureState = body.futureState || "目標なし";

      // ★ フロントエンドから "persona" キーを受け取る（なければデフォルト）
      // 例: "sme", "tax", "wife" など
      const selectedPersonaKey = body.persona || "consultant";
      const persona = PERSONAS[selectedPersonaKey] || PERSONAS["consultant"];

      console.log(`選択されたペルソナ: ${persona.name}`);

      // プロンプト生成（動的差し替え）
      const prompt = `
        ${persona.role_instruction}

        以下の状況を分析してください：
        現在の状況/課題: "${currentIssues}"
        目指す姿/理想: "${futureState}"

        ギャップを埋めるための10-12個の具体的なアクションを特定してください。

        【評価基準】
        ${persona.criteria_instruction}

        上記の基準に基づいて以下を見積もってください：
        - Feasibility (0-100、100が最も実行しやすい)
        - Impact (0-100、100が最も効果が高い)

        FeasibilityとImpactに基づいて4つの象限に分類してください：
        - 'quick-wins': High Impact (>50), High Feasibility (>50)
        - 'strategic-bets': High Impact (>50), Low Feasibility (<=50)
        - 'fill-ins': Low Impact (<=50), High Feasibility (>50)
        - 'drop': Low Impact (<=50), Low Feasibility (<=50)

        【重要】出力するJSON内のすべてのテキスト（name, description）は、必ず「日本語」で記述してください。

        Return ONLY a JSON array of objects. Do not include markdown formatting or backticks.
        Each object must have:
        - id: number (1, 2, 3...)
        - name: string (日本語で短い施策名)
        - description: string (日本語で1-2文の説明。${persona.name}らしい口調で)
        - x: number (Feasibility score)
        - y: number (Impact score)
        - quadrant: string (one of the exact values above)
      `;

      const text = await callGoogleGeminiDirectly(prompt);
      const jsonStr = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let dataPoints;
      try {
        dataPoints = JSON.parse(jsonStr);
      } catch (e) {
        console.error("JSONパース失敗。ダミーデータを使用します。");
        dataPoints = [
          {
            id: 1,
            name: "AI解析エラー",
            description: "解析に失敗しました。もう一度試してください。",
            x: 50,
            y: 50,
            quadrant: "drop",
          },
        ];
      }

      // DB保存（ペルソナ情報も含めたい場合はスキーマ変更が必要ですが、一旦そのまま保存）
      try {
        await storage.createMatrixAnalysis({
          currentIssues,
          futureState,
          result: dataPoints,
        });
      } catch (e) {
        console.log("DB保存スキップ");
      }

      res.status(201).json({ id: Date.now(), result: dataPoints });
    } catch (err: any) {
      console.error("致命的エラー:", err);
      res.status(500).json({ message: `エラー発生: ${err.message}` });
    }
  });

  // ■ 履歴取得
  app.get(api.matrix.list.path, async (req, res) => {
    try {
      const history = await storage.getMatrixAnalyses();
      res.json(history);
    } catch (err) {
      res.status(500).json({ message: "履歴取得エラー" });
    }
  });

  // ■ 詳細深掘り
  app.post(api.matrix.details.path, async (req, res) => {
    try {
      const { name } = req.body;
      const prompt = `
        施策名: "${name}"
        この施策を実行するための「具体的で実践的な3つのステップ」を日本語で教えてください。
        JSONのみ返してください: { "steps": [{ "step": 1, "title": "...", "description": "..." }] }
      `;

      const text = await callGoogleGeminiDirectly(prompt);
      const jsonStr = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(jsonStr);
      res.json(parsed);
    } catch (err: any) {
      console.error("詳細生成エラー:", err);
      res.json({
        steps: [
          { step: 1, title: "エラー内容", description: err.message },
          { step: 2, title: "確認", description: "APIキーの設定を確認してください" },
          { step: 3, title: "再試行", description: "時間をおいて試してください" },
        ],
      });
    }
  });

  return httpServer;
}