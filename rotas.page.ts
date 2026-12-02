import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';
import { toast } from 'pages/components/toast';

/**
 * Rotas & shifts: the rota list, the create rota form and an open rota in its table, timeline and drag and drop views.
 * Test ids come from WebApp's app/react/pages/Rota, RotaCalendar (table view), RotaPlanner (timeline view) and RotaPlus
 * (drag and drop view). Where there's no test id, the locator uses the role and name from the same source.
 */
export class RotasPage extends BasePage {
	// Rota list
	readonly oldRotasTab: Locator;
	readonly oldRotasHeading: Locator;
	readonly oldRotasDescription: Locator;

	// Create rota form
	readonly createNewRotaButton: Locator;
	readonly createRotaCheckbox: Locator;
	readonly copyExistingRotaRadio: Locator;
	readonly rotaToCopySelect: Locator;
	readonly rotaNameInput: Locator;
	readonly rotaDurationSelect: Locator;
	readonly monthSelect: Locator;
	readonly rotaStartDateInput: Locator;
	readonly tableViewRadio: Locator;
	readonly timelineViewRadio: Locator;
	readonly dragAndDropViewRadio: Locator;
	readonly createRotaButton: Locator;

	// An open rota: publishing
	readonly publishButton: Locator;
	readonly publishRotaConfirmButton: Locator;
	readonly unpublishButton: Locator;
	readonly unpublishRotaConfirmButton: Locator;

	// An open rota: employees and their shifts (table view)
	readonly addEmployeeButton: Locator;
	readonly addEmployeesButton: Locator;
	readonly editViewShiftsButton: Locator;
	readonly editShiftChevron: Locator;
	readonly shiftForm: Locator;
	readonly shiftEndTimeInput: Locator;
	readonly reassignShiftInput: Locator;
	readonly shiftNotesInput: Locator;
	readonly updateShiftButton: Locator;
	readonly deleteEmployeeShiftsButton: Locator;
	readonly deleteAllShiftsButton: Locator;
	readonly copyShiftsToAnotherEmployeeButton: Locator;
	readonly copyShiftsTargetEmployeeInput: Locator;
	readonly copyShiftsConfirmButton: Locator;
	readonly shiftDeletedToast: Locator;
	readonly shiftAddedToast: Locator;

	// An open rota: open shifts (table view)
	readonly openShiftsRow: Locator;
	readonly addOpenShiftButton: Locator;
	readonly nextButton: Locator;
	readonly selectAllButton: Locator;
	readonly updateEmployeesButton: Locator;
	readonly openShiftSummaryHeading: Locator;
	readonly summaryHeading: Locator;
	readonly summaryNumberOfShifts: Locator;
	readonly summaryNotes: Locator;
	readonly summaryBreakDuration: Locator;
	readonly summaryShiftTimes: Locator;
	readonly summaryDate: Locator;
	readonly addOpenShiftConfirmButton: Locator;
	readonly openShiftInfoButton: Locator;
	readonly unclaimedOpenShiftRow: Locator;

	// An open rota: switching views
	readonly tableViewLink: Locator;
	readonly timelineViewLink: Locator;
	readonly dragAndDropViewLink: Locator;

	// Timeline view
	readonly timelineWeekHeader: Locator;
	readonly addWeekButton: Locator;
	readonly addWeekAndCopyShiftsButton: Locator;

	// Drag and drop view
	readonly dragAndDropTable: Locator;
	readonly dragAndDropSidebarToggle: Locator;
	readonly dragAndDropEmployeeList: Locator;

	constructor(page: Page) {
		super(page);

		// Rota list. No test ids on the tab, heading or description.
		this.oldRotasTab = page.getByRole('tab', { name: 'Old rotas' });
		this.oldRotasHeading = page.getByRole('heading', { name: 'Old rotas' });
		this.oldRotasDescription = page.getByText('Rotas which have ended are shown here.');

		// Create rota form. The app has no test ids on these fields.
		this.createNewRotaButton = page.getByRole('button', { name: 'Create new rota' });
		this.createRotaCheckbox = page.getByLabel('Create a new rota');
		this.copyExistingRotaRadio = page.getByRole('radio', { name: 'Copy an existing rota' });
		this.rotaToCopySelect = page.getByRole('combobox', { name: /Select a rota to copy/ });
		this.rotaNameInput = page.getByRole('textbox', { name: 'Rota name Required' });
		this.rotaDurationSelect = page.getByLabel('Rota duration', { exact: true });
		this.monthSelect = page.getByLabel('Select month');
		this.rotaStartDateInput = page.getByRole('textbox', { name: 'Rota start date' });
		this.tableViewRadio = page.getByRole('radio', { name: 'Table view' });
		this.timelineViewRadio = page.getByRole('radio', { name: 'Timeline view' });
		this.dragAndDropViewRadio = page.getByRole('radio', { name: 'Drag and drop view' });
		this.createRotaButton = page.getByRole('button', { name: 'Create your rota' });

		// Publishing. Exact, so "Publish" and "Unpublish" don't also match their dialogs' "Publish rota" and
		// "Unpublish rota" confirm buttons.
		this.publishButton = page.getByRole('button', { name: 'Publish', exact: true });
		this.publishRotaConfirmButton = page.getByRole('button', { name: 'Publish rota' });
		this.unpublishButton = page.getByRole('button', { name: 'Unpublish', exact: true });
		this.unpublishRotaConfirmButton = page.getByRole('button', { name: 'Unpublish rota' });

		// Employees and their shifts
		this.addEmployeeButton = page.getByRole('button', { name: 'Add employee button' });
		this.addEmployeesButton = page.getByRole('button', { name: 'Add employees' });
		this.editViewShiftsButton = page.getByRole('button', { name: 'Edit/view employee shifts' });
		this.editShiftChevron = page.getByTestId('edit-chevron-icon');
		this.shiftForm = page.getByTestId('form');
		this.shiftEndTimeInput = page.getByTestId('endTime');
		this.reassignShiftInput = page.getByTestId('selectEmployeeTypeahead');
		this.shiftNotesInput = page.getByPlaceholder('Add any notes here');
		this.updateShiftButton = page.getByRole('button', { name: 'Update' });
		this.deleteEmployeeShiftsButton = page.getByRole('button', { name: 'Delete employee shifts' });
		this.deleteAllShiftsButton = page.getByRole('button', { name: 'Delete all' });
		// The employee row's menu option "Copy shifts to another employee", which opens the copy dialog
		this.copyShiftsToAnotherEmployeeButton = page.getByRole('button', { name: 'Copy shifts to another' });
		this.copyShiftsTargetEmployeeInput = page.getByTestId('employeeToTypeahead');
		// The copy dialog's own submit button. Exact, so it doesn't match the menu option above.
		this.copyShiftsConfirmButton = page.getByRole('button', { name: 'Copy shifts', exact: true });
		// The app's messages are "1 shift deleted" and "1 shift added"
		this.shiftDeletedToast = toast(page, 'shift deleted');
		this.shiftAddedToast = toast(page, 'shift added');

		// Open shifts
		this.openShiftsRow = page.getByTestId('openShiftRow');
		// An empty day's "Add open shift to rota" button. .first() is the rota's first day.
		this.addOpenShiftButton = page.getByTestId('open-shift-create-button').first();
		this.nextButton = page.getByRole('button', { name: 'Next' });
		this.selectAllButton = page.getByRole('button', { name: 'Select all', exact: true });
		this.updateEmployeesButton = page.getByRole('button', { name: 'Update employees' });
		this.openShiftSummaryHeading = page.getByRole('heading', { name: 'Open shift summary' });
		this.summaryHeading = page.getByRole('heading', { name: 'Summary', exact: true });
		this.summaryNumberOfShifts = page.getByText('Number of shifts:');
		this.summaryNotes = page.getByText('Notes:');
		this.summaryBreakDuration = page.getByText('Break duration:');
		this.summaryShiftTimes = page.getByText('Shift times:');
		this.summaryDate = page.getByText('Date:');
		this.addOpenShiftConfirmButton = page.getByTestId('add-open-shift');
		this.openShiftInfoButton = page.getByTestId('openShiftInfo');
		this.unclaimedOpenShiftRow = page.getByTestId('unClaimedshiftRow');

		// Switching views. The app draws each link in more than one header (e.g. the mobile header), so .first() takes
		// the first in the page.
		this.tableViewLink = page.getByRole('link', { name: 'Table view' }).first();
		this.timelineViewLink = page.getByRole('link', { name: 'Timeline view' }).first();
		this.dragAndDropViewLink = page.getByRole('link', { name: 'Drag and drop view' }).first();

		// Timeline view
		this.timelineWeekHeader = page.getByTestId('Week header');
		this.addWeekButton = page.getByRole('button', { name: '+ Add week', exact: true });
		this.addWeekAndCopyShiftsButton = page.getByRole('button', { name: '+ Add week & copy shifts' });

		// Drag and drop view
		this.dragAndDropTable = page.getByTestId('drag and drop table');
		this.dragAndDropSidebarToggle = page.getByTestId('show/hide sidebar');
		this.dragAndDropEmployeeList = page.getByTestId('employees list');
	}

	/** A rota in the rota list, by its name */
	rotaRow(rotaName: string): Locator {
		return this.page.getByTestId('rota list item').filter({ hasText: rotaName });
	}

	/** An employee's row label in the table view, which opens their row menu */
	getEmployeeRowLabel(employeeName: string): Locator {
		return this.page.getByLabel(`Row: ${employeeName}`);
	}

	/**
	 * One employee's day in the table view, e.g. date "01 Nov". Its shift options button has a name that contains the
	 * same text, so the match is narrowed to the day tile.
	 */
	getEmployeeDayTile(date: string, employeeName: string): Locator {
		return this.page
			.getByTestId('day-tile')
			.and(this.page.getByRole('button', { name: `${date} - ${employeeName}` }));
	}

	/** An employee in the "Add employee" list. Tries the exact name first, then a name that starts with it. */
	private getEmployeeToAddButton(employeeName: string): Locator {
		return this.page
			.getByRole('button', { name: employeeName, exact: true })
			.or(this.page.getByRole('button', { name: new RegExp(`^${employeeName}`) }));
	}

	/** An employee in the copy dialog's "to" list. No test id on the options. */
	private getCopyShiftsTargetEmployeeOption(employeeName: string): Locator {
		return this.page.locator('label').filter({ hasText: employeeName });
	}

	/** Opens a rota from the rota list, once the list shows it */
	async openRota(rotaName: string): Promise<void> {
		await this.rotaRow(rotaName).getByText(rotaName).click();
	}

	async openOldRotasTab(): Promise<void> {
		await this.oldRotasTab.click();
	}

	/** Opens the create rota form with "Create a new rota" chosen */
	async showCreateRotaForm(): Promise<void> {
		await this.createNewRotaButton.click();
		await this.createRotaCheckbox.check();
	}

	async enterRotaName(rotaName: string): Promise<void> {
		await this.rotaNameInput.fill(rotaName);
	}

	/** Picks a rota duration, e.g. "Calendar month" */
	async selectDuration(duration: string): Promise<void> {
		await this.rotaDurationSelect.selectOption(duration);
	}

	/** Picks the month of a calendar month rota, e.g. "November 2026" */
	async selectMonth(monthAndYear: string): Promise<void> {
		await this.monthSelect.selectOption(monthAndYear);
	}

	/**
	 * Creates a rota by copying an existing one. The source rota is picked from the copy list, which names it by its
	 * start date and name, e.g. "Thu 05 Mar 2026 - <rota name>". The new start date is as typed, e.g. 05/03/2026.
	 */
	async createRotaByCopying(options: {
		sourceRotaName: string;
		sourceRotaStartInList: string;
		newRotaName: string;
		newRotaStartDate: string;
	}): Promise<void> {
		await this.createNewRotaButton.click();
		await this.copyExistingRotaRadio.click();
		await this.rotaToCopySelect.selectOption(`${options.sourceRotaStartInList} - ${options.sourceRotaName}`);
		await this.rotaNameInput.fill(options.newRotaName);
		await fillAndBlur(this.rotaStartDateInput, options.newRotaStartDate);
		await this.createRotaButton.click();
	}

	/**
	 * Publishes and waits until the rota shows as published (its button flips to Unpublish). Reloading any sooner can
	 * cancel the save (seen 24 Nov: after a reload the rota was still unpublished).
	 */
	async publishRota(): Promise<void> {
		await this.publishButton.click();
		await this.publishRotaConfirmButton.click();
		await this.unpublishButton.waitFor();
	}

	/** Unpublishes and waits until the rota shows as unpublished (its button flips to Publish), as publishRota does */
	async unpublishRota(): Promise<void> {
		await this.unpublishButton.click();
		await this.unpublishRotaConfirmButton.click();
		await this.publishButton.waitFor();
	}

	async addEmployeeToRota(employeeName: string): Promise<void> {
		await this.addEmployeeButton.click();
		await this.getEmployeeToAddButton(employeeName).click();
		await this.addEmployeesButton.click();
	}

	/** Opens the employee's only shift in the edit form */
	private async openShiftForEditing(employeeName: string): Promise<void> {
		await this.getEmployeeRowLabel(employeeName).click();
		await this.editViewShiftsButton.click();
		await this.editShiftChevron.click();
	}

	/** Opens the employee's only shift for editing and changes just its end time, e.g. "17:55" */
	async changeShiftEndTime(employeeName: string, endTime: string): Promise<void> {
		await this.openShiftForEditing(employeeName);
		await this.shiftEndTimeInput.fill(endTime);
		await this.updateShiftButton.click();
	}

	/** Opens the employee's only shift for editing, changes its end time and notes, and reassigns it to another employee */
	async editShift(
		employeeName: string,
		changes: { endTime: string; reassignTo: string; notes: string }
	): Promise<void> {
		await this.openShiftForEditing(employeeName);
		await this.shiftEndTimeInput.fill(changes.endTime);
		await this.reassignShiftInput.click();
		await this.shiftForm.getByText(changes.reassignTo).click();
		await this.shiftNotesInput.fill(changes.notes);
		// Waits for the save (…/v1/rota/{rota}/shift/{shift}) to answer: reloading any sooner can cancel it
		const saved = this.page.waitForResponse(
			(response) =>
				response.request().method() !== 'GET' &&
				/\/v1\/rota\/[^/]+\/shift\/[^/]+$/i.test(new URL(response.url()).pathname)
		);
		await this.updateShiftButton.click();
		await saved;
	}

	/** Deletes all of an employee's shifts from their row menu */
	async deleteEmployeeShifts(employeeName: string): Promise<void> {
		await this.getEmployeeRowLabel(employeeName).click();
		await this.deleteEmployeeShiftsButton.click();
		await this.deleteAllShiftsButton.click();
	}

	/** Opens the "Copy shifts to another employee" dialog from the employee's row menu */
	async openCopyShiftsDialog(employeeName: string): Promise<void> {
		await this.getEmployeeRowLabel(employeeName).click();
		await this.copyShiftsToAnotherEmployeeButton.click();
	}

	/** Copies all of one employee's shifts to another employee on the rota */
	async copyShifts(fromEmployeeName: string, toEmployeeName: string): Promise<void> {
		await this.openCopyShiftsDialog(fromEmployeeName);
		await this.copyShiftsTargetEmployeeInput.click();
		await this.getCopyShiftsTargetEmployeeOption(toEmployeeName).click();
		await this.copyShiftsConfirmButton.click();
	}

	/** Starts an open shift on the rota's first day for every employee, which leaves the open shift summary showing */
	async startOpenShiftForAllEmployees(): Promise<void> {
		await this.addOpenShiftButton.click();
		await this.nextButton.click();
		await this.selectAllButton.click();
		await this.updateEmployeesButton.click();
	}

	/** Adds the open shift from its summary ("Confirm open shifts") */
	async confirmOpenShift(): Promise<void> {
		// Kept from the original journey: it clicks the summary heading before confirming. The reason wasn't recorded.
		await this.openShiftSummaryHeading.click();
		await this.addOpenShiftConfirmButton.click();
	}

	async openOpenShiftInfo(): Promise<void> {
		await this.openShiftInfoButton.click();
	}

	async switchToTimelineView(): Promise<void> {
		await this.timelineViewLink.click();
	}

	async switchToDragAndDropView(): Promise<void> {
		await this.dragAndDropViewLink.click();
	}
}
