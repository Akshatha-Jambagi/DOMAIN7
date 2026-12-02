import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { AssignPatternRequest, OpeningBalancesByEmployee } from 'types/sickness.types';

// Each action in a drawer retry fails fast, so a drawer that shut part way through is retried rather than waited on
const DRAWER_ACTION_TIMEOUT = 10_000;
const DRAWER_RETRY_TIMEOUT = 60_000;

// Settings > Leave entitlement: the pattern cards and the side drawer that assigns employees to a pattern
export class LeaveEntitlementPage extends BasePage {
	readonly patternsLoaded: Locator;
	readonly sideDrawTitle: Locator;
	readonly closeSideDrawButton: Locator;

	// Assign employees step
	readonly assignEmployeesStep: Locator;
	readonly employeeSearchInput: Locator;
	readonly confirmAssigneesButton: Locator;

	// Set balance step
	readonly setBalanceStep: Locator;
	readonly sicknessRecordsAlert: Locator;
	readonly negativeBalanceSection: Locator;
	readonly negativeBalanceAlert: Locator;
	readonly otherEmployeesToggle: Locator;
	private readonly otherEmployeesToggleOn: Locator;
	readonly otherEmployeesToggleLabel: Locator;
	readonly otherEmployeesHeading: Locator;
	readonly reassignAcknowledgementCheckbox: Locator;
	readonly reassignAcknowledgementLabel: Locator;
	readonly addEntitlementButton: Locator;

	constructor(page: Page) {
		super(page);

		// The loader gives way to the patterns grid, or to the empty state when the company has no patterns
		this.patternsLoaded = page.getByTestId('patterns-table').or(page.getByTestId('no-patterns-container'));
		// Only rendered while the drawer is open
		this.sideDrawTitle = page.getByTestId('pattern-side-draw-title');
		this.closeSideDrawButton = page.getByTestId('pattern-side-draw-close-button');

		this.assignEmployeesStep = page.getByTestId('assign-employees-step');
		this.employeeSearchInput = this.assignEmployeesStep.getByPlaceholder('Enter name');
		this.confirmAssigneesButton = page.getByTestId('confirm-assignees-button');

		this.setBalanceStep = page.getByTestId('set-balance-step');
		// UK only. Its test id is dropped by the Alert component, as with negativeBalanceAlert, so it's found by its text.
		this.sicknessRecordsAlert = page.getByRole('alert').filter({ hasText: 'sickness records' });
		this.negativeBalanceSection = page.getByTestId('negative-balance-section');
		// The app sets data-testid on this alert, but the Alert component drops it, so it's found by its text
		this.negativeBalanceAlert = page.getByRole('alert').filter({ hasText: 'These employees have used' });
		// The panel renders a mobile and a desktop switch sharing a test id and state. Their inputs are styled to no size,
		// so Playwright never sees them as visible: the state is read from the first and the visible heading is clicked.
		this.otherEmployeesToggle = page.getByTestId('adjust-opening-bal-toggle').first();
		// The same switch, only matched while it's on; waited on rather than asserted, as the switch has no size
		this.otherEmployeesToggleOn = this.otherEmployeesToggle.and(page.locator(':checked'));
		// The panel heading is a label for the switch, so clicking it flips the switch. Its text differs by region and
		// pattern period, so it's found by the switch it labels, whose id matches its test id.
		this.otherEmployeesToggleLabel = page
			.locator('label[for="adjust-opening-bal-toggle"]')
			.filter({ visible: true });
		// Only shown when the selected employees include both negative balance and other employees; with no negative
		// balances the employees are listed without it, and with only negative balances there's nothing else to review
		this.otherEmployeesHeading = page.getByRole('heading', { name: 'Review balances for all other' });
		// Only shown when a selected employee is already on another pattern
		this.reassignAcknowledgementCheckbox = page.getByTestId('reassign-acknowledgement-checkbox');
		// Like the switches, the checkbox input is styled to no size, so the label wrapping it is clicked instead
		this.reassignAcknowledgementLabel = page
			.getByTestId('checkboxLabel')
			.filter({ has: this.reassignAcknowledgementCheckbox });
		this.addEntitlementButton = page.getByTestId('add-sickness-entitlement-button');
	}

	async goto(): Promise<void> {
		await this.page.goto('/settings/leave-entitlement');
	}

	patternCard(patternName: string): Locator {
		return this.page
			.getByTestId('pattern-card')
			.filter({ has: this.page.getByRole('heading', { name: patternName, exact: true }) });
	}

	/** The card's "N assignees" button, which lists the employees on the pattern */
	assigneesButton(patternName: string): Locator {
		return this.patternCard(patternName).getByRole('button', { name: /assignees$/ });
	}

	/** An employee's profile link in the Assigned employees modal; the link is labelled "View <name> profile" */
	assignedEmployeeLink(employeeName: string): Locator {
		return this.page.getByRole('link', { name: `View ${employeeName} profile`, exact: true });
	}

	async viewAssignees(patternName: string): Promise<void> {
		await this.assigneesButton(patternName).click();
	}

	/** Opens the pattern's drawer, selects the employees and moves on to the Set balance step */
	async assignEmployees(patternName: string, employeeNames: string[]): Promise<void> {
		await this.inAssignEmployeesDrawer(patternName, async () => {
			for (const employeeName of employeeNames) {
				await this.searchAssignableEmployees(employeeName);
				await this.assignableEmployee(employeeName).click({ timeout: DRAWER_ACTION_TIMEOUT });
			}
			await this.confirmAssigneesButton.click({ timeout: DRAWER_ACTION_TIMEOUT });
			await this.setBalanceStep.waitFor({ timeout: DRAWER_ACTION_TIMEOUT });
		});
	}

	/** An employee the Assign employees step lists, as found by searching for their name */
	assignableEmployee(employeeName: string): Locator {
		return this.assignEmployeesStep.getByRole('button', { name: employeeName });
	}

	/**
	 * Opens the pattern's drawer and searches its Assign employees step for an employee it should list, until they're
	 * shown. Finding the employee shows the list has loaded and the drawer stayed open.
	 */
	async openAssignEmployeesAndFind(patternName: string, listedEmployeeName: string): Promise<void> {
		await this.inAssignEmployeesDrawer(patternName, async () => {
			await this.searchAssignableEmployees(listedEmployeeName);
			await this.assignableEmployee(listedEmployeeName).waitFor({ timeout: DRAWER_ACTION_TIMEOUT });
		});
	}

	/**
	 * Opens the pattern's drawer and runs the steps in it, starting again from a fresh drawer until they get through.
	 *
	 * The drawer schedules a close each time the page renders while it's shut, firing 400ms later, so a drawer opened
	 * straight after the patterns load can shut again part way through. Closing unmounts the drawer and clears the
	 * selection, so waiting can't recover it: the whole flow has to start again. Once employees are selected that
	 * window has passed.
	 */
	private async inAssignEmployeesDrawer(patternName: string, stepsInDrawer: () => Promise<void>): Promise<void> {
		await this.retryUntilItGetsThrough(async () => {
			if (await this.sideDrawTitle.isVisible()) {
				await this.closeSideDrawButton.click({ timeout: DRAWER_ACTION_TIMEOUT });
				await this.sideDrawTitle.waitFor({ state: 'hidden', timeout: DRAWER_ACTION_TIMEOUT });
			}
			await this.patternCard(patternName)
				.getByTestId('assign-employees-button')
				.click({ timeout: DRAWER_ACTION_TIMEOUT });
			await stepsInDrawer();
		}, DRAWER_RETRY_TIMEOUT);
	}

	/**
	 * Runs the steps again from the start until they all get through, for the races commented where it's used. It's a
	 * retry, not a check of an outcome: the spec still asserts what the steps led to.
	 */
	private async retryUntilItGetsThrough(steps: () => Promise<void>, timeout?: number): Promise<void> {
		await expect(steps).toPass({ timeout });
	}

	async searchAssignableEmployees(employeeName: string): Promise<void> {
		await this.employeeSearchInput.fill(employeeName, { timeout: DRAWER_ACTION_TIMEOUT });
	}

	/** An employee's row on the Set balance step, found by the name shown in it. Searches the whole step unless given a section. */
	employeeRow(employeeName: string, section: Page | Locator = this.page): Locator {
		return section.getByRole('row').filter({ hasText: employeeName });
	}

	/**
	 * A UK employee's row in the list of employees with previous sickness, shown instead of opening balance inputs on a
	 * rolling 12 months pattern. Unlike employeeRow it isn't a table row, so it's found by the employee's guid.
	 */
	sicknessReviewRow(employeeGuid: string): Locator {
		return this.setBalanceStep.getByTestId(`employee-row-${employeeGuid}`).filter({ hasText: 'Needs review' });
	}

	openingBalanceHoursInput(employeeName: string): Locator {
		return this.employeeRow(employeeName).getByRole('textbox', { name: 'Enter hours' });
	}

	openingBalanceMinutesInput(employeeName: string): Locator {
		return this.employeeRow(employeeName).getByRole('textbox', { name: 'Enter minutes' });
	}

	/** The read-only current balance beneath a negative balance employee's inputs, starting with a screen reader only label */
	currentBalance(employeeName: string): Locator {
		return this.employeeRow(employeeName).getByRole('paragraph').filter({ hasText: 'Current balance' });
	}

	/**
	 * The other employees (AU: without a negative balance; UK: without sickness records) are listed collapsed until the
	 * toggle is switched on. The step may switch it on itself once it loads, so it's only clicked while off, and checked
	 * again in case both happened at once.
	 */
	async expandOtherEmployees(): Promise<void> {
		await this.retryUntilItGetsThrough(async () => {
			if (!(await this.otherEmployeesToggle.isChecked())) {
				await this.otherEmployeesToggleLabel.click();
			}
			await this.otherEmployeesToggleOn.waitFor({ state: 'attached', timeout: 1_000 });
		});
	}

	async acknowledgeReassignment(): Promise<void> {
		await this.reassignAcknowledgementLabel.click();
	}

	/** Saves the Set balance step and returns the opening balance the assignment it sends gave each employee */
	async saveAndGetSentOpeningBalances(): Promise<OpeningBalancesByEmployee> {
		const assignment = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'PUT' &&
				/\/pattern\/\d+\/assign$/.test(new URL(response.url()).pathname)
		);
		await this.addEntitlementButton.click();
		return openingBalancesByEmployee((await assignment).request().postDataJSON() as AssignPatternRequest);
	}

	async enterOpeningBalance(employeeName: string, hours: number, minutes: number): Promise<void> {
		await this.openingBalanceHoursInput(employeeName).fill(String(hours));
		await this.openingBalanceMinutesInput(employeeName).fill(String(minutes));
	}
}

/** Each assignee's opening balance in the assignment the Set balance step sent, by employee guid */
function openingBalancesByEmployee({ assignees }: AssignPatternRequest): OpeningBalancesByEmployee {
	return new Map(assignees.map(({ employeeGuid, openingBalance }) => [employeeGuid, openingBalance]));
}
