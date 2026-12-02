import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { toast } from 'pages/components/toast';

export class ClockInLocationsPage extends BasePage {
	readonly locationsTab: Locator;
	readonly addNewLocationButton: Locator;
	readonly locationNameTextbox: Locator;
	readonly saveButton: Locator;
	readonly locationUpdatedToast: Locator;
	readonly locationDeletedToast: Locator;
	// Shown while the tab fetches the existing locations list
	readonly loadingIndicator: Locator;

	// A location's overview, and editing it
	readonly editDetailsButton: Locator;
	readonly privateOption: Locator;
	readonly selectEmployeesButton: Locator;
	readonly employeePickerDialog: Locator;
	readonly employeePickerSearch: Locator;
	readonly employeePickerSaveButton: Locator;
	readonly deleteLocationButton: Locator;
	readonly confirmDeleteButton: Locator;
	// The overview's "Status" section has no test id, so it is found from its heading
	readonly overviewStatus: Locator;
	readonly nameRequiredMessage: Locator;
	readonly selectAnEmployeeMessage: Locator;

	constructor(page: Page) {
		super(page);

		this.locationsTab = page.getByRole('tab', { name: 'Clock-in Locations' });
		this.addNewLocationButton = page.getByRole('button', { name: 'Add new location' });
		this.locationNameTextbox = page.getByRole('textbox', { name: 'Location name Required' });
		this.saveButton = page.getByRole('button', { name: 'Save', exact: true });
		this.locationUpdatedToast = toast(page, 'Location updated successfully');
		this.locationDeletedToast = toast(page, 'Location deleted successfully');
		this.loadingIndicator = page.getByRole('progressbar', { name: 'processing request' });

		this.editDetailsButton = page.getByRole('button', { name: 'Edit details' });
		// The radio input itself is hidden (styled with appearance-none), so the option is chosen through its label, found
		// by its description. The word "Private" alone also matches the badge on private locations in the list.
		this.privateOption = page.getByText('Only selected employees can access this location');
		this.selectEmployeesButton = page.getByRole('button', { name: 'Select employees' });
		this.employeePickerDialog = page.getByRole('dialog').filter({ hasText: 'Select employees' });
		this.employeePickerSearch = this.employeePickerDialog.getByPlaceholder('Enter name');
		this.employeePickerSaveButton = this.employeePickerDialog.getByRole('button', { name: 'Save', exact: true });
		this.deleteLocationButton = page.getByRole('button', { name: 'Delete location' });
		// The delete confirmation is shown inline in the edit form ("Delete <name>"), not in a dialog
		this.confirmDeleteButton = page.getByRole('button', { name: 'Proceed' });
		this.overviewStatus = page.getByRole('heading', { name: 'Status', level: 3 }).locator('..');
		// Both messages sit in zero-height paragraphs, so Playwright counts them as hidden even when shown. They are only
		// rendered when the form has the error, so specs check that they are on the page.
		this.nameRequiredMessage = page.getByText('Name is required');
		this.selectAnEmployeeMessage = page.getByText('Please select at least one employee');
	}

	/** An employee in the employee picker: each one is a button with their name */
	getEmployeeInPicker(employeeName: string): Locator {
		return this.employeePickerDialog.getByRole('button').filter({ hasText: employeeName });
	}

	/** The "selected" mark on an employee in the employee picker: an icon labelled "Employee is selected" */
	getSelectedMarkInPicker(employeeName: string): Locator {
		return this.getEmployeeInPicker(employeeName).getByLabel('Employee is selected');
	}

	/** A location's name in the list of locations; clicking it opens the location's overview */
	getLocationCard(locationName: string): Locator {
		return this.page.getByRole('heading', { name: locationName, level: 3, exact: true });
	}

	/**
	 * Reloads Time Tracking and opens its Clock-in Locations tab. The reload matters: the tab loads its locations once,
	 * so it would otherwise miss one added through the API or just saved.
	 *
	 * It also waits for Time Tracking's employee list. The location form's employee picker copies that list once, when
	 * the form opens, so a form opened before the list arrived showed "No results found" for every employee.
	 */
	async openLocations(): Promise<void> {
		const employeesLoaded = this.page.waitForResponse(
			(response) =>
				// Time Tracking's useGetAllEmployees call: the subordinatesAndSelfOnly option is sent as selfAndSubordinates
				response.request().method() === 'GET' && response.url().includes('selfAndSubordinates=true')
		);
		await this.page.reload();
		await employeesLoaded;
		await this.locationsTab.click();
		await this.loadingIndicator.waitFor({ state: 'hidden' });
	}

	async setLocationName(name: string): Promise<void> {
		await this.locationNameTextbox.fill(name);
	}

	async save(): Promise<void> {
		await this.saveButton.click();
	}

	async openLocation(locationName: string): Promise<void> {
		await this.getLocationCard(locationName).click();
	}

	async editLocation(locationName: string): Promise<void> {
		await this.openLocation(locationName);
		await this.editDetailsButton.click();
	}

	async renameLocation(locationName: string, newName: string): Promise<void> {
		await this.editLocation(locationName);
		await this.setLocationName(newName);
		await this.save();
	}

	/** Makes the location private and gives one employee access, found by name in the employee picker */
	async makePrivateFor(locationName: string, employeeName: string): Promise<void> {
		await this.editLocation(locationName);
		await this.privateOption.click();
		await this.selectEmployeesButton.click();
		await this.employeePickerSearch.fill(employeeName);
		await this.employeePickerDialog.getByRole('button').filter({ hasText: employeeName }).click();
		await this.employeePickerSaveButton.click();
		await this.save();
	}

	/**
	 * From a location's open overview, opens the employee picker on its edit form and searches for one employee, to see
	 * whether they have access. The picker lists every employee in the shared company, grouped by team, so an
	 * employee is only reliably shown once searched for.
	 */
	async findInEmployeePickerFromOverview(employeeName: string): Promise<void> {
		await this.editDetailsButton.click();
		await this.selectEmployeesButton.click();
		await this.employeePickerSearch.fill(employeeName);
	}

	async deleteLocation(locationName: string): Promise<void> {
		await this.editLocation(locationName);
		await this.deleteLocationButton.click();
		await this.confirmDeleteButton.click();
	}

	/** Clears the name and makes the location private with nobody selected, then tries to save */
	async saveWithoutNameOrEmployees(locationName: string): Promise<void> {
		await this.editLocation(locationName);
		await this.locationNameTextbox.clear();
		await this.privateOption.click();
		await this.save();
	}
}
