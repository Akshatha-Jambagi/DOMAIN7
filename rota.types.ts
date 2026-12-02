/**
 * Rota Management API Types
 * Data contracts for rota, shift, and employee assignment operations
 */

export interface RotaRequest {
	name: string;
	startLocalDate: string;
	duration: number;
	isCalendarMonth: boolean;
}

export interface AddEmployeeToRotaRequest {
	employeeIds: string[];
}

export interface Participant {
	guid: string;
	name: string;
}

export interface RotaShiftRequest {
	startLocalDateTime: string;
	endLocalDateTime: string;
	participants: Participant[];
	notes: null | string;
	label: Record<string, unknown>;
	breakDuration: Record<string, unknown>;
}

// A shift slot has the same shape as a shift; the separate name keeps the two API calls distinct where they're used
export type RotaShiftSlotRequest = RotaShiftRequest;

export interface OpenShiftSettingsRequest {
	openShifts: boolean;
	[key: string]: unknown;
}
