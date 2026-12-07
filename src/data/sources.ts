import type { Source } from './types';

const DOCS = 'https://docs.github.com/en/actions/';

function doc(path: string, title: string): Source {
  return { title: `GitHub Docs: ${title}`, url: DOCS + path };
}

/**
 * Every fact in the app links to one of these official pages.
 * Paths mirror the github/docs repository (content/actions/<path>.md).
 */
export const S = {
  workflowSyntax: doc('reference/workflows-and-actions/workflow-syntax', 'Workflow syntax'),
  events: doc('reference/workflows-and-actions/events-that-trigger-workflows', 'Events that trigger workflows'),
  contexts: doc('reference/workflows-and-actions/contexts', 'Contexts reference'),
  expressions: doc('reference/workflows-and-actions/expressions', 'Expressions'),
  variables: doc('reference/workflows-and-actions/variables', 'Variables reference'),
  workflowCommands: doc('reference/workflows-and-actions/workflow-commands', 'Workflow commands'),
  metadata: doc('reference/workflows-and-actions/metadata-syntax', 'Metadata syntax'),
  caching: doc('reference/workflows-and-actions/dependency-caching', 'Dependency caching'),
  environments: doc('reference/workflows-and-actions/deployments-and-environments', 'Deployments and environments'),
  reusableRef: doc('reference/workflows-and-actions/reusing-workflow-configurations', 'Reusing workflow configurations'),
  dockerfile: doc('reference/workflows-and-actions/dockerfile-support', 'Dockerfile support'),
  limits: doc('reference/limits', 'Actions limits'),
  secretsRef: doc('reference/security/secrets', 'Secrets reference'),
  secureUse: doc('reference/security/secure-use', 'Secure use reference'),
  oidcRef: doc('reference/security/oidc', 'OIDC reference'),
  prTarget: doc('reference/security/securely-using-pull_request_target', 'Securely using pull_request_target'),
  githubToken: doc('concepts/security/github_token', 'GITHUB_TOKEN'),
  oidc: doc('concepts/security/openid-connect', 'OpenID Connect'),
  scriptInjection: doc('concepts/security/script-injections', 'Script injections'),
  attestations: doc('concepts/security/artifact-attestations', 'Artifact attestations'),
  customActions: doc('concepts/workflows-and-actions/custom-actions', 'About custom actions'),
  artifactsConcept: doc('concepts/workflows-and-actions/workflow-artifacts', 'Workflow artifacts'),
  concurrency: doc('concepts/workflows-and-actions/concurrency', 'Concurrency'),
  reuseConcept: doc('concepts/workflows-and-actions/reusing-workflow-configurations', 'Reusing workflow configurations'),
  policies: doc('concepts/about-actions-policies', 'About GitHub Actions policies'),
  hostedRunners: doc('concepts/runners/github-hosted-runners', 'GitHub-hosted runners'),
  selfHosted: doc('concepts/runners/self-hosted-runners', 'Self-hosted runners'),
  runnerGroups: doc('concepts/runners/runner-groups', 'Runner groups'),
  largerRunners: doc('concepts/runners/larger-runners', 'Larger runners'),
  arc: doc('concepts/runners/actions-runner-controller', 'Actions Runner Controller'),
  labels: doc('how-tos/manage-runners/self-hosted-runners/apply-labels', 'Using labels with self-hosted runners'),
  storeData: doc('tutorials/store-and-share-data', 'Store and share data with workflow artifacts'),
  reuseWorkflows: doc('how-tos/reuse-automations/reuse-workflows', 'Reuse workflows'),
  workflowTemplates: doc('how-tos/reuse-automations/create-workflow-templates', 'Create workflow templates'),
  shareOrg: doc('how-tos/reuse-automations/share-with-your-organization', 'Share actions and workflows with your organization'),
  debugLogging: doc('how-tos/monitor-workflows/enable-debug-logging', 'Enable debug logging'),
  badge: doc('how-tos/monitor-workflows/add-a-status-badge', 'Add a status badge'),
  rerun: doc('how-tos/manage-workflow-runs/re-run-workflows-and-jobs', 'Re-run workflows and jobs'),
  skipRuns: doc('how-tos/manage-workflow-runs/skip-workflow-runs', 'Skip workflow runs'),
  manualRun: doc('how-tos/manage-workflow-runs/manually-run-a-workflow', 'Manually run a workflow'),
  disableWorkflows: doc('how-tos/manage-workflow-runs/disable-and-enable-workflows', 'Disable and enable workflows'),
  approveForks: doc('how-tos/manage-workflow-runs/approve-runs-from-forks', 'Approve workflow runs from forks'),
  downloadArtifacts: doc('how-tos/manage-workflow-runs/download-workflow-artifacts', 'Download workflow artifacts'),
  manageCaches: doc('how-tos/manage-workflow-runs/manage-caches', 'Manage caches'),
  jobOutputs: doc('how-tos/write-workflows/choose-what-workflows-do/pass-job-outputs', 'Pass job outputs'),
  matrix: doc('how-tos/write-workflows/choose-what-workflows-do/run-job-variations', 'Run job variations (matrix)'),
  useSecrets: doc('how-tos/write-workflows/choose-what-workflows-do/use-secrets', 'Use secrets'),
  findActions: doc('how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions', 'Find and customize actions'),
  conditions: doc('how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions', 'Control jobs with conditions'),
  containers: doc('how-tos/write-workflows/choose-where-workflows-run/run-jobs-in-a-container', 'Run jobs in a container'),
  chooseRunner: doc('how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job', 'Choose the runner for a job'),
  useTemplates: doc('how-tos/write-workflows/use-workflow-templates', 'Use workflow templates'),
  marketplace: doc('how-tos/create-and-publish-actions/publish-in-github-marketplace', 'Publish in GitHub Marketplace'),
  releaseActions: doc('how-tos/create-and-publish-actions/release-and-maintain-actions', 'Release and maintain actions'),
  exitCodes: doc('how-tos/create-and-publish-actions/set-exit-codes', 'Set exit codes for actions'),
  compositeTutorial: doc('tutorials/create-actions/create-a-composite-action', 'Create a composite action'),
  jsTutorial: doc('tutorials/create-actions/create-a-javascript-action', 'Create a JavaScript action'),
  tokenTutorial: doc('tutorials/authenticate-with-github_token', 'Authenticate with GITHUB_TOKEN'),
} as const satisfies Record<string, Source>;

/** Official exam pages on Microsoft Learn (the exam owner). */
export const EXAM_LINKS: readonly Source[] = [
  {
    title: 'Microsoft Learn: GitHub Actions certification (GH-200)',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/github-actions/',
  },
  {
    title: 'Microsoft Learn: Study guide for Exam GH-200',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-200',
  },
  {
    title: 'GitHub Docs: GitHub Actions documentation',
    url: 'https://docs.github.com/en/actions',
  },
];

export const TRUSTED_HOSTS = ['docs.github.com', 'learn.microsoft.com'] as const;
