import { createFileRoute, redirect } from '@tanstack/react-router';

// The homepage is the canonical analyzer. Keeping a second copy of the same
// tool would split search signals and make score-version changes drift.
export const Route = createFileRoute('/face-rating-calculator')({
  beforeLoad: () => {
    throw redirect({ to: '/', statusCode: 308 });
  },
});
