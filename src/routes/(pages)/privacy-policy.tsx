import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/(pages)/privacy-policy')({
  beforeLoad: () => {
    throw redirect({ to: '/privacy', statusCode: 308 });
  },
});
