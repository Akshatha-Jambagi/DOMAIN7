import { toInputDate, workingWednesday } from 'utils/dates';

// Last week: a change dated in the past is the employee's current role and salary, so the panels show it straight away
const effectiveDay = workingWednesday(-1);

export const roleInformationData = {
	jobTitle: 'HR Coordinator',
	effectiveDate: toInputDate(effectiveDay),
	contractType: 'Full-Time',
	noticePeriod: 4,
	noticePeriodUnit: 'weeks',
	reasonForChange: 'Job change',
};

export const salaryData = {
	amount: '35000',
	rate: 'Year',
	frequency: 'Monthly',
	effectiveDate: toInputDate(effectiveDay),
	reasonForChange: 'Pay rise',
	// The salary viewer's Amount/rate and Payment frequency
	expectedAmount: '35,000.00 per year',
	expectedFrequency: 'Monthly',
};
