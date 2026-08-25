import type { Product } from './queries';

export interface AdvisorAnswer {
  [key: string]: string | string[];
}

export interface RecommendationResult {
  product: Product;
  score: number;
  matchedTags: string[];
  explanation: string;
}

export function getSelectedTags(answers: AdvisorAnswer): string[] {
  const tags: string[] = [];
  for (const value of Object.values(answers)) {
    if (Array.isArray(value)) {
      tags.push(...value);
    } else if (typeof value === 'string') {
      tags.push(value);
    }
  }
  return tags;
}

export function computeScore(product: Product, selectedTags: string[]): { score: number; matchedTags: string[] } {
  const productTags = product.advisorTags || [];
  const matchedTags = productTags.filter(tag =>
    selectedTags.some(selected => selected.toLowerCase() === tag.toLowerCase())
  );
  return {
    score: matchedTags.length,
    matchedTags,
  };
}

export function generateExplanation(matchedTags: string[], locale: 'lt' | 'en'): string {
  if (matchedTags.length === 0) {
    return locale === 'lt'
      ? 'Pagal jūsų atsakymus nerasta tikslių atitikmenų.'
      : 'No exact matches found based on your answers.';
  }
  if (locale === 'lt') {
    return `Atitinka: ${matchedTags.join(', ')}`;
  }
  return `Matches: ${matchedTags.join(', ')}`;
}

export function getRecommendations(
  products: Product[],
  answers: AdvisorAnswer,
  locale: 'lt' | 'en',
  limit = 3
): RecommendationResult[] {
  const selectedTags = getSelectedTags(answers);

  const scored = products.map(product => {
    const { score, matchedTags } = computeScore(product, selectedTags);
    return {
      product,
      score,
      matchedTags,
      explanation: generateExplanation(matchedTags, locale),
    };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}
