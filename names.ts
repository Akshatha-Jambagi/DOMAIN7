import { randomBytes, randomInt } from 'node:crypto';

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Random upper- and lower-case letters, for names the API only accepts as letters (e.g. entitlement pattern names) */
export function randomLetters(length: number): string {
	return Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join('');
}

export function generateMailflareEmail(): string {
	const correlationId = randomBytes(6).toString('hex');
	return `hr.${correlationId}@mailflare.brighthr.email`;
}

/** A random 8-character hex suffix, for test data names that must be unique in the shared company */
export function randomSuffix(): string {
	return randomBytes(4).toString('hex');
}

/**
 * A name no other test will use, e.g. uniqueName('MCP Team') gives "MCP Team 3f9a01c2". Every test in a region shares
 * one company, so anything a test creates and then looks for (teams, folders, locations, notes) needs one.
 */
export function uniqueName(prefix: string): string {
	return `${prefix} ${randomSuffix()}`;
}
