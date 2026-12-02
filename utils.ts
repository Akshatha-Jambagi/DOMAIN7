import { type WhoAmIResponse } from 'bright-services/whoami';
import { type AuthToken } from 'bright-utils/getClaims';
import { type GetUserResponse, type RoleNames } from 'bright-services/user';

// IMPORTANT - THIS UTILITY EXISTS IN 2 PLACES BECAUSE CF FUNCTIONS MUST HAVE ISOLATED CODE - KEEP IN SYNC WITH app/react/services/user/utils.ts

/** Utility function to combine token and whoAmI data into user details object */
export function createUserDetails(
	token: AuthToken,
	whoAmIResponse: WhoAmIResponse
): GetUserResponse {
	const userDetails: GetUserResponse = {
		id: whoAmIResponse.employeeId,
		guid: whoAmIResponse.employeeGuid,
		email: token.email,
		roles: token.role as RoleNames[],
		firstname: whoAmIResponse.firstName,
		lastname: whoAmIResponse.lastName,
		fullName: `${whoAmIResponse.firstName} ${whoAmIResponse.lastName}`,
		jobTitle: whoAmIResponse.jobTitle,
		jurisdiction: whoAmIResponse.employeeJurisdiction,
		timezone: whoAmIResponse.employeeTimeZone,
		profileImage: whoAmIResponse.profileImage,
		isVariableWorker: whoAmIResponse.variableWorker,
		hasSubordinates: whoAmIResponse.hasSubordinates,
		isPointOfContact: whoAmIResponse.isPointOfContact,
		packageType: token.package || 'unknown',
		features: {
			payroll:
				token.role.includes('Payroll') ||
				token.role.includes('HrAdministrator'),
		},
		company: {
			id: whoAmIResponse.companyId,
			guid: token.company_id,
			classificationId: whoAmIResponse.companyClassificationTypeId,
			jurisdiction: whoAmIResponse.companyJurisdictionName,
			timezone: whoAmIResponse.companyTimeZone,
		},
	};
	return userDetails;
}
