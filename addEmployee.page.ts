import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';
import { toDatePickerParts } from 'utils/dates';

export class AddEmployeePage extends BasePage {
	readonly bulkAddEmployeeButton: Locator;
	readonly newFirstNameInput: Locator;
	readonly newLastNameInput: Locator;
	readonly addNewEmployeeButton: Locator;
	readonly titleSelect: Locator;
	readonly emailInput: Locator;
	readonly employmentStartDateInput: Locator;
	readonly saveAndContinueButton: Locator;
	readonly publicHolidaySelect: Locator;
	readonly workingPatternSelect: Locator;
	readonly annualLeaveBalanceInput: Locator;
	readonly addAllToBrightHRButton: Locator;
	// AU only
	readonly personalCarersLeavePatternSelect: Locator;
	// Every region but AU and NZ, once an entitlement unit is chosen
	readonly sicknessEntitlementPatternSelect: Locator;
	readonly nextButton: Locator;
	// The details step's validation messages, shown when a field is left. They have no test ids.
	readonly invalidEmailMessage: Locator;
	readonly emailInUseMessage: Locator;
	readonly startDateRequiredMessage: Locator;

	constructor(page: Page) {
		super(page);

		this.bulkAddEmployeeButton = page.getByTestId('BulkAddEmployee');
		this.newFirstNameInput = page.getByRole('textbox', { name: 'New first name' });
		this.newLastNameInput = page.getByRole('textbox', { name: 'New last name' });
		this.addNewEmployeeButton = page.getByRole('button', { name: 'Add new employee' });
		this.titleSelect = page.getByLabel('TitleSelect');
		this.emailInput = page.getByRole('textbox', { name: 'Email address Required' });
		this.employmentStartDateInput = page.getByRole('textbox', { name: 'Employment start date' });
		this.saveAndContinueButton = page.getByRole('button', { name: 'Save and continue' });
		this.publicHolidaySelect = page.getByTestId('publicHolidaySelect');
		this.workingPatternSelect = page.getByTestId('workingPatternSelect');
		this.annualLeaveBalanceInput = page.getByRole('spinbutton', { name: 'Annual leave balance hours' });
		this.addAllToBrightHRButton = page.getByRole('button', { name: 'Add all to BrightHR' });
		this.personalCarersLeavePatternSelect = page.getByTestId('personal-carers-leave-select');
		this.sicknessEntitlementPatternSelect = page.getByTestId('sickness-entitlement-select');
		// Replaces Add all to BrightHR, and is disabled until every employee has been added. No test id on it yet.
		this.nextButton = page.getByRole('button', { name: 'Next', exact: true });
		this.invalidEmailMessage = page.getByText('Please provide a valid email address.', { exact: true });
		this.emailInUseMessage = page.getByText('Email address is already in use.', { exact: true });
		this.startDateRequiredMessage = page.getByText('Start date is required.', { exact: true });
	}

	// The employee's card in the list on each step; selecting it shows their details. No test id on it yet.
	employeeCard(fullName: string): Locator {
		return this.page.getByRole('button', { name: fullName, exact: true });
	}

	employeeTypeRadio(type: string): Locator {
		return this.page.getByTestId(`employee-type-radio-${type}`);
	}

	/** 'days' or 'hours' */
	entitlementUnitRadio(unit: string): Locator {
		return this.page.getByTestId(`entitlement-unit-radio-${unit}`);
	}

	async openBulkAdd(): Promise<void> {
		await this.bulkAddEmployeeButton.click();
	}

	async fillNewEmployeeName(firstName: string, lastName: string): Promise<void> {
		await this.newFirstNameInput.fill(firstName);
		await this.newLastNameInput.fill(lastName);
	}

	/** Types a new employee's name into the list and adds them to the draft */
	async addEmployeeNamed(firstName: string, lastName: string): Promise<void> {
		await this.fillNewEmployeeName(firstName, lastName);
		await this.addNewEmployeeButton.click();
	}

	/** Selects the employee's card in the list, which shows their details for the current step */
	async openEmployeeDetails(fullName: string): Promise<void> {
		await this.employeeCard(fullName).click();
	}

	async selectTitle(title: string): Promise<void> {
		await this.titleSelect.selectOption(title);
	}

	async saveAndContinue(): Promise<void> {
		await this.saveAndContinueButton.click();
	}

	/** The employment step's fields every region has. The working pattern is picked by its id. */
	async setEmploymentDetails(details: {
		publicHoliday: string;
		employeeType: string;
		workingPatternId: number;
	}): Promise<void> {
		await this.publicHolidaySelect.selectOption(details.publicHoliday);
		await this.employeeTypeRadio(details.employeeType).check();
		await this.workingPatternSelect.selectOption(String(details.workingPatternId));
	}

	/**
	 * Every region but AU and NZ. The pattern select appears once a unit ('days' or 'hours') is chosen. Option labels
	 * add the period and allowance to the pattern's name, so the pattern is picked by its id.
	 */
	async chooseSicknessEntitlementPattern(pattern: { unit: string; patternId: number }): Promise<void> {
		await this.entitlementUnitRadio(pattern.unit).check();
		await this.sicknessEntitlementPatternSelect.selectOption(String(pattern.patternId));
	}

	async addAllToBrightHR(): Promise<void> {
		await this.addAllToBrightHRButton.click();
	}

	/**
	 * Leaving the email field starts an availability check. When it answers, the screen saves the employees as they were
	 * when it started (app bug), wiping anything entered meanwhile, such as the start date. So this waits for the answer.
	 */
	async fillEmailAndWaitForAvailabilityCheck(email: string): Promise<void> {
		const availabilityChecked = this.page.waitForResponse((response) =>
			response.url().includes('/v1/account/availability')
		);
		await fillAndBlur(this.emailInput, email);
		await availabilityChecked;
	}

	/** Types an email that isn't a valid address and leaves the field. No availability check is made for one. */
	async enterInvalidEmail(email: string): Promise<void> {
		await fillAndBlur(this.emailInput, email);
	}

	/** Opens the start date field and leaves it without choosing a date */
	async leaveStartDateEmpty(): Promise<void> {
		await this.employmentStartDateInput.click();
		await this.employmentStartDateInput.press('Tab');
	}

	/** Picks the date in the start date's date picker, by its month and year selects and the day's tooltip */
	async selectStartDate(date: Date): Promise<void> {
		const { month, year, dayTitle } = toDatePickerParts(date);
		await this.employmentStartDateInput.click();
		await this.page.getByLabel('month', { exact: true }).selectOption(month);
		await this.page.getByLabel('year').selectOption(year);
		await this.page.getByTitle(`Tooltip for date: ${dayTitle}`).click();
	}
}
