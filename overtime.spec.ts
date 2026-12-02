import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { OvertimeHelper } from 'helpers/overtimeHelper';
import { overtimeData, toilNavigationData, toilOvertimeData, useToilData } from './data/overtime.data';

// Regression only: smoke logs overtime as TOIL in the describe below
test.describe('Employee profile: overtime', { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		await employeeProfilePage.openOvertime();
	});

	test('An admin logs paid overtime for an employee, and it is saved', async () => {
		await test.step('Log 8 hours 30 minutes of paid overtime', async () => {
			await employeeProfilePage.overtime.navigateToLogOvertime();
			await employeeProfilePage.overtime.logOvertime(overtimeData);
			await expect(employeeProfilePage.overtime.overtimeAddedDialog).toBeVisible();
			await employeeProfilePage.overtime.returnToProfileFromOvertimeConfirmation();
		});

		await test.step('Reload and see the overtime logged and listed', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.overtimeLoggedText).toHaveText(overtimeData.expectedLoggedText);
			await expect(employeeProfilePage.overtime.getOvertimeEntry(overtimeData.notes)).toBeVisible();
		});
	});

	test('Use TOIL opens the employee’s TOIL page', async ({ page, hoursEmployee }) => {
		await employeeProfilePage.overtime.clickUseTOILLink();

		await expect(page).toHaveURL(toilNavigationData.toilPageUrl);
		await expect(employeeProfilePage.overtime.toilPageHeading).toContainText(hoursEmployee.firstName);
		await expect(employeeProfilePage.overtime.backToProfileFromTOILLink).toBeVisible();
	});
});

// Overtime the owner logs with a reward is approved straight away, so none of these go through the pending requests
// that other specs check are empty. Overtime the edit, cancel and booking tests start from is logged through the API
// before the profile opens.
test.describe('Employee profile: overtime as TOIL', { tag: Tags.Regression }, () => {
	let employeeProfilePage: EmployeeProfilePage;

	test.beforeEach(({ page }) => {
		employeeProfilePage = new EmployeeProfilePage(page);
	});

	test(
		'An admin logs overtime as TOIL, and it adds to the TOIL balance',
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, hoursEmployee }) => {
			await test.step('Log 2 hours of overtime as TOIL', async () => {
				await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
				await employeeProfilePage.openOvertime();
				await employeeProfilePage.overtime.navigateToLogOvertime();
				await employeeProfilePage.overtime.logOvertime(toilOvertimeData);
				await expect(employeeProfilePage.overtime.overtimeAddedDialog).toBeVisible();
				await employeeProfilePage.overtime.returnToProfileFromOvertimeConfirmation();
			});

			await test.step('Reload and see a TOIL balance of 2 hours', async () => {
				await employeeProfilePage.reload();
				await employeeProfilePage.openOvertime();
				await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(toilOvertimeData.twoHoursBalance);
			});
		}
	);

	test('An admin changes TOIL overtime to 3 hours, and the TOIL balance follows', async ({
		loginAsAdmin,
		hoursEmployee,
		company,
	}) => {
		await new OvertimeHelper(company).logApprovedToil(
			hoursEmployee,
			toilOvertimeData.setUpHours,
			toilOvertimeData.notes
		);

		await test.step('Open the overtime and see 2 hours of TOIL', async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(toilOvertimeData.twoHoursBalance);
		});

		await test.step('Change it to 3 hours', async () => {
			await employeeProfilePage.overtime.changeOvertimeHours(toilOvertimeData.notes, toilOvertimeData.newHours);
			await expect(employeeProfilePage.overtime.overtimeAddedDialog).toBeVisible();
			await employeeProfilePage.overtime.returnToProfileFromOvertimeConfirmation();
		});

		await test.step('Reload and see a TOIL balance of 3 hours', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(toilOvertimeData.threeHoursBalance);
		});
	});

	test('An admin cancels TOIL overtime, and the TOIL balance goes back to nothing', async ({
		loginAsAdmin,
		hoursEmployee,
		company,
	}) => {
		await new OvertimeHelper(company).logApprovedToil(
			hoursEmployee,
			toilOvertimeData.setUpHours,
			toilOvertimeData.notes
		);

		await test.step('Open the overtime and see 2 hours of TOIL', async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(toilOvertimeData.twoHoursBalance);
		});

		await test.step('Cancel it, giving a reason', async () => {
			await employeeProfilePage.overtime.cancelOvertime(toilOvertimeData.notes, toilOvertimeData.cancelReason);
			await expect(employeeProfilePage.overtime.cancelOvertimeDialog).toBeHidden();
		});

		await test.step('Reload and see a TOIL balance of nothing', async () => {
			await employeeProfilePage.reload();
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(toilOvertimeData.emptyBalance);
		});
	});

	test('An admin books TOIL for an employee, and it comes off their TOIL balance', async ({
		loginAsAdmin,
		hoursEmployee,
		company,
	}) => {
		await new OvertimeHelper(company).logApprovedToil(
			hoursEmployee,
			useToilData.setUpHours,
			useToilData.setUpNotes
		);

		await test.step('Open the overtime and see 3 hours of TOIL', async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(useToilData.threeHoursBalance);
		});

		await test.step('Book 2 hours of TOIL on an upcoming day', async () => {
			await employeeProfilePage.overtime.clickUseTOILLink();
			await employeeProfilePage.overtime.bookToil(useToilData);
			await expect(employeeProfilePage.overtime.toilAbsenceAddedMessage).toBeVisible();
		});

		await test.step('Go back to the profile and see a TOIL balance of 1 hour', async () => {
			await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
			await employeeProfilePage.openOvertime();
			await expect(employeeProfilePage.overtime.toilBalanceText).toHaveText(useToilData.oneHourBalance);
		});
	});
});
