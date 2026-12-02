/**
 * POST v1/performance/goal: a new goal, as the app's goal form sends it (GoalEditorForm). Dates are yyyy-MM-dd. A
 * Yes/No (Boolean) goal is sent as 0 to 100. The form always sends a currency in unit, the region's by default.
 */
export type CreateGoalRequest = {
	title: string;
	description: string | null;
	startDate: string;
	dueDate: string;
	assignedToId: string;
	goalType: 'Boolean' | 'Numeric' | 'Monetary';
	goalDirection: 'Ascending' | 'Descending';
	startValue: number;
	targetValue: number;
	unit: string;
	goalStatus: 'ToDo';
};
