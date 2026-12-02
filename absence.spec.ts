import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { AbsenceFormPage } from 'pages/absenceForm.page';
import { EmployeeProfilePage } from 'pages/employeeProfile.page';
import { SicknessFormPage } from 'pages/sicknessForm.page';
import { annualLeaveData, sicknessData, latenessData, otherAbsenceData } from './data/absence.data';

// Tagged per test: smoke adds annual leave, sickness and lateness, and regression adds other absence
test.describe('Employee profile: adding absence', () => {
	let employeeProfilePage: EmployeeProfilePage;
	let absenceFormPage: AbsenceFormPage;
	let sicknessFormPage: SicknessFormPage;

	test.beforeEach(async ({ page, loginAsAdmin, hoursEmployee }) => {
		await loginAsAdmin.navigateToEmployee(hoursEmployee.name);
		employeeProfilePage = new EmployeeProfilePage(page);
		absenceFormPage = new AbsenceFormPage(page);
		sicknessFormPage = new SicknessFormPage(page);
	});

	test('An admin adds annual leave for an employee, and it is saved', { tag: Tags.Smoke }, async () => {
		await test.step('Add a day of annual leave', async () => {
			await employeeProfilePage.absence.openAddAnnualLeave();
			await expect(absenceFormPage.annualLeaveFormHeading).toBeVisible();
			await absenceFormPage.addAbsence(annualLeaveData);
		});

		await test.step('See the confirmation with the day and the hours deducted', async () => {
			await expect(absenceFormPage.confirmationMessage).toContainText(annualLeaveData.expectedDateText);
			await expect(absenceFormPage.confirmationMessage).toContainText(annualLeaveData.expectedDeductionText);
		});

		await test.step('Go back to the profile, reload and see the leave in the absence list', async () => {
			await absenceFormPage.backToProfile();
			await employeeProfilePage.reload();
			await employeeProfilePage.absence.showLeaveYearOf(annualLeaveData.day);
			await expect(
				employeeProfilePage.absence.getAbsenceHistoryEntry(annualLeaveData.expectedDayInList)
			).toBeVisible();
		});
	});

	test('An admin adds sickness for an employee, and it is saved', { tag: Tags.Smoke }, async () => {
		await test.step('Add a weekend of sickness', async () => {
			await employeeProfilePage.absence.openAddSickness();
			await expect(sicknessFormPage.sicknessFormHeading).toBeVisible();
			await sicknessFormPage.fillSicknessForm(sicknessData);
			await sicknessFormPage.submitSicknessForm();
		});

		await test.step('See the confirmation with the start and end', async () => {
			await expect(sicknessFormPage.confirmationHeader).toContainText(sicknessData.expectedHeading);
			await expect(sicknessFormPage.summaryStartDate).toContainText(sicknessData.expectedStartText);
			await expect(sicknessFormPage.summaryEndDate).toContainText(sicknessData.expectedEndText);
		});

		await test.step('Go back to the profile, reload and see the sickness in the absence history', async () => {
			await sicknessFormPage.backToProfile();
			await employeeProfilePage.reload();
			await employeeProfilePage.absence.openAbsenceHistory();
			await expect(
				employeeProfilePage.absence.getAbsenceHistoryEntry(sicknessData.expectedDayInList)
			).toBeVisible();
		});
	});

	test('An admin adds lateness for an employee, and it is saved', { tag: Tags.Smoke }, async ({ hoursEmployee }) => {
		await test.step('Add 30 minutes of lateness', async () => {
			await employeeProfilePage.absence.openAddLateness();
			await expect(absenceFormPage.latenessFormHeading).toBeVisible();
			await absenceFormPage.addLateness(latenessData);
		});

		await test.step('See the confirmation with how late and when', async () => {
			await expect(absenceFormPage.confirmationMessage).toContainText(
				`${latenessData.expectedAddedFor} ${hoursEmployee.firstName}.`
			);
			await expect(absenceFormPage.confirmationMessage).toContainText(
				`${hoursEmployee.firstName}${latenessData.expectedLateBy}`
			);
		});

		await test.step('Go back to the profile, reload and see the lateness in the absence history', async () => {
			await absenceFormPage.backToProfile();
			await employeeProfilePage.reload();
			await employeeProfilePage.absence.openAbsenceHistory();
			await expect(
				employeeProfilePage.absence.getAbsenceHistoryEntry(latenessData.expectedDayInList)
			).toBeVisible();
		});
	});

	test(
		'An admin adds other absence for an employee, and it is saved',
		{ tag: Tags.Regression },
		async ({ hoursEmployee }) => {
			await test.step('Add a day of other absence', async () => {
				await employeeProfilePage.absence.openAddOther();
				await expect(absenceFormPage.otherAbsenceFormHeading).toBeVisible();
				await absenceFormPage.addAbsence(otherAbsenceData);
			});

			await test.step('See the confirmation with the day and its hours', async () => {
				await expect(absenceFormPage.confirmationMessage).toContainText(
					`${otherAbsenceData.expectedAddedFor} ${hoursEmployee.firstName}.`
				);
				await expect(absenceFormPage.confirmationMessage).toContainText(
					`${hoursEmployee.firstName}${otherAbsenceData.expectedWasOff}`
				);
			});

			await test.step('Go back to the profile, reload and see the absence in the absence history', async () => {
				await absenceFormPage.backToProfile();
				await employeeProfilePage.reload();
				await employeeProfilePage.absence.openAbsenceHistory();
				await expect(
					employeeProfilePage.absence.getAbsenceHistoryEntry(otherAbsenceData.expectedDayInList)
				).toBeVisible();
			});
		}
	);
});
