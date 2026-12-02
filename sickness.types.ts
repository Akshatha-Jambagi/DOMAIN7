export type Duration = {
	hours: number | null;
	minutes: number | null;
	days: number | null;
};

export type HoursAndMinutes = { hours: number; minutes: number };

export type SicknessDateTimeWindow = {
	startDate?: string;
	startTime?: string;
	endDate?: string;
	endTime?: string;
};

export type SicknessTimeRequest = {
	startDate?: string;
	startTime?: string;
	endDate?: string;
	endTime?: string;
	estimatedEndDate?: string;
	estimatedEndTime?: string;
	duration?: Duration;
	notes?: string;
	isOngoing?: boolean;
	isCertified?: boolean;
	sicknessReasonId?: number;
	sicknessPayment?: {
		duration: Duration | null;
		isPaid: boolean;
	};
	entitlementDeduction?: Duration;
	hasDocuments?: boolean;
};

export type SicknessRecord = SicknessTimeRequest & {
	sicknessGuid: string;
	employeeGuid: string;
};

export type UpdateEmployeeEntitlementPatternRequest = {
	absenceType: number;
	assignmentId: number;
	employeeGuid: string;
	duration: Duration;
};

export type OverrideEmployeeEntitlementRequest = {
	absenceType: number;
	assignmentId: number;
	openingBalance: Duration;
};

export enum AbsenceTypes {
	Sickness = 3,
}

export enum EntitlementPeriodId {
	Rolling = 0,
	Fixed = 1,
	Accrual = 2,
}

export enum AccrualStartType {
	None = 0,
	ContractStart = 1,
	AssignmentStart = 2,
}

export type AccrualRule = {
	rateId?: number;
	// The day and month the periodic addition is awarded; null awards it on the employee's work anniversary
	openingBalanceEndsOn?: { day: number; month: number } | null;
	accrualStartTypeId?: AccrualStartType;
};

export type EntitlementPatternCreateRequest = {
	patternName: string;
	patternDuration: Duration;
	entitlementTypeId: number;
	entitlementPeriodId: number;
	startDay: number;
	startMonth: number;
	absenceTypeId: number;
	accrualRule?: AccrualRule;
	assignees?: Array<{
		employeeGuid: string;
		openingBalance: Duration;
	}>;
};

export type EntitlementPattern = {
	id: number;
	patternName: string;
	patternDuration: Duration;
	entitlementTypeId: number;
	entitlementPeriodId: number;
	startDay: number;
	startMonth: number;
};

export type EntitlementBalance = {
	taken: HoursAndMinutes;
	total: HoursAndMinutes;
};

/** The balance request the add sickness screen made for the date entered */
export type EntitlementBalanceResponse = {
	asOf: string | null;
	status: number;
	balance: EntitlementBalance | null;
	errorCodes: string[];
};

/** The form's balance request, with asOf as the form asked for it and as it was actually sent */
export type RewrittenEntitlementBalanceResponse = EntitlementBalanceResponse & { requestedAsOf: string | null };

export type createSicknessEntitlementResponse = {
	sicknessGuid: string;
	timelineGroupId: number;
};

export type AssignPatternRequest = {
	patternId: number;
	absenceTypeId: number;
	shouldReassign: boolean;
	assignees: Array<{
		employeeGuid: string;
		// null leaves the balance to the API, e.g. for an employee whose sickness records need review
		openingBalance: Duration | null;
	}>;
};

/** Each assignee's opening balance from an AssignPatternRequest, by employee guid */
export type OpeningBalancesByEmployee = Map<string, AssignPatternRequest['assignees'][number]['openingBalance']>;

export type CompanySettingsRequest = {
	companyName: string;
	showEmailAddresses: boolean;
	allowCarryOver: boolean;
	allowConflictsBetweenEmployeesNotInTeams: boolean;
	futureHolidayCancelRequiresApproval: boolean;
	hideSicknessEntitlement?: boolean;
	allowNegativeBalance: boolean;
};

/** A row of GET /absence/entitlement/employee/{guid}/pattern/history. Override is shown as Adjustment. */
export type SicknessHistoryItem = {
	id: number;
	changedBy: { userGuid: string; fullName: string } | null;
	changeDate: string;
	entitlementStartDate: string;
	entitlementResetDate: string;
	entitlement: Duration;
	change: {
		changedByUserId: number | null;
		patternId: number;
		patternName: string;
		eventType: 'Assign' | 'Override';
		newDuration: Duration;
		oldDuration?: Duration;
	};
};

export type SicknessReasonsResponse = {
	sicknessReasons: SicknessReason[];
};

export type SicknessReason = {
	id: number;
	reason: string;
	localization: {
		region: string;
		reason: string;
	};
};

export type SicknessRecordResponse = {
	sicknessGuid: string;
	employeeGuid: string;
	firstName: string;
	lastName: string;
	employmentType: string;
	durationUnit: string;
	startDate: string;
	startTime: string;
	endDate: string;
	endTime: string;
	estimatedEndDate: string;
	estimatedEndTime: string;
	duration: { hours: number; minutes: number; days: number };
	notes: string;
	isOngoing: boolean;
	isFitNoteRequired: boolean;
	hasDocument: boolean;
	hasFitNote: boolean;
	hasSupportingDocuments: boolean;
	estimatedDurationInDays: number;
	periods: Array<{
		sicknessGuid: string;
		employeeGuid: string;
		sicknessPeriodGuid: string;
		startDate: string;
		startTime: string;
		endDate: string;
		endTime: string;
		duration: { hours: number; minutes: number; days: number };
	}>;
	sicknessPayment: {
		duration: { hours: number; minutes: number; days: number } | null;
		isPaid: boolean;
	};
	isCertified: boolean;
	sicknessReason: SicknessReason;
	returnToWorkCompleted: boolean;
	_links: Record<string, string>;
	_embedded: Record<string, string>;
};
