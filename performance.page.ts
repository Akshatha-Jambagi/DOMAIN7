import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';

/** Performance, Goals: the company's goal list, the create and edit goal drawer, and a goal's own page */
export class PerformancePage extends BasePage {
	// Goal list
	// The search box has no label or test id, only a placeholder. It searches on the server, two seconds after typing.
	readonly searchGoalsInput: Locator;
	readonly createGoalButton: Locator;
	readonly noResultsMessage: Locator;

	// Create and edit goal drawer. The form's own id scopes its error messages; it has no test id.
	readonly goalForm: Locator;
	readonly goalNameInput: Locator;
	readonly assignToInput: Locator;
	readonly dueDateInput: Locator;
	readonly numericGoalTypeOption: Locator;
	readonly startValueInput: Locator;
	readonly targetValueInput: Locator;
	readonly saveGoalButton: Locator;

	// A goal's own page. Its actions menu (Edit goal, Delete goal) opens from the split button's context menu toggle.
	readonly goalActionsMenuButton: Locator;
	readonly editGoalMenuItem: Locator;
	readonly deleteGoalMenuItem: Locator;
	readonly confirmDeleteGoalButton: Locator;
	readonly noteInput: Locator;
	readonly saveNoteButton: Locator;

	constructor(page: Page) {
		super(page);

		this.searchGoalsInput = page.getByPlaceholder('Search by goal name');
		this.createGoalButton = page.getByTestId('create-goal');
		this.noResultsMessage = page.getByText('No results found');

		this.goalForm = page.locator('form#createForm');
		this.goalNameInput = page.getByTestId('goal-name-input');
		this.assignToInput = page.getByRole('textbox', { name: 'Assign to' });
		this.dueDateInput = page.getByRole('textbox', { name: 'Due date' });
		this.numericGoalTypeOption = page.getByTestId('goal-type-numeric');
		this.startValueInput = page.getByTestId('start-value-input');
		this.targetValueInput = page.getByTestId('target-value-input');
		this.saveGoalButton = page.getByTestId('save-btn');

		this.goalActionsMenuButton = page.getByRole('button', { name: 'Open context menu' });
		this.editGoalMenuItem = page.getByRole('button', { name: 'Edit goal' });
		this.deleteGoalMenuItem = page.getByRole('button', { name: 'Delete goal' });
		this.confirmDeleteGoalButton = page.getByRole('dialog').getByRole('button', { name: 'Delete goal' });
		this.noteInput = page.getByPlaceholder('Leave a note...');
		this.saveNoteButton = page.getByRole('button', { name: 'Save note' });
	}

	async gotoGoals(): Promise<void> {
		await this.page.goto('/performance/goals');
	}

	// Goal list

	/** The goal's name in the list, which links to its page. The link's label has the full name; the text is cut at 40 characters. */
	getGoalLink(goalName: string): Locator {
		return this.page.getByLabel(`View goal - ${goalName}`, { exact: true });
	}

	getGoalRow(goalName: string): Locator {
		return this.page.getByRole('row').filter({ has: this.getGoalLink(goalName) });
	}

	async searchGoals(goalName: string): Promise<void> {
		await this.searchGoalsInput.fill(goalName);
	}

	/** Searches for the goal by name, so it's listed whatever else the company has, and opens its page */
	async openGoal(goalName: string): Promise<void> {
		await this.searchGoals(goalName);
		await this.getGoalLink(goalName).click();
	}

	// Create and edit goal drawer

	async openCreateGoal(): Promise<void> {
		await this.createGoalButton.click();
	}

	async enterGoalName(goalName: string): Promise<void> {
		await this.goalNameInput.fill(goalName);
	}

	/** Picks the employee from the "Assign to" typeahead, by their full name */
	async assignTo(employeeName: string): Promise<void> {
		await this.assignToInput.fill(employeeName);
		await this.page.getByTestId('checkboxLabel').filter({ hasText: employeeName }).click();
	}

	/** Types the due date, e.g. "19/12/2026". The date picker applies it when the field loses focus. */
	async enterDueDate(date: string): Promise<void> {
		await fillAndBlur(this.dueDateInput, date);
	}

	async enterNumericValues(startValue: string, targetValue: string): Promise<void> {
		await this.numericGoalTypeOption.click();
		await this.startValueInput.fill(startValue);
		await this.targetValueInput.fill(targetValue);
	}

	async saveGoal(): Promise<void> {
		await this.saveGoalButton.click();
	}

	/**
	 * The toast the app shows once a goal is saved or deleted, e.g. "Goal created successfully". Wait for it before a
	 * reload: while saving, the form is swapped for a spinner, so the form disappearing doesn't mean the save finished.
	 * Not the shared toast() (pages/components/toast): Performance's messages aren't in WebApp's source, so it may not
	 * use the app's Toaster, and this text locator is the one goals.spec.ts has been run against.
	 */
	getToast(message: string): Locator {
		return this.page.getByText(message, { exact: true });
	}

	/** A validation message shown on the goal form */
	getFormError(message: string): Locator {
		return this.goalForm.getByText(message, { exact: true });
	}

	// A goal's own page

	/** The goal's progress as its page shows it, e.g. "0 / 20" (no test id) */
	getGoalProgress(progress: string): Locator {
		return this.page.getByText(progress, { exact: true });
	}

	async changeTargetValue(targetValue: string): Promise<void> {
		await this.goalActionsMenuButton.click();
		await this.editGoalMenuItem.click();
		await this.targetValueInput.fill(targetValue);
		await this.saveGoal();
	}

	async deleteGoal(): Promise<void> {
		await this.goalActionsMenuButton.click();
		await this.deleteGoalMenuItem.click();
		await this.confirmDeleteGoalButton.click();
	}

	async addNote(note: string): Promise<void> {
		await this.noteInput.fill(note);
		await this.saveNoteButton.click();
	}

	getNote(note: string): Locator {
		return this.page.getByTestId('note card').filter({ hasText: note });
	}
}
