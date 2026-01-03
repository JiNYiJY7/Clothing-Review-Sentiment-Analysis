
import { Review, Sentiment, DatasetSummary } from '../types';

class DataStore {
  private reviews: Review[] = [];
  private isLoaded: boolean = false;
  private summary: DatasetSummary | null = null;

  public async uploadCSV(file: File): Promise<DatasetSummary> {
    const text = await file.text();
    const rows = text.split('\n');
    const headers = rows[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    const parsedReviews: Review[] = [];
    let missingText = 0;

    // Index mapping (Dynamic based on headers)
    const idx = {
      text: headers.findIndex(h => h.toLowerCase().includes('review text')),
      rating: headers.findIndex(h => h.toLowerCase().includes('rating')),
      title: headers.findIndex(h => h.toLowerCase().includes('title')),
      rec: headers.findIndex(h => h.toLowerCase().includes('recommended')),
      age: headers.findIndex(h => h.toLowerCase().includes('age')),
      dept: headers.findIndex(h => h.toLowerCase().includes('department')),
      class: headers.findIndex(h => h.toLowerCase().includes('class')),
      div: headers.findIndex(h => h.toLowerCase().includes('division')),
      pos: headers.findIndex(h => h.toLowerCase().includes('positive feedback'))
    };

    for (let i = 1; i < rows.length; i++) {
      if (!rows[i].trim()) continue;
      
      // Basic CSV splitter (handles simple commas, doesn't handle nested commas perfectly but good enough for this demo)
      const cols = this.splitCsvRow(rows[i]);
      
      const rating = parseInt(cols[idx.rating]) || 0;
      const reviewText = cols[idx.text] ? cols[idx.text].trim().replace(/"/g, '') : '';

      if (!reviewText) {
        missingText++;
        continue;
      }

      let sentiment = Sentiment.NEUTRAL;
      if (rating <= 2) sentiment = Sentiment.NEGATIVE;
      else if (rating >= 4) sentiment = Sentiment.POSITIVE;

      parsedReviews.push({
        id: `review-${i}`,
        title: cols[idx.title]?.replace(/"/g, '') || 'No Title',
        text: reviewText,
        rating,
        sentiment,
        recommended: cols[idx.rec] === '1',
        age: parseInt(cols[idx.age]) || 0,
        division: cols[idx.div] || 'N/A',
        department: cols[idx.dept] || 'N/A',
        className: cols[idx.class] || 'N/A',
        positiveFeedbackCount: parseInt(cols[idx.pos]) || 0
      });
    }

    this.reviews = parsedReviews;
    this.isLoaded = true;

    // Calculate Summary
    const counts = {
      [Sentiment.POSITIVE]: parsedReviews.filter(r => r.sentiment === Sentiment.POSITIVE).length,
      [Sentiment.NEUTRAL]: parsedReviews.filter(r => r.sentiment === Sentiment.NEUTRAL).length,
      [Sentiment.NEGATIVE]: parsedReviews.filter(r => r.sentiment === Sentiment.NEGATIVE).length,
      [Sentiment.ALL]: parsedReviews.length
    };

    const percentages = {
      [Sentiment.POSITIVE]: (counts[Sentiment.POSITIVE] / parsedReviews.length) * 100,
      [Sentiment.NEUTRAL]: (counts[Sentiment.NEUTRAL] / parsedReviews.length) * 100,
      [Sentiment.NEGATIVE]: (counts[Sentiment.NEGATIVE] / parsedReviews.length) * 100,
      [Sentiment.ALL]: 100
    };

    this.summary = {
      rowCount: parsedReviews.length,
      columns: headers,
      missingReviewText: missingText,
      sentimentCounts: counts,
      sentimentPercentages: percentages
    };

    return this.summary;
  }

  private splitCsvRow(row: string): string[] {
    // Regex to handle commas within quotes
    const matches = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
    return matches || row.split(',');
  }

  public getReviews(sentiment?: Sentiment, query?: string, limit: number = 20): Review[] {
    let filtered = this.reviews;

    if (sentiment && sentiment !== Sentiment.ALL) {
      filtered = filtered.filter(r => r.sentiment === sentiment);
    }

    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(r => 
        r.text.toLowerCase().includes(q) || 
        r.title.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    }

    return filtered.slice(0, limit);
  }

  public getSummary(): DatasetSummary | null {
    return this.summary;
  }

  public getIsLoaded(): boolean {
    return this.isLoaded;
  }
}

export const dataStore = new DataStore();
