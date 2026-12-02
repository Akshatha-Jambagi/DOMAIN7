/**
 * Blip (Time Tracking) Company Settings API Types
 * Mirrors BlipCompanySettingsType in the web app (app/react/pages/Blip/BlipSettings/types.ts)
 */

export type BlipClockingMode =
	| 'RemoteClockingEnabled'
	| 'OnSiteClockingEnabled'
	| 'RemoteClockingOutEnabled'
	| 'UserSpecificClockingModes';

export interface BlipCompanySettings {
	clockingMode: BlipClockingMode;
	webClockingEnabled: boolean;
	manualTimeEntryEnabled: boolean;
}
