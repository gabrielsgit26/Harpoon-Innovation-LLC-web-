export type ReviewTemplate = {
  name: string;
  role: string;
  rating: number;
  message: string;
};

// Public testimonials must come from real, approved submissions.
// Keep this list empty rather than displaying placeholder or invented reviews.
export const reviewTemplates: ReviewTemplate[] = [];
