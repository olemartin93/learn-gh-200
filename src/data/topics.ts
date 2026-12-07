import type { Topic, TopicId } from './types';

/**
 * Study topics, grouped after the skill areas measured by exam GH-200.
 * Microsoft updates the exact domain names and weights from time to time:
 * always confirm the current list in the official study guide (see Reference page).
 */
export const TOPICS: readonly Topic[] = [
  {
    id: 'workflows',
    title: 'Author & manage workflows',
    short: 'Workflows',
    emoji: '⚙️',
    description: 'Triggers, jobs, steps, expressions, contexts, variables, matrices, artifacts, caching and environments.',
  },
  {
    id: 'consume',
    title: 'Consume & troubleshoot workflows',
    short: 'Consume',
    emoji: '🔍',
    description: 'Reading runs and logs, debugging, re-running, reusable workflows, templates and Marketplace actions.',
  },
  {
    id: 'actions',
    title: 'Author & maintain actions',
    short: 'Actions',
    emoji: '🧩',
    description: 'JavaScript, Docker and composite actions, action.yml metadata, workflow commands, versioning and publishing.',
  },
  {
    id: 'enterprise',
    title: 'Manage Actions in the enterprise',
    short: 'Enterprise',
    emoji: '🏢',
    description: 'Policies, sharing across an organization, runners, runner groups, labels and retention.',
  },
  {
    id: 'security',
    title: 'Secure your automation',
    short: 'Security',
    emoji: '🔒',
    description: 'Secrets, GITHUB_TOKEN permissions, OIDC, pinning actions, script injection and pull_request_target.',
  },
];

export function topicById(id: TopicId): Topic {
  const topic = TOPICS.find((t) => t.id === id);
  if (!topic) throw new Error(`Unknown topic: ${id}`);
  return topic;
}
