import { test, expect } from 'fixtures';
import { PerformancePage } from 'pages/performance.page';
import { GoalHelper } from 'helpers/goalHelper';
import { uniqueName } from 'utils/names';
import { goalsData } from './data/goals.data';

// The goal list is shared by the whole company, so every test uses a goal with a unique name and finds it by searching.
// The edit, note and delete tests create their goal through the API first, then change it through the UI.
test.describe('Performance goals', () => {
	test('An admin creates a numeric goal for an employee', async ({ loginAsAdmin, hoursEmployee }) => {
		const performancePage = new PerformancePage(loginAsAdmin.page);
		const goalName = uniqueName(goalsData.goalNamePrefix);

		await test.step('Open Goals', async () => {
			await performancePage.gotoGoals();
		});

		await test.step('Create a numeric goal for the employee', async () => {
			await performancePage.openCreateGoal();
			await performancePage.enterGoalName(goalName);
			await performancePage.assignTo(hoursEmployee.name);
			await performancePage.enterDueDate(goalsData.dueDate);
			await performancePage.enterNumericValues(goalsData.startValue, goalsData.createdTargetValue);
			await performancePage.saveGoal();
			await expect(performancePage.getToast(goalsData.goalCreatedToast)).toBeVisible();
		});

		await test.step('Reload and see the goal listed for the employee, to do', async () => {
			await performancePage.reload();
			await performancePage.searchGoals(goalName);
			await expect(performancePage.getGoalRow(goalName)).toContainText(hoursEmployee.name);
			await expect(performancePage.getGoalRow(goalName)).toContainText(goalsData.toDoStatus);
		});

		await test.step("See the goal's target on its page", async () => {
			await performancePage.openGoal(goalName);
			await expect(performancePage.getGoalProgress(goalsData.createdProgress)).toBeVisible();
		});
	});

	test("An admin changes a goal's target value", async ({ loginAsAdmin, hoursEmployee, company }) => {
		const performancePage = new PerformancePage(loginAsAdmin.page);
		const goalName = await new GoalHelper(company).createNumericGoal(hoursEmployee, goalsData.targetValue);

		await test.step('Open the goal', async () => {
			await performancePage.gotoGoals();
			await performancePage.openGoal(goalName);
			await expect(performancePage.getGoalProgress(goalsData.progressBeforeEdit)).toBeVisible();
		});

		await test.step('Change its target value', async () => {
			await performancePage.changeTargetValue(goalsData.newTargetValue);
			await expect(performancePage.getToast(goalsData.goalEditedToast)).toBeVisible();
		});

		await test.step('Reload and see the new target', async () => {
			await performancePage.reload();
			await expect(performancePage.getGoalProgress(goalsData.progressAfterEdit)).toBeVisible();
		});
	});

	test('An admin adds a note to a goal', async ({ loginAsAdmin, hoursEmployee, company }) => {
		const performancePage = new PerformancePage(loginAsAdmin.page);
		const goalName = await new GoalHelper(company).createNumericGoal(hoursEmployee, goalsData.targetValue);

		await test.step('Open the goal', async () => {
			await performancePage.gotoGoals();
			await performancePage.openGoal(goalName);
		});

		await test.step('Add a note', async () => {
			await performancePage.addNote(goalsData.note);
			await expect(performancePage.getNote(goalsData.note)).toBeVisible();
		});

		await test.step('Reload and see the note on the goal', async () => {
			await performancePage.reload();
			await expect(performancePage.getNote(goalsData.note)).toBeVisible();
		});
	});

	test('An admin deletes a goal', async ({ loginAsAdmin, hoursEmployee, company }) => {
		const performancePage = new PerformancePage(loginAsAdmin.page);
		const goalName = await new GoalHelper(company).createNumericGoal(hoursEmployee, goalsData.targetValue);

		await test.step('Open the goal', async () => {
			await performancePage.gotoGoals();
			await performancePage.openGoal(goalName);
		});

		await test.step('Delete it', async () => {
			await performancePage.deleteGoal();
			await expect(performancePage.getToast(goalsData.goalDeletedToast)).toBeVisible();
		});

		// "No results found" shows once the search has come back, so the missing link means the goal is gone
		await test.step('Reload, search for the goal and find no results', async () => {
			await performancePage.reload();
			await performancePage.searchGoals(goalName);
			await expect(performancePage.noResultsMessage).toBeVisible();
			await expect(performancePage.getGoalLink(goalName)).toHaveCount(0);
		});
	});

	// Checks the create form's validation only, so nothing is saved
	test('The create goal form rejects missing and invalid details', async ({ loginAsAdmin }) => {
		const performancePage = new PerformancePage(loginAsAdmin.page);

		await test.step('Open the create goal form', async () => {
			await performancePage.gotoGoals();
			await performancePage.openCreateGoal();
		});

		await test.step('Saving an empty form asks for a name, an employee, a due date and a measurement type', async () => {
			await performancePage.saveGoal();
			await expect(performancePage.getFormError(goalsData.nameRequired)).toBeVisible();
			await expect(performancePage.getFormError(goalsData.employeeRequired)).toBeVisible();
			await expect(performancePage.getFormError(goalsData.dueDateRequired)).toBeVisible();
			await expect(performancePage.getFormError(goalsData.measurementTypeRequired)).toBeVisible();
		});

		await test.step('A name over 100 characters is rejected', async () => {
			await performancePage.enterGoalName(goalsData.nameOver100Characters);
			await performancePage.saveGoal();
			await expect(performancePage.getFormError(goalsData.nameTooLong)).toBeVisible();
		});

		await test.step('A due date before the start date is rejected', async () => {
			await performancePage.enterDueDate(goalsData.dueDateBeforeStart);
			await performancePage.saveGoal();
			await expect(performancePage.getFormError(goalsData.dueDateBeforeStartError)).toBeVisible();
		});
	});
});
