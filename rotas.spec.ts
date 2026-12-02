import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { RotasPage } from 'pages/rotas.page';
import { EmployeeHelper } from 'helpers/employeeHelper';
import { RotaHelper } from 'helpers/rotaHelper';
import { uniqueName } from 'utils/names';
import { rotasData } from './data/rotas.data';

// Each test that needs a rota sets it up through the API (published, with the test's own employee and one 09:00 - 17:00
// shift on its first day), then opens Rotas & shifts, so the list shows the new rota.
// Tagged per test, so the fixme test at the end isn't counted in either suite. Smoke runs the rota and shift journeys,
// and regression runs the form and read-only checks.
test.describe('Rotas', () => {
	let rotasPage: RotasPage;
	let rotaHelper: RotaHelper;

	test.beforeEach(({ page, company }) => {
		rotasPage = new RotasPage(page);
		rotaHelper = new RotaHelper(company);
	});

	test('An admin fills in the create rota form', { tag: Tags.Regression }, async ({ loginAsAdmin }) => {
		await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
		await rotasPage.showCreateRotaForm();

		await test.step('Create your rota stays disabled until a name, duration and month are chosen', async () => {
			await expect(rotasPage.createRotaButton).toBeDisabled();

			await rotasPage.enterRotaName(rotasData.newRotaName);
			await rotasPage.selectDuration(rotasData.calendarMonthDuration);
			// Still disabled: no month chosen yet
			await expect(rotasPage.createRotaButton).toBeDisabled();

			await rotasPage.selectMonth(rotasData.thisMonthOption());
			await expect(rotasPage.createRotaButton).toBeEnabled();
		});

		await test.step('A calendar month rota can only use the table view', async () => {
			await expect(rotasPage.timelineViewRadio).toBeDisabled();
			await expect(rotasPage.dragAndDropViewRadio).toBeDisabled();
			await expect(rotasPage.tableViewRadio).toBeEnabled();
		});
	});

	test(
		'An admin edits a shift and reassigns it to another employee',
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, company, hoursEmployee }) => {
			const secondEmployee = await new EmployeeHelper(company).createHoursEmployee();
			const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.openRota(rotaName);
			await rotasPage.addEmployeeToRota(secondEmployee.name);
			await rotasPage.editShift(hoursEmployee.name, {
				endTime: rotasData.editedShiftEndTime,
				notes: rotasData.editedShiftNotes,
				reassignTo: secondEmployee.name,
			});

			await rotasPage.reload();
			await expect(
				rotasPage.getEmployeeDayTile(rotasData.calendarMonthShiftDay(), secondEmployee.name)
			).toContainText(rotasData.editedShiftTime);
		}
	);

	test("An admin deletes an employee's shifts", { tag: Tags.Smoke }, async ({ loginAsAdmin, hoursEmployee }) => {
		const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });
		const shiftDay = rotasPage.getEmployeeDayTile(rotasData.calendarMonthShiftDay(), hoursEmployee.name);

		await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
		await rotasPage.openRota(rotaName);
		await rotasPage.deleteEmployeeShifts(hoursEmployee.name);
		await expect(rotasPage.shiftDeletedToast).toBeVisible();

		await rotasPage.reload();
		await expect(shiftDay).not.toContainText(rotasData.setUpShiftTime);
	});

	test(
		"An admin copies an employee's shifts to another employee",
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, company, hoursEmployee }) => {
			const secondEmployee = await new EmployeeHelper(company).createHoursEmployee();
			const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.openRota(rotaName);
			await rotasPage.addEmployeeToRota(secondEmployee.name);
			await rotasPage.copyShifts(hoursEmployee.name, secondEmployee.name);
			await expect(rotasPage.shiftAddedToast).toBeVisible();

			await rotasPage.reload();
			await expect(
				rotasPage.getEmployeeDayTile(rotasData.calendarMonthShiftDay(), secondEmployee.name)
			).toContainText(rotasData.setUpShiftTime);
		}
	);

	test(
		"Copy shifts stays disabled until the admin picks who to copy an employee's shifts to",
		{ tag: Tags.Regression },
		async ({ loginAsAdmin, hoursEmployee }) => {
			const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.openRota(rotaName);
			await rotasPage.openCopyShiftsDialog(hoursEmployee.name);

			await expect(rotasPage.copyShiftsConfirmButton).toBeDisabled();
		}
	);

	test(
		'An admin switches a rota to the timeline view',
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, hoursEmployee }) => {
			const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { weeks: 1 });

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.openRota(rotaName);

			await test.step("The table view shows the employee's shift", async () => {
				await expect(
					rotasPage.getEmployeeDayTile(rotasData.weekRotaShiftDay(), hoursEmployee.name)
				).toContainText(rotasData.setUpShiftTime);
			});

			await rotasPage.switchToTimelineView();

			await test.step('The timeline view shows the week, its add week buttons and a link back', async () => {
				await expect(rotasPage.timelineWeekHeader).toBeVisible();
				await expect(rotasPage.addWeekButton).toBeVisible();
				await expect(rotasPage.addWeekAndCopyShiftsButton).toBeVisible();
				await expect(rotasPage.tableViewLink).toBeVisible();
			});
		}
	);

	test(
		'An admin switches a rota to the drag and drop view',
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, hoursEmployee }) => {
			const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { weeks: 1 });

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.openRota(rotaName);

			await test.step("The table view shows the employee's shift", async () => {
				await expect(
					rotasPage.getEmployeeDayTile(rotasData.weekRotaShiftDay(), hoursEmployee.name)
				).toContainText(rotasData.setUpShiftTime);
			});

			await rotasPage.switchToDragAndDropView();

			await test.step('The drag and drop view shows the shift, the sidebar toggle and the employee list', async () => {
				await expect(rotasPage.dragAndDropTable).toContainText(rotasData.dragAndDropShiftCardText);
				await expect(rotasPage.dragAndDropSidebarToggle).toBeVisible();
				await expect(rotasPage.dragAndDropEmployeeList).toBeVisible();
			});
		}
	);

	test('An admin adds an open shift to a rota', { tag: Tags.Smoke }, async ({ loginAsAdmin, hoursEmployee }) => {
		const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });
		// Known debt: this turns on open shifts for the whole company, which every other test shares. Done through the
		// API to avoid racing the UI settings save with the page reload.
		await rotaHelper.enableOpenShifts();

		await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
		// The app was loaded before open shifts were turned on, so reload it to pick up the setting
		await rotasPage.reload();
		await rotasPage.openRota(rotaName);
		await expect(rotasPage.openShiftsRow).toContainText(rotasData.openShiftsRowText);

		await rotasPage.startOpenShiftForAllEmployees();

		await test.step('The open shift summary shows the shift details', async () => {
			await expect(rotasPage.summaryHeading).toBeVisible();
			await expect(rotasPage.summaryNumberOfShifts).toBeVisible();
			await expect(rotasPage.summaryNotes).toBeVisible();
			await expect(rotasPage.summaryBreakDuration).toBeVisible();
			await expect(rotasPage.summaryShiftTimes).toBeVisible();
			await expect(rotasPage.summaryDate).toBeVisible();
		});

		await rotasPage.confirmOpenShift();
		await expect(rotasPage.openShiftsRow).toContainText(rotasData.unclaimedOpenShiftText);

		await rotasPage.openOpenShiftInfo();
		await expect(rotasPage.unclaimedOpenShiftRow).toContainText(rotasData.unclaimedOpenShiftRowText);
	});

	test('An admin unpublishes a rota', { tag: Tags.Smoke }, async ({ loginAsAdmin, hoursEmployee }) => {
		const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { calendarMonth: true });

		await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
		await rotasPage.openRota(rotaName);
		await rotasPage.unpublishRota();

		await rotasPage.reload();
		await expect(rotasPage.publishButton).toBeVisible();
		await expect(rotasPage.unpublishButton).toBeHidden();
	});

	test(
		'An admin creates a rota by copying an existing one, and publishes it',
		{ tag: Tags.Smoke },
		async ({ loginAsAdmin, hoursEmployee }) => {
			const { rotaName: sourceRotaName } = await rotaHelper.setUpRota(hoursEmployee, { weeks: 1 });
			const copiedRotaName = uniqueName(rotasData.copiedRotaNamePrefix);

			await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
			await rotasPage.createRotaByCopying({
				sourceRotaName,
				sourceRotaStartInList: rotasData.todayInCopyRotaList(),
				newRotaName: copiedRotaName,
				newRotaStartDate: rotasData.todayInDateInput(),
			});
			await rotasPage.publishRota();

			await rotasPage.reload();
			await expect(rotasPage.unpublishButton).toBeVisible();
		}
	);

	test('The old rotas tab describes what it shows', { tag: Tags.Regression }, async ({ loginAsAdmin }) => {
		await loginAsAdmin.navigateViaMainNav(rotasData.rotasNavLabel);
		await rotasPage.openOldRotasTab();

		await expect(rotasPage.oldRotasHeading).toBeVisible();
		await expect(rotasPage.oldRotasDescription).toBeVisible();
	});

	// Known debt: needs API setup, as it's currently flaky
	test.fixme('An employee sees their assigned shift', async ({ loginAsHoursEmployee, hoursEmployee }) => {
		const { rotaName } = await rotaHelper.setUpRota(hoursEmployee, { weeks: 1 });

		await loginAsHoursEmployee.navigateViaMainNav(rotasData.rotasNavLabel);
		await rotasPage.openRota(rotaName);

		await expect(rotasPage.getEmployeeDayTile(rotasData.weekRotaShiftDay(), hoursEmployee.name)).toContainText(
			rotasData.setUpShiftTime
		);
	});
});
