import { dataStore } from "./dataStore";
import { Sentiment, ChatMessage } from "../types";
import { intentsData } from "../intents";

type Intent = {
  tag: string;
  patterns?: string[];
  responses: string[];
  redirect?: string;
};

export class ChatbotService {
  public static async processMessage(content: string): Promise<Partial<ChatMessage>> {
    const message = this.normalize(content);
    const isDataLoaded = dataStore.getIsLoaded();

    // -----------------------------
    // 1) Data-aware intents first
    // -----------------------------
    if (this.matchesAny(message, ["negative", "bad", "unhappy"]) && this.matchesAny(message, ["show", "list", "give"])) {
      if (!isDataLoaded) return this.requireUploadResponse();

      const samples = dataStore.getReviews(Sentiment.NEGATIVE, undefined, 5);
      return {
        role: "bot",
        intent: "ShowNegativeReviews",
        content: "I found several negative reviews in your dataset. Here are 5 samples (Rating 1-2).",
        data: {
          reviews: samples,
          meta: {
            total_matched: dataStore.getSummary()?.sentimentCounts.negative || 0,
            shown: samples.length
          }
        },
        redirect: "/reviews?sentiment=negative"
      };
    }

    if (this.matchesAny(message, ["positive", "good", "happy"]) && this.matchesAny(message, ["show", "list", "give"])) {
      if (!isDataLoaded) return this.requireUploadResponse();

      const samples = dataStore.getReviews(Sentiment.POSITIVE, undefined, 5);
      return {
        role: "bot",
        intent: "ShowPositiveReviews",
        content: "Here are some of the most positive reviews from your customers (Rating 4-5).",
        data: {
          reviews: samples,
          meta: {
            total_matched: dataStore.getSummary()?.sentimentCounts.positive || 0,
            shown: samples.length
          }
        },
        redirect: "/reviews?sentiment=positive"
      };
    }

    if (this.matchesAny(message, ["neutral", "average", "okay"]) && this.matchesAny(message, ["show", "list", "give"])) {
      if (!isDataLoaded) return this.requireUploadResponse();

      const samples = dataStore.getReviews(Sentiment.NEUTRAL, undefined, 5);
      return {
        role: "bot",
        intent: "ShowNeutralReviews",
        content: "I've pulled 5 neutral reviews for you (Rating 3).",
        data: {
          reviews: samples,
          meta: {
            total_matched: dataStore.getSummary()?.sentimentCounts.neutral || 0,
            shown: samples.length
          }
        },
        redirect: "/reviews?sentiment=neutral"
      };
    }

    if (this.matchesAny(message, ["how many", "count", "number of"]) && message.includes("negative")) {
      if (!isDataLoaded) return this.requireUploadResponse();
      const count = dataStore.getSummary()?.sentimentCounts.negative || 0;
      return { role: "bot", content: `There are exactly ${count} negative reviews in this dataset.`, redirect: "/dashboard" };
    }

    if (this.matchesAny(message, ["how many", "count", "number of"]) && message.includes("positive")) {
      if (!isDataLoaded) return this.requireUploadResponse();
      const count = dataStore.getSummary()?.sentimentCounts.positive || 0;
      return { role: "bot", content: `The dataset contains ${count} positive reviews.`, redirect: "/dashboard" };
    }

    if (this.matchesAny(message, ["search", "find", "keyword", "look for", "about"])) {
      if (!isDataLoaded) return this.requireUploadResponse();

      // Extract potential keyword (very simple heuristic)
      const words = message.split(" ");
      const searchIdx = words.findIndex((w) => ["search", "find", "keyword", "about"].includes(w));
      const keyword = words.slice(searchIdx + 1).join(" ").trim();

      if (!keyword || keyword.length < 2) {
        return {
          role: "bot",
          content: "What specific topic would you like me to find in the reviews (e.g., 'size', 'delivery', 'fabric')?"
        };
      }

      const samples = dataStore.getReviews(undefined, keyword, 5);
      return {
        role: "bot",
        intent: "SearchByKeyword",
        content: `I searched for "${keyword}" and found ${samples.length} sample results.`,
        data: {
          reviews: samples,
          meta: {
            total_matched: samples.length,
            shown: samples.length
          }
        },
        redirect: `/reviews?q=${encodeURIComponent(keyword)}`
      };
    }

    if (this.matchesAny(message, ["distribution", "stats", "breakdown", "percentages"])) {
      if (!isDataLoaded) return this.requireUploadResponse();
      const s = dataStore.getSummary();

      return {
        role: "bot",
        content:
          `Sentiment Breakdown:\n` +
          `- Positive: ${s?.sentimentPercentages.positive.toFixed(1)}%\n` +
          `- Neutral: ${s?.sentimentPercentages.neutral.toFixed(1)}%\n` +
          `- Negative: ${s?.sentimentPercentages.negative.toFixed(1)}%`,
        redirect: "/dashboard"
      };
    }

    // ---------------------------------------
    // 2) General intent matching (robust)
    //    - Exact match first
    //    - Fuzzy match second
    //    - Fallback always last
    // ---------------------------------------
    const intents: Intent[] = (intentsData?.intents ?? []) as Intent[];

    const isDev = this.isDevMode();
    const dbg = (...args: any[]) => {
      if (isDev) console.log("[intent-debug]", ...args);
    };

    dbg("loaded tags:", intents.map((i) => i.tag));
    dbg("ExplainSentiment exists:", intents.some((i) => (i.tag || "").toLowerCase() === "explainsentiment"));
    dbg("raw message:", content, "=> normalized:", message);

    // 2.1 Exact match (normalized equality)
    for (const intent of intents) {
      if ((intent.tag || "").toLowerCase() === "fallback") continue;

      const patterns = intent.patterns ?? [];
      for (const p of patterns) {
        if (this.normalize(p) === message) {
          dbg("EXACT hit:", intent.tag, "pattern:", p);

          const response = this.pickRandomResponse(intent.responses);
          return {
            role: "bot",
            intent: intent.tag,
            content: response,
            redirect: this.getRedirectForTag(intent.tag),
            confidence: 0.98
          };
        }
      }
    }

    // 2.2 Fuzzy match (token overlap + contains bonus)
    let bestIntent: Intent | null = null;
    let bestScore = 0;
    let bestPattern = "";

    for (const intent of intents) {
      if ((intent.tag || "").toLowerCase() === "fallback") continue;

      const patterns = intent.patterns ?? [];
      for (const p of patterns) {
        const pn = this.normalize(p);
        if (!pn) continue;

        const contains = message.includes(pn) || pn.includes(message);
        const score = Math.max(this.tokenScore(message, pn), contains ? 0.75 : 0);

        if (score > bestScore) {
          bestScore = score;
          bestIntent = intent;
          bestPattern = p;
        }
      }
    }

    dbg("best fuzzy:", bestIntent?.tag, "score:", bestScore, "pattern:", bestPattern);

    const THRESHOLD = 0.45;
    if (bestIntent && bestScore >= THRESHOLD) {
      const response = this.pickRandomResponse(bestIntent.responses);
      return {
        role: "bot",
        intent: bestIntent.tag,
        content: response,
        redirect: this.getRedirectForTag(bestIntent.tag),
        confidence: Math.max(0.6, bestScore)
      };
    }

    // -----------------------------
    // 3) Fallback (always last)
    // -----------------------------
    return {
      role: "bot",
      intent: "Fallback",
      content:
        "I'm not sure I understand. I can help you analyze sentiment, list reviews, or count specific ratings if you upload a CSV file!",
      confidence: 0.1
    };
  }

  // -----------------------------
  // Helpers
  // -----------------------------
  private static matchesAny(str: string, keywords: string[]): boolean {
    return keywords.some((k) => str.includes(k));
  }

  private static requireUploadResponse(): Partial<ChatMessage> {
    return {
      role: "bot",
      content: "Please upload the CSV dataset first so I can query the real-time data for you!",
      redirect: "/upload"
    };
  }

  private static getRedirectForTag(tag: string): string {
    if (tag === "UploadCSV") return "/upload";
    if (tag === "Dashboard") return "/dashboard";
    if (tag === "DatasetInfo") return "/dataset";
    if (tag === "Help") return "/help";
    return "";
  }

  private static pickRandomResponse(responses: string[]): string {
    if (!responses || responses.length === 0) return "OK.";
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private static isDevMode(): boolean {
    try {
      return (import.meta as any)?.env?.DEV === true;
    } catch {
      return false;
    }
  }

  private static normalize(text: string): string {
    const s = (text ?? "").toLowerCase().trim();
    try {
      // Unicode-safe: keep letters/numbers/spaces only
      return s
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
    } catch {
      // Fallback if unicode property escapes are not supported
      return s
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }
  }

  private static tokenScore(a: string, b: string): number {
    const A = new Set(a.split(" ").filter(Boolean));
    const B = new Set(b.split(" ").filter(Boolean));
    if (A.size === 0 || B.size === 0) return 0;

    let hit = 0;
    for (const t of A) if (B.has(t)) hit++;

    return hit / Math.max(A.size, B.size);
  }
}
