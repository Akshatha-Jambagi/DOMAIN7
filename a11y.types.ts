export type IssueImpact = 'minor' | 'moderate' | 'serious' | 'critical';

/** One failing rule from one tool. No selectors, HTML or text: pages render customer data. */
export type A11yIssue = {
	tool: 'axe' | 'lighthouse';
	ruleId: string;
	impact: IssueImpact | null;
	nodeCount: number;
	helpUrl: string | null;
};

/** Body of POST /api/lighthouse-scores on the repo-stats dashboard */
export type ScorePayload = {
	app: 'WebApp';
	page: string;
	branch?: string;
	commitSha?: string;
	buildId?: string;
	accessibility: number;
	/** Lighthouse audits scoring 0, not an axe count */
	violations: number;
	axeViolationCount: number;
	axeNodeCount: number;
	issues: A11yIssue[];
};

/** The parts of an axe violation the audit uses */
export type AxeViolationLike = {
	id: string;
	impact?: IssueImpact | null;
	helpUrl?: string;
	nodes: unknown[];
};

/** The parts of a Lighthouse result the audit uses. `score` is 0 to 1, or null when not scored. */
export type LighthouseResultLike = {
	/** The page Lighthouse ended on, which differs from the one requested after a redirect */
	finalDisplayedUrl?: string;
	categories: { accessibility?: { score: number | null; auditRefs: { id: string }[] } };
	audits: Record<string, { score: number | null; description?: string; details?: { items?: unknown[] } } | undefined>;
};

export type AxeScope = {
	include?: string | string[];
	exclude?: string | string[];
};

export type A11yAuditResult = {
	axeViolations: AxeViolationLike[];
	lighthouse: LighthouseResultLike;
};
