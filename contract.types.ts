type HoursAndMinutes = { hours: number; minutes: number };

// The body the profile's change contract wizard posts to employee/{employeeId}/contract when it changes an employee to
// variable hours (AddNewContract/index.js in the web app). A variable contract has no working time pattern.
export type VariableContractRequest = {
	effectiveFrom: string;
	annualEntitlement: HoursAndMinutes;
	combinedProRataAnnualEntitlement: HoursAndMinutes;
	averageWorkingWeek: HoursAndMinutes;
	fullTimeEquivalentAnnualEntitlement: HoursAndMinutes;
	fullTimeEquivalentWorkingWeek: HoursAndMinutes;
	minimumDaysPerWeek: number;
	reasonKey: string;
	note: string;
	employmentType: 'Variable';
};
