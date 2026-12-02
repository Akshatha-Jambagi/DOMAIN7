export type AnnualLeaveRequest = {
	details: string;
	startLocalDate: string;
	endLocalDate: string;
	userId: string;
	startLocalTime: string;
	endLocalTime: string;
};

export type LatenessRequest = {
	lateLocalDate: string;
	description: string;
	duration: number;
};

export type OtherAbsenceRequest = {
	details: string;
	startDate: string;
	endDate: string;
	startTime: string;
	endTime: string;
};

// Company-wide leave such as shutdown periods, booked from the calendar's Mandatory leave tab. employees are user GUIDs.
export type MandatoryLeaveRequest = {
	name: string;
	startDate: string;
	endDate: string;
	notes: string;
	deduct: boolean;
	NewEmployeesInherit: boolean;
	employees: string[];
};

export const UK_OTHER_ABSENCE_TYPE_KEYS = [
	'adoption',
	'antenatal-leave',
	'bereavement-leave',
	'compassionate-leave',
	'dental-appointment',
	'doctors-appointment',
	'jury-service',
	'lay-off',
	'maternity-leave',
	'neonatal-care-leave',
	'other-absence',
	'parental-bereavement-leave',
	'parental-leave',
	'paternity-leave',
	'self-isolation',
	'shared-parental-leave',
	'suspension-paid',
	'suspension-unpaid',
	'time-off-for-dependants',
	'time-off-in-lieu',
	'training-events',
	'unauthorised-absence',
	'unpaid-leave',
	'unpaid-leave-for-medical-care',
] as const;

export const AU_OTHER_ABSENCE_TYPE_KEYS = [
	'community-service-leave',
	'compassionate-leave',
	'compassionate-leave-unpaid',
	'family-and-domestic-violence-leave',
	'long-service-leave',
	'other-absence',
	'parental-leave',
	'parental-leave-unpaid',
	'self-isolation',
	'time-off-in-lieu',
	'unauthorised-absence',
	'unpaid-leave',
] as const;

export type UkOtherAbsenceTypeKey = typeof UK_OTHER_ABSENCE_TYPE_KEYS[number];
export type AuOtherAbsenceTypeKey = typeof AU_OTHER_ABSENCE_TYPE_KEYS[number];
export type OtherAbsenceTypeKey = UkOtherAbsenceTypeKey | AuOtherAbsenceTypeKey;

export type AbsenceTypeBehaviour = 'annual-leave' | 'lateness' | 'sickness' | 'toil' | 'other';

export type AbsenceType = {
	id: number;
	behaviour: AbsenceTypeBehaviour;
	ordinal: number;
	localName: string;
	restricted?: boolean;
	_links: Record<string, { href: string; method: string }>;
};

export type AbsenceTypesResponse = Record<string, AbsenceType>;

export type OtherAbsenceTypeSummary = Pick<AbsenceType, 'id' | 'behaviour' | 'localName'> & {
	key: string;
	restricted: boolean;
};
