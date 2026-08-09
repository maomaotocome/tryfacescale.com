import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/(pages)/terms-of-service')({
  beforeLoad: () => {
    throw redirect({ to: '/terms', statusCode: 308 });
  },
});
