import { S } from './sources';
import type { Challenge } from './types';

export const CHALLENGES: readonly Challenge[] = [
  // ───────────── Fill in the blanks ─────────────
  {
    id: 'ch-fill-trigger',
    kind: 'fill',
    topic: 'workflows',
    title: 'Run on main and by hand',
    brief: 'Make the workflow run on pushes to main and from the "Run workflow" button.',
    template: `on:
  {{0}}:
    branches: [main]
  {{1}}:`,
    blanks: [['push'], ['workflow_dispatch']],
    explanation: 'push with a branches filter handles commits to main; workflow_dispatch adds the manual trigger.',
    source: S.events,
  },
  {
    id: 'ch-fill-needs',
    kind: 'fill',
    topic: 'workflows',
    title: 'Deploy after test',
    brief: 'Make deploy wait for test and read its output.',
    template: `jobs:
  test:
    runs-on: ubuntu-latest
    outputs:
      ok: \${{ steps.check.outputs.ok }}
    steps:
      - id: check
        run: echo "ok=true" >> "\${{0}}"
  deploy:
    {{1}}: test
    if: needs.test.{{2}}.ok == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: ./deploy.sh`,
    blanks: [['GITHUB_OUTPUT'], ['needs'], ['outputs']],
    explanation: 'Steps write to $GITHUB_OUTPUT, needs: creates the dependency, and needs.<job>.outputs.<name> reads the value.',
    source: S.jobOutputs,
  },
  {
    id: 'ch-fill-matrix',
    kind: 'fill',
    topic: 'workflows',
    title: 'Matrix that keeps going',
    brief: 'Test on two OSes and do not cancel other jobs when one fails.',
    template: `jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      {{0}}: false
      {{1}}:
        os: [ubuntu-latest, windows-latest]`,
    blanks: [['fail-fast'], ['matrix']],
    explanation: 'strategy.fail-fast defaults to true; set it to false so other matrix jobs continue.',
    source: S.matrix,
  },
  {
    id: 'ch-fill-cache',
    kind: 'fill',
    topic: 'workflows',
    title: 'Cache npm dependencies',
    brief: 'Complete the cache step so the key changes when package-lock.json changes.',
    template: `- uses: actions/cache@v4
  with:
    {{0}}: ~/.npm
    key: npm-\${{ runner.os }}-\${{ {{1}}('**/package-lock.json') }}
    {{2}}: |
      npm-\${{ runner.os }}-`,
    blanks: [['path'], ['hashFiles'], ['restore-keys']],
    explanation: 'path is what to cache, hashFiles() builds a content-based key, and restore-keys provides prefix fallbacks.',
    source: S.caching,
  },
  {
    id: 'ch-fill-oidc',
    kind: 'fill',
    topic: 'security',
    title: 'Least-privilege OIDC deploy',
    brief: 'Grant only what is needed to check out code and request an OIDC token.',
    template: `permissions:
  {{0}}: write
  contents: {{1}}`,
    blanks: [['id-token'], ['read']],
    explanation: 'id-token: write lets the job request an OIDC token; contents: read is enough for actions/checkout.',
    source: S.oidc,
  },
  {
    id: 'ch-fill-composite',
    kind: 'fill',
    topic: 'actions',
    title: 'A composite action',
    brief: 'Finish the action.yml for a composite action.',
    template: `name: 'Greet'
description: 'Say hello'
inputs:
  who:
    description: 'Who to greet'
    default: 'World'
runs:
  using: '{{0}}'
  steps:
    - run: echo "Hello \${{ inputs.who }}"
      {{1}}: bash`,
    blanks: [['composite'], ['shell']],
    explanation: 'Composite actions use runs.using: composite and every run step must declare a shell.',
    source: S.compositeTutorial,
  },
  {
    id: 'ch-fill-reusable',
    kind: 'fill',
    topic: 'consume',
    title: 'Call a reusable workflow',
    brief: 'Call the shared build workflow and pass along all secrets.',
    template: `jobs:
  build:
    {{0}}: octo-org/ci/.github/workflows/build.yml@v1
    with:
      node-version: 22
    secrets: {{1}}`,
    blanks: [['uses'], ['inherit']],
    explanation: 'A job calls a reusable workflow with uses:, and secrets: inherit passes the caller’s secrets.',
    source: S.reuseWorkflows,
  },
  {
    id: 'ch-fill-concurrency',
    kind: 'fill',
    topic: 'workflows',
    title: 'One deploy per branch',
    brief: 'Cancel an in-progress run when a newer one starts for the same branch.',
    template: `{{0}}:
  group: deploy-\${{ github.ref }}
  {{1}}: true`,
    blanks: [['concurrency'], ['cancel-in-progress']],
    explanation: 'concurrency.group groups runs; cancel-in-progress: true cancels the running one when a new run starts.',
    source: S.concurrency,
  },
  {
    id: 'ch-fill-debug',
    kind: 'fill',
    topic: 'consume',
    title: 'Turn on step debug logs',
    brief: 'Name the repository secret or variable you set to true for more detailed step logs.',
    template: `{{0}} = true`,
    blanks: [['ACTIONS_STEP_DEBUG']],
    explanation: 'ACTIONS_STEP_DEBUG enables step debug logging. ACTIONS_RUNNER_DEBUG enables runner diagnostic logs.',
    source: S.debugLogging,
  },

  {
    id: 'ch-fill-runner-group',
    kind: 'fill',
    topic: 'enterprise',
    title: 'Target a runner group',
    brief: 'Run the job on a Linux runner from the gpu-runners runner group.',
    template: `jobs:
  train:
    runs-on:
      {{0}}: gpu-runners
      {{1}}: [linux]`,
    blanks: [['group'], ['labels']],
    explanation: 'runs-on accepts group: to pick a runner group and labels: to filter runners inside it.',
    source: S.chooseRunner,
  },

  // ───────────── Order the steps ─────────────
  {
    id: 'ch-order-publish',
    kind: 'order',
    topic: 'actions',
    title: 'Publish an action to Marketplace',
    brief: 'Put the steps in order.',
    steps: [
      'Create a public repository with a single action.yml at the root',
      'Open action.yml and click "Draft a release" in the banner',
      'Tick "Publish this Action to the GitHub Marketplace" (accept the Developer Agreement if asked)',
      'Choose a primary category and enter a version tag',
      'Click "Publish release" (two-factor authentication required)',
    ],
    explanation: 'The repository and metadata come first; publishing happens through a release, which requires 2FA.',
    source: S.marketplace,
  },
  {
    id: 'ch-order-artifacts',
    kind: 'order',
    topic: 'workflows',
    title: 'Build once, deploy the build',
    brief: 'Order the steps across two jobs.',
    steps: [
      'build job: check out the code',
      'build job: compile into dist/',
      'build job: upload dist/ with actions/upload-artifact',
      'deploy job (needs: build): download the artifact',
      'deploy job: deploy the downloaded files',
    ],
    explanation: 'Jobs run on separate runners, so the build output travels as an artifact and deploy must need build.',
    source: S.storeData,
  },
  {
    id: 'ch-order-runner',
    kind: 'order',
    topic: 'enterprise',
    title: 'Add a self-hosted runner',
    brief: 'Order the steps to bring a new self-hosted runner into use.',
    steps: [
      'Open Settings → Actions → Runners and choose "New self-hosted runner"',
      'Download the runner application on your machine',
      'Run the config script with the registration token',
      'Start the runner (or install it as a service)',
      'Target it in a workflow with runs-on: [self-hosted, …labels]',
    ],
    explanation: 'Register the runner with a token from the settings page, start it, then route jobs to it by labels.',
    source: S.selfHosted,
  },
  {
    id: 'ch-order-cache',
    kind: 'order',
    topic: 'workflows',
    title: 'How actions/cache looks for a cache',
    brief: 'Order the lookups the cache action performs on a run for a feature branch.',
    steps: [
      'Exact match for key on the current branch',
      'Prefix matches (key, then restore-keys) on the current branch',
      'Exact match for key on the default branch',
      'Prefix matches (key, then restore-keys) on the default branch',
    ],
    explanation: 'The action searches the current branch first (key, then restore-keys), then retries the same on the default branch.',
    source: S.caching,
  },

  // ───────────── Spot the bug ─────────────
  {
    id: 'ch-spot-injection',
    kind: 'spot',
    topic: 'security',
    title: 'Spot the script injection',
    brief: 'Tap the line an attacker could exploit.',
    code: `on: issues
jobs:
  triage:
    runs-on: ubuntu-latest
    steps:
      - run: echo "New issue: \${{ github.event.issue.title }}"
      - run: echo "Issue number $NUMBER"
        env:
          NUMBER: \${{ github.event.issue.number }}`,
    lines: [5],
    explanation: 'The issue title is attacker-controlled and expanded straight into the shell script. Pass it through env: instead.',
    source: S.scriptInjection,
  },
  {
    id: 'ch-spot-filters',
    kind: 'spot',
    topic: 'workflows',
    title: 'Invalid trigger filter',
    brief: 'Tap the line that makes this workflow invalid.',
    code: `on:
  push:
    branches:
      - main
    branches-ignore:
      - 'docs/**'`,
    lines: [4],
    explanation: 'You cannot use branches and branches-ignore for the same event. Use branches with a ! pattern instead.',
    source: S.workflowSyntax,
  },
  {
    id: 'ch-spot-secret-if',
    kind: 'spot',
    topic: 'security',
    title: 'Secret in a condition',
    brief: 'Tap the line that will not work as intended.',
    code: `jobs:
  publish:
    runs-on: ubuntu-latest
    env:
      NPM_TOKEN: \${{ secrets.NPM_TOKEN }}
    steps:
      - if: \${{ secrets.NPM_TOKEN != '' }}
        run: npm publish`,
    lines: [6],
    explanation: 'Secrets cannot be referenced directly in if:. Use the job env instead: if: env.NPM_TOKEN != \'\'.',
    source: S.useSecrets,
  },
  {
    id: 'ch-spot-composite',
    kind: 'spot',
    topic: 'actions',
    title: 'Broken composite action',
    brief: 'Tap the step that is missing a required key.',
    code: `runs:
  using: 'composite'
  steps:
    - uses: actions/setup-node@v7
      with:
        node-version: 22
    - run: npm ci
    - run: npm test
      shell: bash`,
    lines: [6],
    explanation: 'Each run step in a composite action needs shell:. "npm ci" has none.',
    source: S.metadata,
  },
  {
    id: 'ch-spot-reusable',
    kind: 'spot',
    topic: 'consume',
    title: 'Reusable workflow called the wrong way',
    brief: 'Tap the line that is wrong.',
    code: `jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: octo-org/ci/.github/workflows/build.yml@v1`,
    lines: [5],
    explanation: 'Reusable workflows are called with uses: at the job level, not as a step.',
    source: S.reusableRef,
  },
  {
    id: 'ch-spot-permissions',
    kind: 'spot',
    topic: 'security',
    title: 'Missing permission',
    brief: 'This job requests an OIDC token for AWS but fails. Tap the line to fix.',
    code: `jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: aws-actions/configure-aws-credentials@v5
        with:
          role-to-assume: arn:aws:iam::123456789012:role/deploy
          aws-region: eu-west-1`,
    lines: [3, 4],
    explanation: 'The permissions block needs id-token: write. Because only contents is listed, id-token is set to none.',
    source: S.oidc,
  },
  {
    id: 'ch-spot-public-runner',
    kind: 'spot',
    topic: 'enterprise',
    title: 'Risky runner choice',
    brief: 'This workflow lives in a public repository. Tap the risky line.',
    code: `on: pull_request
jobs:
  test:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v6
      - run: npm test`,
    lines: [3],
    explanation:
      'Anyone can fork a public repository and open a pull request that runs code on a self-hosted runner. Use GitHub-hosted runners for public repositories.',
    source: S.selfHosted,
  },
  {
    id: 'ch-spot-docker',
    kind: 'spot',
    topic: 'actions',
    title: 'Dockerfile for an action',
    brief: 'Tap the instruction that breaks access to the workspace.',
    code: `FROM alpine:3.22
COPY entrypoint.sh /entrypoint.sh
RUN adduser -D app
USER app
ENTRYPOINT ["/entrypoint.sh"]`,
    lines: [3],
    explanation: 'Docker actions must run as the default (root) user; with USER the action cannot access GITHUB_WORKSPACE.',
    source: S.dockerfile,
  },
];
