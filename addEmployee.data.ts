import { startOfToday } from 'date-fns';
import { toInputDate } from 'utils/dates';

export const addEmployeeData = {
	employeesNavLabel: 'Employees',
	firstName: 'AutoTest',
	title: 'Mr',
	// The details step's validation: an address with no @, and (in the spec) the owner's email, which is always in use
	invalidEmail: 'not-an-email-address',
	startDate: startOfToday(),
	startDateInputValue: toInputDate(startOfToday()),
	publicHoliday: 'ENGLANDANDWALES',
	employeeType: 'Regular',
	entitlementUnit: 'hours',
	// The full allowance of the pattern SicknessHelper.createUnassignedPattern() creates (FULL_ALLOWANCE, 28 hours in
	// helpers/sicknessEntitlementRequestHelper), as formatBalance in utils/pclaAccrualMaths shows it
	expectedSicknessBalance: '28h 0m',
};
