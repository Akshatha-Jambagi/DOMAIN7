/**
 * Clock-in Location (Blip) API Types
 * Data contracts for creating clock-in locations
 */

/** A location as GET v1/blip/location lists it; only the fields tests use */
export interface ClockInLocation {
	id: string;
	name: string;
}

export interface ClockInLocationRequest {
	name: string;
	address: string;
	latitude: string;
	longitude: string;
	radius: number;
	geofenceEnabled: boolean;
	privateAccessors: string[];
}
