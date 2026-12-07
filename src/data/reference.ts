import { S } from './sources';
import type { ReferenceSection } from './types';

export const REFERENCE: readonly ReferenceSection[] = [
  {
    title: 'Time limits',
    items: [
      { label: 'Job on GitHub-hosted runner', value: '6 hours', source: S.limits },
      { label: 'Job on self-hosted runner', value: '5 days', source: S.limits },
      { label: 'Self-hosted job queue time', value: '24 hours', source: S.limits },
      { label: 'Workflow run (incl. waiting)', value: '35 days', source: S.limits },
      { label: 'Environment approval wait', value: '30 days', source: S.limits },
      { label: 'Default timeout-minutes', value: '360', source: S.workflowSyntax },
      { label: 'Re-run window', value: '30 days after the initial run', source: S.rerun },
      { label: 'Shortest cron interval', value: 'Every 5 minutes', source: S.events },
      { label: 'Public repo schedule auto-disable', value: '60 days without activity', source: S.events },
      { label: 'GITHUB_TOKEN lifetime', value: 'Until job ends (max 24 h refresh)', source: S.githubToken },
    ],
  },
  {
    title: 'Size & count limits',
    items: [
      { label: 'Matrix jobs per run', value: '256', source: S.limits },
      { label: 'Re-runs per workflow run', value: '50', source: S.limits },
      { label: 'Workflow file size', value: '500 KB', source: S.limits },
      { label: 'Reusable workflow nesting (GitHub.com)', value: '10 levels, 50 unique per file', source: S.reusableRef },
      { label: 'Reusable workflow nesting (GHES)', value: '4 levels, 20 unique per file', source: S.reusableRef },
      { label: 'Secret size', value: '48 KB', source: S.secretsRef },
      { label: 'Secrets count', value: '1,000 org · 100 repo · 100 environment', source: S.secretsRef },
      { label: 'Variable size', value: '48 KB', source: S.variables },
      { label: 'Variables count', value: '1,000 org · 500 repo · 100 environment', source: S.variables },
      { label: 'Environment required reviewers', value: 'Up to 6 (1 approval needed)', source: S.environments },
      { label: 'Environment wait timer', value: '1–43,200 minutes', source: S.environments },
      { label: 'Runners per runner group', value: '10,000', source: S.limits },
      { label: 'GITHUB_TOKEN API rate limit', value: '1,000 req/h per repo (15,000 for GHEC resources)', source: S.limits },
    ],
  },
  {
    title: 'Storage & retention',
    items: [
      { label: 'Cache size per repository (default)', value: '10 GB', source: S.caching },
      { label: 'Unused cache eviction', value: 'After 7 days', source: S.caching },
      { label: 'Artifact & log retention (default)', value: '90 days', source: S.storeData },
      { label: 'Retention range: public repos', value: '1–90 days', source: S.storeData },
      { label: 'Retention range: private repos', value: '1–400 days', source: S.storeData },
    ],
  },
  {
    title: 'Concurrent hosted jobs by plan',
    items: [
      { label: 'Free', value: '20 (5 macOS)', source: S.limits },
      { label: 'Pro', value: '40 (5 macOS)', source: S.limits },
      { label: 'Team', value: '60 (5 macOS)', source: S.limits },
      { label: 'Enterprise', value: '500 (50 macOS)', source: S.limits },
    ],
  },
  {
    title: 'Environment files & commands',
    items: [
      { label: 'Step output', value: 'echo "name=value" >> "$GITHUB_OUTPUT"', source: S.workflowCommands },
      { label: 'Env var for later steps', value: 'echo "NAME=value" >> "$GITHUB_ENV"', source: S.workflowCommands },
      { label: 'Add to PATH', value: 'echo "/my/bin" >> "$GITHUB_PATH"', source: S.workflowCommands },
      { label: 'Job summary', value: 'echo "### Hi" >> "$GITHUB_STEP_SUMMARY"', source: S.workflowCommands },
      { label: 'Mask a value', value: 'echo "::add-mask::$VALUE"', source: S.workflowCommands },
      { label: 'Annotations', value: '::error / ::warning / ::notice file=…,line=…::msg', source: S.workflowCommands },
      { label: 'Fold log lines', value: '::group::Title … ::endgroup::', source: S.workflowCommands },
    ],
  },
  {
    title: 'Debugging',
    items: [
      { label: 'Step debug logs', value: 'ACTIONS_STEP_DEBUG = true', source: S.debugLogging },
      { label: 'Runner diagnostic logs', value: 'ACTIONS_RUNNER_DEBUG = true', source: S.debugLogging },
      { label: 'Skip a run', value: '[skip ci] [ci skip] [no ci] [skip actions] [actions skip]', source: S.skipRuns },
    ],
  },
];

export const EXAM_TIPS: readonly string[] = [
  'Read every option: many questions differ by a single keyword (needs vs uses, branches vs branches-ignore).',
  'Watch for "select all that apply" — partial answers score nothing in this app, so practise being precise.',
  'Know where things live: workflow-level vs job-level vs step-level keys.',
  'Memorise the key limits on the Reference page — they are easy points.',
  'Security questions usually reward least privilege: minimal permissions, OIDC, SHA pinning, env vars for untrusted input.',
  'Check the official study guide shortly before your exam: Microsoft updates skills and weights over time.',
];
