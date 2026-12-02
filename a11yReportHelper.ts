/** Builds the rule-level payload for the dashboard and posts it. No selectors, HTML or text: pages render customer data. */

import { env } from 'config/env';
import { postScores } from 'services/a11yReportApi';
import { A11yAuditResult, A11yIssue, AxeViolationLike, LighthouseResultLike, ScorePayload } from 'types/a11y.types';

// The most issues the dashboard API accepts in one payload
const MAX_ISSUES = 300;

function axeIssues(violations: AxeViolationLike[]): A11yIssue[] {
	return violations.map(
		(violation): A11yIssue => ({
			tool: 'axe',
			ruleId: violation.id,
			impact: violation.impact ?? null,
			nodeCount: violation.nodes.length,
			helpUrl: violation.helpUrl ?? null,
		})
	);
}

// Failed binary audits score 0; null means not applicable. Lighthouse only has the help link inside the audit's
// markdown description.
function lighthouseIssues(lighthouse: LighthouseResultLike): A11yIssue[] {
	const auditRefs = lighthouse.categories.accessibility?.auditRefs ?? [];
	const failed = auditRefs
		.map(({ id }) => ({ id, audit: lighthouse.audits[id] }))
		.filter(({ audit }) => audit?.score === 0);
	return failed.map(
		({ id, audit }): A11yIssue => ({
			tool: 'lighthouse',
			ruleId: id,
			impact: null,
			nodeCount: audit?.details?.items?.length ?? 0,
			helpUrl: audit?.description?.match(/\]\((https:\/\/[^)\s]+)\)/)?.[1] ?? null,
		})
	);
}

/** Throws when Lighthouse produced no accessibility score, because the API requires one */
function buildPayload(pageName: string, { axeViolations, lighthouse }: A11yAuditResult): ScorePayload {
	const score = lighthouse.categories.accessibility?.score;
	if (typeof score !== 'number') {
		throw new Error(`Lighthouse produced no accessibility score for ${pageName}`);
	}
	const axe = axeIssues(axeViolations);
	const lighthouseFailures = lighthouseIssues(lighthouse);

	return {
		app: 'WebApp',
		page: pageName,
		branch: env.BUILD_SOURCEBRANCHNAME?.slice(0, 255),
		commitSha: env.BUILD_SOURCEVERSION?.slice(0, 64),
		buildId: env.BUILD_BUILDID?.slice(0, 64),
		accessibility: Math.round(score * 100),
		violations: lighthouseFailures.length,
		axeViolationCount: axe.length,
		axeNodeCount: axe.reduce((total, issue) => total + issue.nodeCount, 0),
		issues: [...axe, ...lighthouseFailures].slice(0, MAX_ISSUES),
	};
}

// The API key is sent to this URL, so it must be https (http only for a dashboard running locally)
function isAllowedApiUrl(value: string): boolean {
	try {
		const { protocol, hostname } = new URL(value);
		return protocol === 'https:' || (protocol === 'http:' && ['localhost', '127.0.0.1'].includes(hostname));
	} catch {
		return false;
	}
}

type Reporting = { url: string; apiKey: string } | { skipped: string };

/** On when the URL and key are set and the run is on master. `A11Y_REPORT_FORCE=true` overrides the branch rule. */
function reporting(): Reporting {
	const url = env.LIGHTHOUSE_API_URL;
	const apiKey = env.LIGHTHOUSE_DASHBOARD_API_KEY;
	if (!url || !apiKey) return { skipped: 'LIGHTHOUSE_API_URL or LIGHTHOUSE_DASHBOARD_API_KEY is not set' };
	if (!isAllowedApiUrl(url)) return { skipped: 'LIGHTHOUSE_API_URL must be https (or http on localhost)' };
	if (env.BUILD_SOURCEBRANCHNAME !== 'master' && !env.A11Y_REPORT_FORCE) return { skipped: 'not a master run' };
	return { url: url.replace(/\/+$/, ''), apiKey };
}

// The error name or network code only: the message can include the URL
function describeError(error: unknown): string {
	if (!(error instanceof Error)) return 'unknown error';
	if (error.name === 'TimeoutError') return 'timed out';
	// A refused "localhost" connection is an AggregateError, with the code on its inner errors
	const cause = error.cause as { code?: unknown; errors?: { code?: unknown }[] } | undefined;
	const code = cause?.code ?? cause?.errors?.[0]?.code;
	return typeof code === 'string' ? code : error.name;
}

type Attempt = { stored: boolean; result: string };

// One post. `result` is "HTTP <status>" or a network error code, never the error message.
async function attemptPost(url: string, apiKey: string, payload: ScorePayload): Promise<Attempt> {
	try {
		const status = await postScores(url, apiKey, payload);
		return { stored: status >= 200 && status < 300, result: `HTTP ${status}` };
	} catch (error) {
		return { stored: false, result: describeError(error) };
	}
}

// Retried only when the dashboard can't have stored the post. The API has no idempotency key, so a timeout (which may
// have been stored) isn't retried: a repeat would double a point on the chart.
const RETRYABLE_RESULTS = ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'HTTP 500', 'HTTP 502', 'HTTP 503', 'HTTP 504'];
const RETRY_DELAY_MS = 1_000;

export class A11yReportHelper {
	/**
	 * Posts the audit when reporting is on, retrying once when that's safe, and returns the accessibility score (0 to
	 * 100). A failed post is logged and never fails the test.
	 */
	async report(pageName: string, result: A11yAuditResult): Promise<number> {
		const payload = buildPayload(pageName, result);
		await this.post(pageName, payload);
		return payload.accessibility;
	}

	private async post(pageName: string, payload: ScorePayload): Promise<void> {
		const config = reporting();
		if ('skipped' in config) {
			console.log(`a11y reporting skipped for ${pageName} (score ${payload.accessibility}): ${config.skipped}`);
			return;
		}

		let attempt = await attemptPost(config.url, config.apiKey, payload);
		if (!attempt.stored && RETRYABLE_RESULTS.includes(attempt.result)) {
			console.warn(`a11y report for ${pageName}: ${attempt.result}, retrying once`);
			await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
			attempt = await attemptPost(config.url, config.apiKey, payload);
		}

		if (attempt.stored) {
			console.log(`a11y report for ${pageName} (score ${payload.accessibility}): ${attempt.result}`);
		} else {
			console.warn(`a11y report for ${pageName} not stored: ${attempt.result}`);
		}
	}
}
