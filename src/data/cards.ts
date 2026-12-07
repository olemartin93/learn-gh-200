import { S } from './sources';
import type { Card } from './types';

export const CARDS: readonly Card[] = [
  // ───────────── Author & manage workflows ─────────────
  {
    id: 'wf-anatomy',
    topic: 'workflows',
    title: 'Workflow anatomy',
    tldr: 'A workflow is a YAML file in .github/workflows/ made of triggers (on), jobs and steps.',
    points: [
      'Jobs run in parallel by default; use needs: to run them in sequence.',
      'Each job runs on its own fresh runner, so files are not shared between jobs.',
      'Steps in a job run in order on the same runner and share the filesystem.',
      'A step either runs a shell command (run:) or uses an action (uses:).',
    ],
    code: `on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm test
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: echo "runs after build"`,
    source: S.workflowSyntax,
  },
  {
    id: 'wf-triggers',
    topic: 'workflows',
    title: 'Common triggers',
    tldr: 'on: decides when a workflow runs — repository events, a schedule, manually, or from another workflow.',
    points: [
      'push / pull_request: code changes.',
      'workflow_dispatch: manual "Run workflow" button, API or GitHub CLI.',
      'repository_dispatch: an external system calls the REST API.',
      'schedule: cron. workflow_call: makes the workflow reusable.',
      'workflow_run: run after another workflow is requested, in progress or completed.',
    ],
    source: S.events,
  },
  {
    id: 'wf-filters',
    topic: 'workflows',
    title: 'Branch, tag and path filters',
    tldr: 'Filters narrow push/pull_request triggers. You cannot use branches and branches-ignore for the same event.',
    points: [
      'Same rule for tags/tags-ignore and paths/paths-ignore.',
      'To include and exclude in one list, use branches: with ! negative patterns.',
      'Order matters: a later matching ! pattern excludes, a later positive pattern re-includes.',
      'Workflows skipped by path or branch filters leave required checks "Pending".',
    ],
    code: `on:
  push:
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
    paths:
      - 'src/**'`,
    source: S.workflowSyntax,
  },
  {
    id: 'wf-schedule',
    topic: 'workflows',
    title: 'Scheduled workflows',
    tldr: 'schedule uses POSIX cron (UTC by default) and only runs on the latest commit of the default branch.',
    points: [
      'Shortest interval: once every 5 minutes.',
      'Runs can be delayed at high load — the start of every hour is busiest.',
      'In public repos, scheduled workflows are disabled after 60 days without repository activity.',
      'In forks of public repos, scheduled workflows are disabled by default.',
    ],
    code: `on:
  schedule:
    - cron: '30 5 * * 1-5'  # 05:30 UTC, Mon–Fri`,
    source: S.events,
  },
  {
    id: 'wf-dispatch',
    topic: 'workflows',
    title: 'Manual runs: workflow_dispatch',
    tldr: 'workflow_dispatch adds a "Run workflow" button; the workflow file must be on the default branch.',
    points: [
      'Input types: string, boolean, choice, number and environment.',
      'Read values with the inputs context, e.g. ${{ inputs.logLevel }}.',
      'Can also be triggered with the REST API or gh workflow run.',
    ],
    code: `on:
  workflow_dispatch:
    inputs:
      logLevel:
        type: choice
        options: [info, debug]
        default: info`,
    source: S.manualRun,
  },
  {
    id: 'wf-outputs',
    topic: 'workflows',
    title: 'Passing data between jobs',
    tldr: 'A step writes to $GITHUB_OUTPUT, the job maps it in outputs:, and later jobs read needs.<job>.outputs.<name>.',
    points: [
      'Give the step an id so you can reference steps.<id>.outputs.<name>.',
      'The consuming job must list the producing job in needs:.',
      'For files (not strings) use artifacts instead.',
    ],
    code: `jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      version: \${{ steps.v.outputs.version }}
    steps:
      - id: v
        run: echo "version=1.2.3" >> "$GITHUB_OUTPUT"
  use:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: echo \${{ needs.build.outputs.version }}`,
    source: S.jobOutputs,
  },
  {
    id: 'wf-matrix',
    topic: 'workflows',
    title: 'Matrix strategy',
    tldr: 'strategy.matrix runs one job for every combination of variables — up to 256 jobs per workflow run.',
    points: [
      'include: adds combinations or extra keys; exclude: removes combinations.',
      'fail-fast defaults to true: one failure cancels the other in-progress matrix jobs.',
      'max-parallel limits how many matrix jobs run at the same time.',
      'Reference values with ${{ matrix.<name> }}.',
    ],
    code: `strategy:
  fail-fast: false
  max-parallel: 2
  matrix:
    os: [ubuntu-latest, windows-latest]
    node: [20, 22]
    exclude:
      - os: windows-latest
        node: 20`,
    source: S.matrix,
  },
  {
    id: 'wf-expressions',
    topic: 'workflows',
    title: 'Expressions & status functions',
    tldr: 'Expressions use ${{ }}. In if: you may omit the braces. success() is the implicit default condition.',
    points: [
      'always(): run even if earlier steps failed or the run was cancelled.',
      'failure(): run only when a previous step/job failed. cancelled(): when the run was cancelled.',
      'Useful functions: contains, startsWith, endsWith, format, join, toJSON, fromJSON, hashFiles.',
      'Prefer !cancelled() over always() for cleanup that should not block cancellation.',
    ],
    code: `- name: Upload logs on failure
  if: failure()
  run: ./collect-logs.sh`,
    source: S.expressions,
  },
  {
    id: 'wf-contexts',
    topic: 'workflows',
    title: 'Contexts',
    tldr: 'Contexts are objects you read in expressions: github, env, vars, job, jobs, steps, runner, secrets, strategy, matrix, needs, inputs.',
    points: [
      'github: event data, ref, sha, actor, repository.',
      'vars: configuration variables. secrets: secrets.',
      'needs: outputs and results of dependent jobs.',
      'Not every context is available everywhere — check the context availability table.',
    ],
    source: S.contexts,
  },
  {
    id: 'wf-variables',
    topic: 'workflows',
    title: 'Variables',
    tldr: 'env: sets environment variables (workflow, job or step); configuration variables live in the vars context.',
    points: [
      'For env:, the most specific scope wins: step > job > workflow.',
      'Configuration variables can be set at organization, repository and environment level; the lowest level wins (environment > repository > organization).',
      'Default variables include GITHUB_SHA, GITHUB_REF, GITHUB_WORKSPACE, RUNNER_OS and CI=true.',
      'Limits: 48 KB per variable; 1,000 org, 500 repo and 100 environment variables.',
    ],
    code: `env:
  NODE_ENV: production
steps:
  - run: echo "$NODE_ENV in \${{ vars.REGION }}"`,
    source: S.variables,
  },
  {
    id: 'wf-artifacts',
    topic: 'workflows',
    title: 'Artifacts',
    tldr: 'Artifacts persist files after a job (build output, test reports) and share them between jobs in a run.',
    points: [
      'actions/upload-artifact and actions/download-artifact.',
      'Default retention: 90 days. Override per artifact with retention-days.',
      'Configurable retention: 1–90 days for public repos, 1–400 days for private repos.',
      'retention-days cannot exceed the repository, organization or enterprise limit.',
    ],
    code: `- uses: actions/upload-artifact@v4
  with:
    name: test-report
    path: reports/
    retention-days: 5`,
    source: S.storeData,
  },
  {
    id: 'wf-cache',
    topic: 'workflows',
    title: 'Dependency caching',
    tldr: 'actions/cache restores files (like dependencies) by key to speed up future runs.',
    points: [
      'Exact key match = cache hit. Otherwise restore-keys are tried in order as prefixes (newest match wins).',
      'Entries not accessed for over 7 days are removed.',
      'Default size limit: 10 GB per repository; old entries are evicted beyond that.',
      'A run can restore caches from its own branch, its base branch, and the default branch — not child or sibling branches.',
    ],
    code: `- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: npm-\${{ runner.os }}-\${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      npm-\${{ runner.os }}-`,
    source: S.caching,
  },
  {
    id: 'wf-cache-vs-artifact',
    topic: 'workflows',
    title: 'Cache vs artifact',
    tldr: 'Cache = reuse files that rarely change across runs. Artifact = keep files a run produced.',
    points: [
      'Cache: dependencies, build tool caches. Not meant for viewing.',
      'Artifact: binaries, logs, test results — downloadable from the run.',
      'setup-* actions (setup-node, setup-python…) can manage caching for you.',
    ],
    source: S.caching,
  },
  {
    id: 'wf-environments',
    topic: 'workflows',
    title: 'Environments & protection rules',
    tldr: 'A job that sets environment: must pass that environment’s protection rules before it starts.',
    points: [
      'Required reviewers: up to 6 users or teams; only one needs to approve.',
      'Wait timer: 1 to 43,200 minutes (30 days).',
      'Deployment branches and tags: restrict which refs can deploy.',
      'Environment secrets become available only after the rules pass.',
    ],
    code: `jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://example.com`,
    source: S.environments,
  },
  {
    id: 'wf-concurrency',
    topic: 'workflows',
    title: 'Concurrency',
    tldr: 'concurrency: lets only one run or job of a group run at a time; add cancel-in-progress to cancel the running one.',
    points: [
      'Can be set at workflow or job level.',
      'Without cancel-in-progress, a new run waits as pending; an older pending run is cancelled.',
      'Group names are often built from expressions, e.g. the workflow and ref.',
    ],
    code: `concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true`,
    source: S.concurrency,
  },
  {
    id: 'wf-job-controls',
    topic: 'workflows',
    title: 'Timeouts, defaults, continue-on-error',
    tldr: 'timeout-minutes defaults to 360. continue-on-error lets a job or step fail without failing the run.',
    points: [
      'defaults.run sets a default shell and working-directory for run steps.',
      'A GitHub-hosted job can run for up to 6 hours; a self-hosted job up to 5 days.',
      'A whole workflow run may last up to 35 days (including waiting and approvals).',
    ],
    code: `defaults:
  run:
    shell: bash
    working-directory: ./app
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15`,
    source: S.workflowSyntax,
  },
  {
    id: 'wf-containers',
    topic: 'workflows',
    title: 'Container jobs & service containers',
    tldr: 'container: runs a job’s steps inside a container; services: starts helper containers such as databases.',
    points: [
      'Container jobs and service containers require a Linux runner.',
      'Job in a container: reach a service by its label as hostname (e.g. postgres).',
      'Job directly on the runner: map ports and use localhost.',
    ],
    code: `jobs:
  test:
    runs-on: ubuntu-latest
    container: node:22
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: example`,
    source: S.containers,
  },

  // ───────────── Consume & troubleshoot ─────────────
  {
    id: 'co-debug',
    topic: 'consume',
    title: 'Debug logging',
    tldr: 'Set ACTIONS_STEP_DEBUG and/or ACTIONS_RUNNER_DEBUG to true as a secret or variable for extra logs.',
    points: [
      'ACTIONS_STEP_DEBUG: more detail in step logs.',
      'ACTIONS_RUNNER_DEBUG: runner diagnostic logs in the log archive.',
      'If both a secret and a variable are set, the secret wins.',
      'You can also tick "Enable debug logging" when re-running jobs.',
    ],
    source: S.debugLogging,
  },
  {
    id: 'co-rerun',
    topic: 'consume',
    title: 'Re-running workflows',
    tldr: 'Re-run the whole run, only failed jobs, or a single job — up to 30 days after the initial run.',
    points: [
      'A run can be re-run at most 50 times (full and partial re-runs count).',
      'A re-run uses the same GITHUB_SHA and GITHUB_REF as the original run.',
      'A re-run uses the privileges of the original actor.',
    ],
    source: S.rerun,
  },
  {
    id: 'co-reusable',
    topic: 'consume',
    title: 'Calling a reusable workflow',
    tldr: 'A reusable workflow has on: workflow_call and is called with uses: at the job level, not as a step.',
    points: [
      'Syntax: {owner}/{repo}/.github/workflows/{file}@{ref}, or ./.github/workflows/{file} in the same repo.',
      'Pass inputs with with: and secrets with secrets: (or secrets: inherit).',
      'env: from the caller is NOT propagated to the called workflow.',
      'On GitHub.com: up to 10 levels of nesting and 50 unique reusable workflows per file (GHES: 4 levels, 20).',
    ],
    code: `jobs:
  call:
    uses: octo-org/ci/.github/workflows/build.yml@v1
    with:
      node-version: 22
    secrets: inherit`,
    source: S.reusableRef,
  },
  {
    id: 'co-reuse-vs-composite',
    topic: 'consume',
    title: 'Reusable workflow vs composite action',
    tldr: 'Reusable workflows reuse whole jobs; composite actions bundle steps that run inside one job.',
    points: [
      'Reusable workflow: can contain multiple jobs, choose runners, and use secrets: with environments.',
      'Composite action: called as a step, runs on the caller’s runner, logged as one step.',
      'Composite actions can be nested up to 10 per workflow.',
    ],
    source: S.reuseConcept,
  },
  {
    id: 'co-templates',
    topic: 'consume',
    title: 'Workflow templates',
    tldr: 'Organizations share starter workflows from a workflow-templates/ folder in their .github repository.',
    points: [
      'Each template needs a .yml file plus a matching .properties.json metadata file.',
      'Templates appear when members click "New workflow" in a repository.',
      '$default-branch in a template is replaced by the repo’s default branch.',
    ],
    source: S.workflowTemplates,
  },
  {
    id: 'co-uses-refs',
    topic: 'consume',
    title: 'Referencing actions',
    tldr: 'uses: can point to owner/repo@ref, a local ./path, or a docker:// image.',
    points: [
      'The ref can be a commit SHA (safest), a tag or a branch.',
      'Local actions (./.github/actions/x) require actions/checkout first.',
      'Actions in a subfolder: owner/repo/path@ref.',
    ],
    code: `steps:
  - uses: actions/checkout@v6
  - uses: ./.github/actions/my-action
  - uses: docker://alpine:3.22`,
    source: S.findActions,
  },
  {
    id: 'co-skip',
    topic: 'consume',
    title: 'Skipping runs',
    tldr: 'Add [skip ci], [ci skip], [no ci], [skip actions] or [actions skip] to a commit message.',
    points: [
      'Only applies to push and pull_request events.',
      'Skipped required checks stay "Pending" and block merging.',
      'To stop a workflow completely, disable it instead.',
    ],
    source: S.skipRuns,
  },
  {
    id: 'co-badge',
    topic: 'consume',
    title: 'Status badges',
    tldr: 'Show a workflow’s status with …/actions/workflows/<file>/badge.svg.',
    points: [
      'Add ?branch=<name> to show status for a branch.',
      'Add ?event=<event> to show status for runs triggered by an event.',
      'Usually embedded in README.md.',
    ],
    code: `![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg?branch=main)`,
    source: S.badge,
  },
  {
    id: 'co-forks',
    topic: 'consume',
    title: 'Pull requests from forks',
    tldr: 'Workflows from fork pull requests get a read-only GITHUB_TOKEN and no secrets (except GITHUB_TOKEN).',
    points: [
      'Repository settings can require approval before running workflows from outside contributors.',
      'pull_request_target runs in the base repo context with secrets — handle with care.',
    ],
    source: S.approveForks,
  },

  // ───────────── Author & maintain actions ─────────────
  {
    id: 'ac-types',
    topic: 'actions',
    title: 'Three types of actions',
    tldr: 'JavaScript actions run on any OS, Docker container actions run only on Linux, composite actions bundle steps.',
    points: [
      'JavaScript: fastest startup, runs directly on the runner.',
      'Docker: packages the environment; slower because the image must be built or pulled.',
      'Composite: combines multiple run and uses steps into one action.',
    ],
    source: S.customActions,
  },
  {
    id: 'ac-metadata',
    topic: 'actions',
    title: 'action.yml metadata',
    tldr: 'Every action needs action.yml (or action.yaml) with name, description and runs.',
    points: [
      'inputs: (with description, required, default) and outputs:.',
      'branding: icon and color for the Marketplace listing.',
      'required: true does not by itself fail the action when the input is missing.',
      'Inputs reach JS/Docker code as INPUT_<NAME> environment variables.',
    ],
    code: `name: 'Hello'
description: 'Greets someone'
inputs:
  who:
    description: 'Who to greet'
    default: 'World'
runs:
  using: 'node24'
  main: 'dist/index.js'`,
    source: S.metadata,
  },
  {
    id: 'ac-js',
    topic: 'actions',
    title: 'JavaScript actions',
    tldr: 'runs.using is node20 or node24, with main: pointing to the entry file; pre: and post: are optional.',
    points: [
      'Use the actions toolkit (@actions/core, @actions/github).',
      'Commit dependencies or bundle into one file (e.g. with ncc) — the runner does not npm install.',
      'post: runs at the end of the job, e.g. for cleanup; post-if/pre-if control it.',
    ],
    source: S.jsTutorial,
  },
  {
    id: 'ac-docker',
    topic: 'actions',
    title: 'Docker container actions',
    tldr: 'runs.using: docker with image: Dockerfile or a docker:// registry image. Linux runners only.',
    points: [
      'Do not use USER — actions must run as the default (root) user to access GITHUB_WORKSPACE.',
      'Avoid WORKDIR; GitHub mounts and sets GITHUB_WORKSPACE as the working directory.',
      'Use an absolute path in ENTRYPOINT. args: passes inputs to the container.',
    ],
    code: `runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - \${{ inputs.who }}`,
    source: S.dockerfile,
  },
  {
    id: 'ac-composite',
    topic: 'actions',
    title: 'Composite actions',
    tldr: 'runs.using: composite with a list of steps; every run: step must declare shell:.',
    points: [
      'Outputs map a value from steps.<id>.outputs.<name>.',
      'Can use other actions with uses:.',
      'Great for sharing a few steps across many workflows.',
    ],
    code: `runs:
  using: 'composite'
  steps:
    - run: echo "Hi \${{ inputs.who }}"
      shell: bash`,
    source: S.compositeTutorial,
  },
  {
    id: 'ac-commands',
    topic: 'actions',
    title: 'Workflow commands & environment files',
    tldr: 'Write to $GITHUB_OUTPUT, $GITHUB_ENV, $GITHUB_PATH and $GITHUB_STEP_SUMMARY; echo ::command:: for annotations.',
    points: [
      '::error::, ::warning::, ::notice:: (with file=, line=) create annotations.',
      '::group::/::endgroup:: fold log lines. ::add-mask:: hides a value in logs.',
      'GITHUB_ENV values are available to later steps, not the current one.',
      'The old set-output and save-state commands are deprecated.',
    ],
    code: `- run: |
    echo "::notice file=app.js,line=1::Heads up"
    echo "TAG=v1" >> "$GITHUB_ENV"
    echo "### Done ✅" >> "$GITHUB_STEP_SUMMARY"`,
    source: S.workflowCommands,
  },
  {
    id: 'ac-exit-codes',
    topic: 'actions',
    title: 'Exit codes',
    tldr: 'Exit code 0 = success; any non-zero exit code = failure and stops the job’s remaining steps.',
    points: [
      'JavaScript actions: core.setFailed("message") sets a failing exit code.',
      'Docker actions: the container’s exit code decides the status.',
    ],
    source: S.exitCodes,
  },
  {
    id: 'ac-versioning',
    topic: 'actions',
    title: 'Releasing & versioning actions',
    tldr: 'Use semantic version tags (v1.2.3) and a moving major tag (v1) that points at the latest compatible release.',
    points: [
      'Users pin to a major tag for updates, or a full commit SHA for maximum safety.',
      'Create a release with release notes for each version.',
      'Immutable releases protect tags and assets from being changed after publishing.',
    ],
    source: S.releaseActions,
  },
  {
    id: 'ac-marketplace',
    topic: 'actions',
    title: 'Publishing to GitHub Marketplace',
    tldr: 'Public repo, exactly one action.yml at the root, a unique name, and 2FA to publish a release.',
    points: [
      'Keep only the action’s metadata, code and needed files in the repository.',
      'The name in action.yml must be unique — it identifies the Marketplace listing.',
      'Publish by drafting a release and ticking "Publish this Action to the GitHub Marketplace".',
    ],
    source: S.marketplace,
  },

  // ───────────── Enterprise ─────────────
  {
    id: 'en-policies',
    topic: 'enterprise',
    title: 'Allowed actions policies',
    tldr: 'Enterprises and orgs decide which actions and reusable workflows may run.',
    points: [
      'Options: allow all, allow only the owner’s (enterprise/org), or allow owner + selected others.',
      'Selected others: GitHub-created, Marketplace verified creators, and patterns like octo-org/*.',
      'Patterns support * wildcards and ! to block, e.g. space-org/*, !space-org/action@*.',
      'Actions can also be disabled for all or selected repositories.',
    ],
    source: S.policies,
  },
  {
    id: 'en-runners',
    topic: 'enterprise',
    title: 'Runner types',
    tldr: 'GitHub-hosted runners are fresh VMs per job; self-hosted runners are machines you manage.',
    points: [
      'GitHub-hosted: ubuntu-latest, windows-latest, macos-latest… maintained by GitHub.',
      'Larger runners (Team/Enterprise): more CPU/RAM, GPU, static IP ranges, runner groups.',
      'Self-hosted: any hardware/OS you need; you patch and secure them.',
    ],
    source: S.hostedRunners,
  },
  {
    id: 'en-self-hosted',
    topic: 'enterprise',
    title: 'Self-hosted runners',
    tldr: 'Registered at repository, organization or enterprise level; they get default labels self-hosted, OS and architecture.',
    points: [
      'The runner polls GitHub over outbound HTTPS — no inbound ports needed.',
      'Ephemeral / just-in-time runners take a single job, then are removed.',
      'Self-hosted jobs: up to 5 days; queued jobs are cancelled after 24 hours.',
      'Avoid self-hosted runners on public repositories.',
    ],
    code: `runs-on: [self-hosted, linux, x64, gpu]`,
    source: S.selfHosted,
  },
  {
    id: 'en-labels',
    topic: 'enterprise',
    title: 'Routing jobs with labels',
    tldr: 'With runs-on: [a, b], the job only runs on a runner that has ALL the listed labels.',
    points: [
      'Add custom labels (e.g. gpu) to route special jobs.',
      'runs-on can also target a runner group: runs-on: { group: my-group, labels: [linux] }.',
    ],
    source: S.labels,
  },
  {
    id: 'en-groups',
    topic: 'enterprise',
    title: 'Runner groups',
    tldr: 'Runner groups control which organizations, repositories and workflows can use a set of runners.',
    points: [
      'New runners go into the "Default" group.',
      'Enterprise groups can be shared with selected organizations.',
      'A runner belongs to one group at a time; max 10,000 runners per group.',
    ],
    source: S.runnerGroups,
  },
  {
    id: 'en-arc',
    topic: 'enterprise',
    title: 'Actions Runner Controller (ARC)',
    tldr: 'ARC is a Kubernetes operator that autoscales self-hosted runners using runner scale sets.',
    points: [
      'Installed with Helm charts.',
      'Scales runners up and down with job demand.',
      'Workflows target the scale set name in runs-on.',
    ],
    source: S.arc,
  },
  {
    id: 'en-sharing',
    topic: 'enterprise',
    title: 'Sharing actions & workflows internally',
    tldr: 'Private or internal repositories can share actions and reusable workflows via the repo’s Actions "Access" setting.',
    points: [
      'Organization-wide workflow templates live in the .github repository.',
      'Store org-wide secrets and variables once and grant them to selected repositories.',
    ],
    source: S.shareOrg,
  },
  {
    id: 'en-retention',
    topic: 'enterprise',
    title: 'Retention of artifacts & logs',
    tldr: 'Artifacts and logs are kept 90 days by default; admins can change this.',
    points: [
      'Public repos: 1–90 days. Private repos: 1–400 days.',
      'Enterprise and org settings cap the maximum for their repositories.',
      'Changes apply only to new artifacts and logs.',
    ],
    source: S.storeData,
  },
  {
    id: 'en-limits',
    topic: 'enterprise',
    title: 'Key limits to remember',
    tldr: '6 h per hosted job, 5 days per self-hosted job, 35 days per workflow run, 256 matrix jobs.',
    points: [
      'Workflow file: max 500 KB. Re-runs: max 50.',
      'Self-hosted queue time: 24 hours.',
      'GITHUB_TOKEN: 1,000 API requests per hour per repository (15,000 for Enterprise Cloud resources).',
      'Concurrent hosted jobs depend on plan: Free 20, Pro 40, Team 60, Enterprise 500.',
    ],
    source: S.limits,
  },

  // ───────────── Security ─────────────
  {
    id: 'se-secrets',
    topic: 'security',
    title: 'Secrets',
    tldr: 'Encrypted secrets at org, repo or environment level, read with ${{ secrets.NAME }} and masked in logs.',
    points: [
      'Up to 1,000 org, 100 repo and 100 environment secrets; 48 KB each.',
      'Names: letters, numbers, underscores; no GITHUB_ prefix; can’t start with a number.',
      'Secrets cannot be used directly in if: — set them as env first and test the env var.',
      'Not passed to workflows triggered from forks (except GITHUB_TOKEN).',
    ],
    source: S.secretsRef,
  },
  {
    id: 'se-token',
    topic: 'security',
    title: 'GITHUB_TOKEN',
    tldr: 'An automatic, per-job installation token that expires when the job finishes (max 24 h).',
    points: [
      'Use as ${{ secrets.GITHUB_TOKEN }} or ${{ github.token }}.',
      'Events it causes do not start new workflow runs — except workflow_dispatch and repository_dispatch.',
      'Default permissions are "permissive" or "restricted" (read) per repo/org/enterprise setting.',
    ],
    source: S.githubToken,
  },
  {
    id: 'se-permissions',
    topic: 'security',
    title: 'permissions: (least privilege)',
    tldr: 'Set permissions: to grant the GITHUB_TOKEN only what the workflow or job needs.',
    points: [
      'Each scope can be read, write or none (write includes read).',
      'Specifying any scope sets every unspecified scope to none.',
      'Shortcuts: read-all, write-all, or {} to disable all.',
    ],
    code: `permissions:
  contents: read
  pull-requests: write`,
    source: S.workflowSyntax,
  },
  {
    id: 'se-oidc',
    topic: 'security',
    title: 'OpenID Connect (OIDC)',
    tldr: 'OIDC lets a job swap a short-lived GitHub token for cloud credentials — no long-lived cloud secrets.',
    points: [
      'The job needs permissions: id-token: write.',
      'The cloud trusts claims like sub (repo, branch, environment) you configure.',
      'Supported by AWS, Azure, Google Cloud, HashiCorp Vault and more.',
    ],
    code: `permissions:
  id-token: write
  contents: read`,
    source: S.oidc,
  },
  {
    id: 'se-pinning',
    topic: 'security',
    title: 'Pin third-party actions',
    tldr: 'Pinning to a full-length commit SHA is the safest way to reference an action version.',
    points: [
      'Tags and branches can be moved or deleted; a SHA cannot be silently changed.',
      'Dependabot version updates can keep pinned actions up to date.',
      'Dependabot alerts only cover actions using semantic versioning, not SHA pins.',
    ],
    code: `- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`,
    source: S.secureUse,
  },
  {
    id: 'se-injection',
    topic: 'security',
    title: 'Script injection',
    tldr: 'Never put untrusted input like ${{ github.event.issue.title }} directly into a run: script.',
    points: [
      'Expressions are evaluated before the shell runs, so input becomes code.',
      'Fix: pass the value through an intermediate environment variable.',
      'Or use an action that receives the value as an input argument.',
    ],
    code: `- env:
    TITLE: \${{ github.event.issue.title }}
  run: echo "$TITLE"`,
    source: S.scriptInjection,
  },
  {
    id: 'se-pr-target',
    topic: 'security',
    title: 'pull_request_target risks',
    tldr: 'pull_request_target runs in the base repo with secrets and a write token — never build untrusted PR code in it.',
    points: [
      'It uses the workflow from the base branch, not the PR.',
      'Checking out and executing the PR head is a "pwn request".',
      'Prefer pull_request for building and testing contributions.',
    ],
    source: S.prTarget,
  },
  {
    id: 'se-attestations',
    topic: 'security',
    title: 'Artifact attestations',
    tldr: 'Generate signed build provenance for artifacts; consumers verify it with gh attestation verify.',
    points: [
      'Needs permissions id-token: write and attestations: write.',
      'Helps reach SLSA build levels for supply-chain security.',
    ],
    source: S.attestations,
  },
];
