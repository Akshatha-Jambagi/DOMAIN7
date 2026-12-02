export const entitlementErrorsData = {
	// Only this response means the employee has no pattern, so it's the only one that should prompt to assign one
	noPatternStatus: 204,
	errorResponses: [
		{
			status: 400,
			message:
				"We couldn't retrieve entitlement information due to an invalid request. Please refresh and try again.",
		},
		{ status: 401, message: 'Your session has expired. Please sign in again.' },
		// Without the payroll error code, which the screen handles separately
		{ status: 403, message: "You do not have permission to view this employee's entitlement information." },
		{ status: 404, message: 'The requested entitlement information could not be found.' },
		{ status: 429, message: 'Too many requests have been made. Please try again shortly.' },
		{ status: 500, message: "We're unable to retrieve entitlement information right now. Please try again later." },
		{ status: 502, message: "We're unable to retrieve entitlement information right now. Please try again later." },
		{ status: 503, message: "We're unable to retrieve entitlement information right now. Please try again later." },
	],
	// Playwright's abort error codes for a request that never gets a response
	connectionFailures: [
		{ name: 'network failure', errorCode: 'failed' },
		{ name: 'timeout', errorCode: 'timedout' },
	],
	connectionFailureMessage: "We couldn't connect to the service. Check your connection and try again.",
};
