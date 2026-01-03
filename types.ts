
export enum Sentiment {
  POSITIVE = 'positive',
  NEUTRAL = 'neutral',
  NEGATIVE = 'negative',
  ALL = 'all'
}

export interface Review {
  id: string;
  title: string;
  text: string;
  rating: number;
  sentiment: Sentiment;
  recommended: boolean;
  age: number;
  division: string;
  department: string;
  className: string;
  positiveFeedbackCount: number;
}

export interface DatasetSummary {
  rowCount: number;
  columns: string[];
  missingReviewText: number;
  sentimentCounts: Record<Sentiment, number>;
  sentimentPercentages: Record<Sentiment, number>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  intent?: string;
  confidence?: number;
  redirect?: string;
  data?: {
    reviews?: Partial<Review>[];
    meta?: {
      total_matched: number;
      shown: number;
    };
  };
  timestamp: number;
}

export interface Intent {
  tag: string;
  patterns: string[];
  responses: string[];
}
