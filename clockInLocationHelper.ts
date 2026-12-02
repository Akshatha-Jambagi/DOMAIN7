/**
 * Clock-in Location Test Helper
 * Sets up clock-in locations via the API so Who's In tests don't depend on the address search UI
 */

import { Company } from 'types/company.types';
import { ClockInLocationRequest } from 'types/clockInLocation.types';
import { addClockInLocation, getClockInLocations } from 'services/clockInLocationApi';

const DEFAULT_CLOCK_IN_LOCATION: Omit<ClockInLocationRequest, 'name'> = {
	address: 'London, UK',
	latitude: '51.5072178',
	longitude: '-0.1275862',
	radius: 200,
	geofenceEnabled: true,
	privateAccessors: [],
};

export class ClockInLocationHelper {
	constructor(private readonly company: Company) {}

	/**
	 * Create a public clock-in location with the given (unique) name
	 */
	async createLocation(
		name: string,
		overrides: Partial<Omit<ClockInLocationRequest, 'name'>> = {}
	): Promise<{ [key: string]: unknown }> {
		return addClockInLocation(this.company.ownerToken, { ...DEFAULT_CLOCK_IN_LOCATION, ...overrides, name });
	}

	/**
	 * The id of the location with this (unique) name, as the clock-in modal uses it. Read from the list, as the app does
	 * after creating one, rather than from the create response.
	 */
	async getLocationId(name: string): Promise<string> {
		const location = (await getClockInLocations(this.company.ownerToken)).find((each) => each.name === name);
		if (!location) {
			throw new Error(`Clock-in location "${name}" is not listed`);
		}
		return location.id;
	}
}
