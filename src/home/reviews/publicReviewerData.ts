import { businesses, sampleReviews } from '../data/mock';
import type { Business } from '../types';

type SampleReview = (typeof sampleReviews)[number];

export type DemoReviewerReview = Omit<SampleReview, 'business'> & {
  business: Business;
  publishedAt: string | null;
  experienceDate: string | null;
  verificationStatus: 'verified' | 'unverified' | null;
  updates: Array<{ date: string; body: string }> | null;
};

export interface DemoReviewerProfile {
  id: string;
  name: string;
  initials: string;
  city: string | null;
  country: string | null;
  memberSince: string | null;
  verifiedReviewCount: number | null;
  helpfulVotesReceived: number | null;
  reviews: DemoReviewerReview[];
}

export const demoReviewerProfiles: DemoReviewerProfile[] = sampleReviews.flatMap(review => {
  const business = businesses.find(item => item.name === review.business);
  if (!business) return [];
  return [{
    id: review.reviewerId,
    name: review.name,
    initials: review.initials,
    city: null,
    country: null,
    memberSince: null,
    verifiedReviewCount: null,
    helpfulVotesReceived: null,
    reviews: [{ ...review, business, publishedAt: null, experienceDate: null, verificationStatus: null, updates: null }]
  }];
});
