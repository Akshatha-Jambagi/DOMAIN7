export type WorkingPatternShift = {
	startPoint: string;
	workingDurationMinutes: number;
	breakDurationMinutes: number;
	dayOffset: number;
};

export type WorkingPatternRequest = {
	name: string;
	isDefault: boolean;
	patternLength: number;
	startDate: string;
	publicHolidayPolicy: 'Worked' | 'NotWorkedDeducted' | 'NotWorkedNotDeducted';
	shifts: WorkingPatternShift[];
};

// One pattern as GET /v1/wtp lists it. Only id, name and isDefault are relied on; any other fields the API sends are kept as they are
export type WorkingPatternListItem = {
	id: number;
	name: string;
	isDefault: boolean;
	[field: string]: unknown;
};

// One entry of GET /v1/wtp/employee/{guid}: an employee's assignment to a working time pattern. Only patternId and
// isCurrent are relied on; the API also sends the assignment's dates and the whole pattern with its shifts.
export type EmployeePatternAssignment = {
	patternId: number;
	isCurrent: boolean;
	[field: string]: unknown;
};

export type AverageWorkingTime = {
	averageWorkingWeek: { hours: number; minutes: number };
	averageWorkingDay: { hours: number; minutes: number };
};
