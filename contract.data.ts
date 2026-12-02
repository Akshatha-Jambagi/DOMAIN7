import { toContractSummaryDate } from 'utils/dates';

// Input values and expected text for contract.spec.ts. Expected text comes from the live Employment tab and contract wizard.

// The company's full-time week is 40 hours with a 200-hour leave entitlement, so 30 hours a week gives 150 hours
export const changeContractData = {
	newHoursPerWeek: '30',
	reasonForChange: 'Pay rise',
	summaryHours: '30 hours',
	addedMessageEnding: "'s contract has been added.",
	employmentTabContractedHours: /Contracted hours per week\s*30 hrs/,
	employmentTabMinLeaveEntitlement: /Min\. leave entitlement\s*150 hrs/,
	// The old contract in the history. Test employees are created starting 10 Sep 2023 on a 40-hour week.
	historyPreviousContractStartDate: 'Sun 10 Sep 2023',
	historyPreviousContractHours: /Employee contracted hours per week\s*40 hours/,
};

export const correctContractData = {
	newHoursPerWeek: '35',
	updatedMessageEnding: "'s contract has been updated.",
	employmentTabContractedHours: /Contracted hours per week\s*35 hrs/,
};

// The wizard accepts these values without an error. Its summary shows the limited values the contract would use.
export const contractLimitsData = {
	hoursAboveMaximum: '169',
	summaryHoursAtMaximum: '168 hours',
	startDateOutOfRange: '01/01/1900',
	// A start date before the allowed range is moved to today, e.g. "05 March 2026"
	summaryStartDateToday: toContractSummaryDate(new Date()),
	reasonForChange: 'Pay rise',
};
