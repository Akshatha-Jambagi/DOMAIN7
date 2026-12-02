import { JwtPayload } from '@cfworker/jwt';
import type { Ai, KVNamespace } from '@cloudflare/workers-types';
import { AuthToken } from 'bright-utils/getClaims';

export interface Data {
	decodedToken: AuthToken;
	encodedToken: string;
	user: User;
}

export interface Env {
	BRIGHT_SERVICES: string;
	JWT_AUDIENCE: string;
	JWT_ISSUER: string;
	ORG_CHARTS: KVNamespace;
	AI?: Ai;
	AI_GATEWAY?: string;
	ANZ_SF_CLIENT_ID: string;
	ANZ_SF_CLIENT_SECRET: string;
}

export type DecodedToken = AuthToken & JwtPayload;

export class User {
	readonly companyGuid: string;

	readonly employeeGuid: string;

	readonly isAdmin: boolean;

	constructor(decodedToken: DecodedToken) {
		this.companyGuid = decodedToken.company_id;
		this.employeeGuid = decodedToken.sub;
		this.isAdmin = decodedToken.role.includes('HrAdministrator');
	}
}
