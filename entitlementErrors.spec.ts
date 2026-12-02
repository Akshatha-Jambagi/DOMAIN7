import { test, expect } from 'fixtures';
import type { Page } from '@playwright/test';
import { isSicknessBalanceUrl } from 'pages/sicknessForm.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { SicknessHelper } from 'helpers/sicknessHelper';
import { entitlementErrorsData } from './data/entitlementErrors.data';

type EntitlementPatternResponse = { status: number } | { errorCode: string };

// The Employment tab asks for the employee's sickness pattern and shows "Assign a sickness entitlement" when there isn't
// one. Only a 204 means there's no pattern: any other failure should show a message for that error instead. Every
// employee here has a pattern, and the pattern request is answered by the test, so the banner can only come from the
// response the test gives.
test.describe("Sickness entitlement pattern errors on the employee profile's Employment tab", () => {
	let employeeProfilePage: EmployeeProfilePage;
	let sicknessHelper: SicknessHelper;

	test.beforeEach(({ page, company }) => {
		employeeProfilePage = new EmployeeProfilePage(page);
		sicknessHelper = new SicknessHelper(company);
	});

	/** Answers every sickness pattern request with the given status, or fails it with the given abort error code */
	async function answerPatternRequests(page: Page, response: EntitlementPatternResponse): Promise<void> {
		await page.route(isSicknessBalanceUrl, (route) =>
			'errorCode' in response
				? route.abort(response.errorCode)
				: route.fulfill({
						status: response.status,
						contentType: 'application/json',
						body: response.status === 204 ? '' : JSON.stringify({ errors: [] }),
				  })
		);
	}

	async function expectErrorMessageWithoutBanner(message: string): Promise<void> {
		await test.step(`Verify "${message}" is shown and the employee isn't prompted to assign a pattern`, async () => {
			await expect(employeeProfilePage.employment.sicknessEntitlementErrorAlert).toHaveText(message);
			await expect(employeeProfilePage.employment.getSicknessEntitlementAlert()).toBeHidden();
		});
	}

	test('A 204 prompts to assign a pattern', async ({ page, loginAsAdmin, hoursEmployee }) => {
		await sicknessHelper.assignNewPattern(hoursEmployee.guid);
		await answerPatternRequests(page, { status: entitlementErrorsData.noPatternStatus });
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		await employeeProfilePage.openEmployment();

		await expect(employeeProfilePage.employment.getSicknessEntitlementAlert()).toBeVisible();
	});

	for (const { status, message } of entitlementErrorsData.errorResponses) {
		test(`A ${status} shows its error message instead of prompting to assign a pattern`, async ({
			page,
			loginAsAdmin,
			hoursEmployee,
		}) => {
			await sicknessHelper.assignNewPattern(hoursEmployee.guid);
			await answerPatternRequests(page, { status });
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openEmployment();

			await expectErrorMessageWithoutBanner(message);
		});
	}

	for (const { name, errorCode } of entitlementErrorsData.connectionFailures) {
		test(`A ${name} shows the connection message instead of prompting to assign a pattern`, async ({
			page,
			loginAsAdmin,
			hoursEmployee,
		}) => {
			await sicknessHelper.assignNewPattern(hoursEmployee.guid);
			await answerPatternRequests(page, { errorCode });
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openEmployment();

			await expectErrorMessageWithoutBanner(entitlementErrorsData.connectionFailureMessage);
		});
	}
});
