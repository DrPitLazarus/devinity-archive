#!/usr/bin/env node
/**
 * Build locally and force-push only the runtime bundle (`build/`, `package.json`,
 * `pnpm-lock.yaml`, and runtime `Dockerfile`) to a `deploy` branch so Coolify
 * never has to run Vite/TypeScript builds on the VPS.
 *
 * Adapted from goi-library/scripts/deploy-branch.js.
 *
 * Env overrides (optional):
 *   DEPLOY_REMOTE=origin
 *   DEPLOY_BRANCH=deploy
 *
 * Flags:
 *   --skip-build   reuse existing app/build/
 *   --dry-run      stage and commit in temp dir without pushing
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');

const SKIP_BUILD = process.argv.includes('--skip-build');
const DRY_RUN = process.argv.includes('--dry-run');
const DEPLOY_REMOTE = process.env.DEPLOY_REMOTE || 'origin';
const DEPLOY_BRANCH = process.env.DEPLOY_BRANCH || 'deploy';

function run(cmd, args, options = {}) {
	return execFileSync(cmd, args, {
		stdio: 'inherit',
		...options
	});
}

function capture(cmd, args, options = {}) {
	return execFileSync(cmd, args, {
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
		...options
	}).trim();
}

function tryCapture(cmd, args, options = {}) {
	try {
		return capture(cmd, args, options);
	} catch {
		return '';
	}
}

if (!SKIP_BUILD) {
	console.log('Building production bundle (pnpm run build)...');
	run('pnpm', ['run', 'build'], { cwd: appDir, shell: process.platform === 'win32' });
}

const buildDir = path.join(appDir, 'build');
const buildEntry = path.join(buildDir, 'index.js');
const packageJsonPath = path.join(appDir, 'package.json');
const lockfilePath = path.join(appDir, 'pnpm-lock.yaml');
const dockerfilePath = path.join(appDir, 'Dockerfile.deploy');

for (const requiredPath of [buildEntry, packageJsonPath, lockfilePath, dockerfilePath]) {
	if (!fs.existsSync(requiredPath)) {
		console.error(`Missing required file: ${requiredPath}`);
		process.exit(1);
	}
}

const remoteUrl = tryCapture('git', ['remote', 'get-url', DEPLOY_REMOTE], { cwd: appDir });
if (!remoteUrl && !DRY_RUN) {
	console.error(`Git remote "${DEPLOY_REMOTE}" is not configured yet.`);
	process.exit(1);
}

const shortSha = tryCapture('git', ['rev-parse', '--short', 'HEAD'], { cwd: appDir }) || 'unknown';
const sourceBranch = tryCapture('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: appDir }) || 'unknown';
const gitUserName = tryCapture('git', ['config', 'user.name'], { cwd: appDir });
const gitUserEmail = tryCapture('git', ['config', 'user.email'], { cwd: appDir });

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'devinity-deploy-'));

try {
	console.log(`Staging runtime artifacts in ${tempDir}...`);
	fs.cpSync(buildDir, path.join(tempDir, 'build'), { recursive: true });
	fs.copyFileSync(packageJsonPath, path.join(tempDir, 'package.json'));
	fs.copyFileSync(lockfilePath, path.join(tempDir, 'pnpm-lock.yaml'));
	fs.copyFileSync(dockerfilePath, path.join(tempDir, 'Dockerfile'));

	run('git', ['init', '-b', DEPLOY_BRANCH], { cwd: tempDir });
	run('git', ['config', 'core.autocrlf', 'false'], { cwd: tempDir });
	if (gitUserName) run('git', ['config', 'user.name', gitUserName], { cwd: tempDir });
	if (gitUserEmail) run('git', ['config', 'user.email', gitUserEmail], { cwd: tempDir });

	run('git', ['add', '-A'], { cwd: tempDir });
	const timestamp = new Date().toISOString();
	const commitMsg = `Deploy ${sourceBranch}@${shortSha} (${timestamp})`;
	run('git', ['commit', '--no-gpg-sign', '-m', commitMsg], { cwd: tempDir });

	if (DRY_RUN) {
		console.log(`[dry-run] Skipping push to ${remoteUrl || `<${DEPLOY_REMOTE}>`} (${DEPLOY_BRANCH}).`);
	} else {
		console.log(`Force-pushing ${DEPLOY_BRANCH} to ${DEPLOY_REMOTE} (${remoteUrl})...`);
		run('git', ['push', '--force', remoteUrl, `${DEPLOY_BRANCH}:${DEPLOY_BRANCH}`], {
			cwd: tempDir
		});
		console.log(`Done! Pushed ${DEPLOY_BRANCH} (${commitMsg}).`);
	}
} finally {
	fs.rmSync(tempDir, { recursive: true, force: true });
}
