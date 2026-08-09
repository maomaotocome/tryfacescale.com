import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';

const STATIC_PAGES: { path: string; title: string; description: string }[] = [
  {
    path: '',
    title: 'Free PSL Test and Face Scale Calculator',
    description:
      'Private PSL estimate range with an auditable geometry breakdown',
  },
  {
    path: '/psl-scale',
    title: 'PSL Scale Guide',
    description:
      '1–8 tiers, mapping, limitations and responsible interpretation',
  },
  {
    path: '/psl-rating',
    title: 'PSL Rating Guide',
    description: 'Rating meaning, dimensions, ranges, accuracy and privacy',
  },
  {
    path: '/psl-score',
    title: 'PSL Score Guide',
    description: '1–8 score ranges, confidence and geometry-score differences',
  },
  {
    path: '/psl-test',
    title: 'Free PSL Test Guide',
    description: 'Test workflow, photo protocol, results, accuracy and safety',
  },
  {
    path: '/psl-calculator',
    title: 'PSL Calculator Guide',
    description:
      'Calculator inputs, formulas, comparisons and local processing',
  },
  {
    path: '/psl-scale-woman',
    title: 'PSL Scale for Women',
    description: 'Female PSL terminology, limitations and responsible use',
  },
  {
    path: '/methodology',
    title: 'Methodology',
    description:
      'Published formulas, parameters, validation tests, versions and limits',
  },
  {
    path: '/privacy',
    title: 'Privacy',
    description: 'Local processing and data handling',
  },
  {
    path: '/about',
    title: 'About',
    description: 'Purpose and editorial principles',
  },
  {
    path: '/terms',
    title: 'Terms',
    description: 'Terms of use and disclaimers',
  },
];

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { app_url, app_name, app_description } = envConfigs;

        const lines: string[] = [
          `# ${app_name}`,
          '',
          `> ${app_description}`,
          '',
          '## Pages',
          '',
          ...STATIC_PAGES.map(
            (p) => `- [${p.title}](${app_url}${p.path}): ${p.description}`
          ),
        ];

        lines.push('');

        return new Response(lines.join('\n'), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      },
    },
  },
});
