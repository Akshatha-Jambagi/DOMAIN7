import { GlobalSetupResult } from '@bright/bright-playwright-common';

// What the company cache holds: IDs only, never the owner's token or the shared password
export type CachedCompany = Pick<
	GlobalSetupResult,
	'companyId' | 'companyName' | 'shardId' | 'tenant' | 'ownerEmail' | 'wptId'
> & { region: string };

// What tests get: the cached IDs plus the owner's token and the shared password, which the company fixture fills in
export type Company = CachedCompany & Pick<GlobalSetupResult, 'ownerToken'> & { password: string };
