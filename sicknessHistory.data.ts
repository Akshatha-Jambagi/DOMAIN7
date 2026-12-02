import { SicknessHistoryItem } from 'types/sickness.types';

const assignRow: SicknessHistoryItem = {
	id: 1,
	changedBy: { userGuid: '00000000-0000-0000-0000-000000000001', fullName: 'Test Owner' },
	changeDate: '2026-04-24',
	entitlementStartDate: '2026-02-10',
	entitlementResetDate: '',
	entitlement: { days: 5, hours: null, minutes: null },
	change: {
		changedByUserId: 1,
		patternId: 1,
		patternName: 'Test pattern',
		eventType: 'Assign',
		newDuration: { days: 5, hours: null, minutes: null },
	},
};

// An Override is shown as an Adjustment, with the change from the old to the new entitlement and the date it resets
const adjustmentRow: SicknessHistoryItem = {
	id: 2,
	changedBy: { userGuid: '00000000-0000-0000-0000-000000000002', fullName: 'Test Admin' },
	changeDate: '2026-10-15',
	entitlementStartDate: '2026-10-15',
	entitlementResetDate: '2027-01-01',
	entitlement: { days: 8, hours: null, minutes: null },
	change: {
		changedByUserId: 2,
		patternId: 1,
		patternName: 'Test pattern',
		eventType: 'Override',
		oldDuration: { days: 5, hours: null, minutes: null },
		newDuration: { days: 8, hours: null, minutes: null },
	},
};

export const sicknessHistoryData = {
	// UK names; AU shows "Assigned pattern start" and "Pattern name" for the last two
	columnHeaders: {
		actionedDate: 'Actioned date',
		entitlementStart: 'Entitlement start',
		entitlement: 'Entitlement',
	},
	// Followed by the employee's first name
	emptyStateHeadingPrefix: 'No sickness entitlement assigned to',
	assignType: 'Assign',
	adjustmentType: 'Adjustment',
	adjustmentRow,
	adjustmentChangedBy: 'Test Admin',
	// entitlementResetDate in the app's long date format
	adjustmentResetText: '(resets Fri 1 Jan 2027)',
	assignAndAdjustmentRows: [assignRow, adjustmentRow],
};
