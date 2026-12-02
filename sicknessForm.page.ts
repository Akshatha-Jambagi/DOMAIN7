import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';
import { fillAndBlur } from 'pages/components/formInputs';
import type { UploadFile } from 'types/documents.types';
import type {
	EntitlementBalance,
	EntitlementBalanceResponse,
	RewrittenEntitlementBalanceResponse,
	SicknessTimeRequest,
} from 'types/sickness.types';

/** A sickness as the form takes it: dates typed as dd/MM/yyyy, times as HH:mm, the reason as an option of its select */
export type SicknessEntry = {
	reason: string;
	startDate: string;
	endDate: string;
	startTime: string;
	endTime: string;
	notes: string;
};

const ENTITLEMENT_PATTERN_PATH = /\/absence\/entitlement\/employee\/[^/]+\/pattern$/;

export const isSicknessBalanceUrl = (url: URL) =>
	ENTITLEMENT_PATTERN_PATH.test(url.pathname) &&
	url.searchParams.get('absenceType') === 'sickness' &&
	url.searchParams.has('asOf');

function toEntitlementBalanceResponse(status: number, body: string, asOf: string | null): EntitlementBalanceResponse {
	const parsed = body
		? (JSON.parse(body) as { entitlementBalance?: EntitlementBalance; errors?: { code: string }[] })
		: {};
	return {
		asOf,
		status,
		balance: status === 200 ? parsed.entitlementBalance ?? null : null,
		errorCodes: (parsed.errors ?? []).map(({ code }) => code),
	};
}

/**
 * The add and edit sickness form (add personal/carer's leave in AU), with its fit notes, return to work and
 * confirmation screen. Opened from the profile's Absence tab, or straight from its URL. It's the only page that asks
 * for the entitlement balance, so the helpers that watch or rewrite that request live here too.
 */
export class SicknessFormPage extends BasePage {
	// Sickness Form Locators
	readonly sicknessReasonSelect: Locator;
	readonly sicknessStartDate: Locator;
	readonly sicknessEndDate: Locator;
	readonly sicknessStartTime: Locator;
	readonly sicknessEndTime: Locator;
	readonly sicknessNotesInput: Locator;
	readonly sicknessSubmitButton: Locator;
	readonly sicknessSummaryReason: Locator;

	// Sickness fit notes: the admin's request, and a fit note added to the sickness
	readonly fitNoteRequestCheckbox: Locator;
	readonly fitNoteRequestedTimelineEntry: Locator;
	readonly addFitNoteButton: Locator;
	readonly fitNoteFileInput: Locator;
	readonly attachFileButton: Locator;
	readonly fitNotePeriodInput: Locator;
	readonly documentUploadMessage: Locator;
	readonly fitNoteAdded: Locator;

	// Sickness return to work: the section on an ended sickness, and its three-step form in a side drawer
	readonly createReturnToWorkButton: Locator;
	readonly returnToWorkDrawer: Locator;
	readonly selfDiagnosedOption: Locator;
	readonly reasonForAbsenceInput: Locator;
	readonly recordOfDiscussionInput: Locator;
	readonly returnToWorkNextButton: Locator;
	readonly returnToWorkBackButton: Locator;
	readonly returnToWorkCancelButton: Locator;
	readonly returnToWorkCompleteButton: Locator;
	readonly returnToWorkErrorAlert: Locator;
	readonly diagnosisError: Locator;
	readonly reasonForAbsenceError: Locator;
	readonly returnToWorkIncompleteStatus: Locator;
	readonly returnToWorkCompleteStatus: Locator;
	readonly returnToWorkUploadedStatus: Locator;

	// Sickness Form Company Paid Locators
	readonly sicknessCompanyPaidToggle: Locator;
	readonly sicknessCompanyPaidSwitch: Locator;
	readonly sicknessPaidDurationUnit: Locator;
	readonly sicknessPaidDurationDays: Locator;

	// Sickness Form Entitlement Section Locators (Personal / Carer's Leave balance in AU)
	readonly sicknessEntitlementSection: Locator;
	readonly sicknessDeductionValue: Locator;
	readonly sicknessRemainingBalance: Locator;
	readonly sicknessTotalEntitlement: Locator;
	readonly sicknessDeductionEditButton: Locator;
	readonly sicknessDeductionHoursInput: Locator;
	readonly sicknessDeductionMinutesInput: Locator;
	readonly sicknessNegativeBalanceAlert: Locator;

	readonly sicknessFormHeading: Locator;
	readonly confirmationHeader: Locator;
	// The confirmation's summary card: start and end as "Thu, 05 Mar 2026 09:00"
	readonly summaryStartDate: Locator;
	readonly summaryEndDate: Locator;
	readonly backToProfileButton: Locator;

	constructor(page: Page) {
		super(page);

		// Sickness Form Locators
		this.sicknessReasonSelect = page.getByTestId('sick-reason-select');
		this.sicknessStartDate = page.getByRole('textbox', { name: 'Start' });
		this.sicknessEndDate = page.getByRole('textbox', { name: 'End' });
		this.sicknessStartTime = page.getByTestId('sickStart-timeInput');
		this.sicknessEndTime = page.getByTestId('sickEnd-timeInput');
		this.sicknessNotesInput = page.getByTestId('sick-notesInput');
		this.sicknessSubmitButton = page.getByTestId('sick-submit');
		this.sicknessSummaryReason = page.getByTestId('sickSmry-sicknessReason');

		// Sickness fit notes. The request checkbox's input is drawn by the label around it, which is what a user clicks.
		this.fitNoteRequestCheckbox = page
			.getByTestId('checkboxLabel')
			.filter({ has: page.getByTestId('sick-fitnote-requestChk') });
		// The sickness timeline's entry for a fit note request, "Fit note requested on: <date>". The timeline has no test
		// ids, and the request has no other trace on screen: its modal only appears if the request fails.
		this.fitNoteRequestedTimelineEntry = page.getByText('Fit note requested on:');
		this.addFitNoteButton = page.getByTestId('sick-fitnote-addBtn');
		this.fitNoteFileInput = page.getByTestId('dnd');
		// The file picker's Attach and the upload dialog's Finish share the id "finish"; only one dialog is open at a time
		this.attachFileButton = page.getByRole('dialog').getByTestId('finish');
		this.fitNotePeriodInput = page.getByTestId('sick-fitnote-periodInput');
		this.documentUploadMessage = page.getByTestId('message');
		// "Fit note added" on an employee's own sickness: Yes or No
		this.fitNoteAdded = page.getByTestId('sick-fit-note');

		// Sickness return to work. Every id has the app's "sick-rtw-" prefix.
		this.createReturnToWorkButton = page.getByTestId('sick-rtw-open-rtw-form');
		this.returnToWorkDrawer = page.getByTestId('sick-rtw-sidedrawer');
		// The radio's id is on an unstyled input with no size of its own, so its label is what gets clicked
		this.selfDiagnosedOption = page.locator('label').filter({ has: page.getByTestId('sick-rtw-self-diagnosed') });
		this.reasonForAbsenceInput = page.getByTestId('sick-rtw-absence-reason');
		this.recordOfDiscussionInput = page.getByTestId('sick-rtw-discussion-notes');
		this.returnToWorkNextButton = page.getByTestId('sick-rtw-next-button');
		this.returnToWorkBackButton = page.getByTestId('sick-rtw-back-button');
		this.returnToWorkCancelButton = page.getByTestId('sick-rtw-cancel-button');
		this.returnToWorkCompleteButton = page.getByTestId('sick-rtw-complete-button');
		// "Some required fields are missing or contain errors." at the top of the step
		this.returnToWorkErrorAlert = page.getByTestId('sick-rtw-error-alert');
		this.diagnosisError = page.getByTestId('sick-rtw-self-diagnosed-error');
		this.reasonForAbsenceError = page.getByTestId('sick-rtw-absence-reason-error');
		this.returnToWorkIncompleteStatus = page.getByTestId('sick-rtw-incomplete-status');
		// Completed in the form, but not yet saved with the sickness
		this.returnToWorkCompleteStatus = page.getByTestId('sick-rtw-complete-status');
		// Saved with the sickness: the server records the return to work as completed
		this.returnToWorkUploadedStatus = page.getByTestId('sick-rtw-uploaded-status');

		// Sickness Form Company Paid Locators
		this.sicknessCompanyPaidToggle = page.getByTestId('sick-isPaid');
		// The toggle's input has no size, so Playwright can't click it; this is the Switch's own label that draws it
		this.sicknessCompanyPaidSwitch = this.sicknessCompanyPaidToggle.locator('xpath=ancestor::label[1]');
		this.sicknessPaidDurationUnit = page.getByTestId('sick-paid-unit');
		this.sicknessPaidDurationDays = page.getByTestId('sick-paid-days');

		// Sickness Form Entitlement Section Locators
		this.sicknessEntitlementSection = page.getByTestId('sickness-entitlement-section');
		// "Take from balance": the deduction for the sickness being entered, filled in from its duration
		this.sicknessDeductionValue = page.getByTestId('sickness-entitlement-deduction-value');
		// Balance as of the start date, less taken and less the deduction above
		this.sicknessRemainingBalance = page.getByTestId('sickness-entitlement-remaining-balance-value');
		// Shown as "/ 9h 14m": the balance total as of the start date
		this.sicknessTotalEntitlement = page.getByTestId('sickness-entitlement-total-entitlement-value');
		// Opens "Take from balance" as an hours and minutes editor. Variable employees get the editor straight away.
		this.sicknessDeductionEditButton = page.getByTestId('sickness-entitlement-edit-button');
		this.sicknessDeductionHoursInput = page.getByTestId('sickness-entitlement-hours-mins-input-hours-input');
		this.sicknessDeductionMinutesInput = page.getByTestId('sickness-entitlement-hours-mins-input-minutes-input');
		// Only shown in AU, with negative balances off, once the deduction is more than the remaining balance
		this.sicknessNegativeBalanceAlert = page.getByTestId('negative-balance-alert-message');

		this.sicknessFormHeading = page.getByRole('heading', { name: /Add sickness for/ });
		this.confirmationHeader = page.getByTestId('conf-header-txt');
		this.summaryStartDate = page.getByTestId('sickSmry-startDate');
		this.summaryEndDate = page.getByTestId('sickSmry-endDate');
		// "Back to profile" when the form was opened from the profile
		this.backToProfileButton = page.getByTestId('conf-done-btn');
	}

	async fillSicknessForm(sickness: SicknessEntry): Promise<void> {
		await this.sicknessReasonSelect.selectOption(sickness.reason);
		await this.sicknessStartDate.fill(sickness.startDate);
		await this.sicknessEndDate.fill(sickness.endDate);
		await this.sicknessStartTime.fill(sickness.startTime);
		await this.sicknessEndTime.fill(sickness.endTime);
		await this.sicknessNotesInput.fill(sickness.notes);
	}

	async submitSicknessForm(): Promise<void> {
		await this.sicknessSubmitButton.click();
	}

	/** Leaves the confirmation for the profile the form was opened from */
	async backToProfile(): Promise<void> {
		await this.backToProfileButton.click();
	}

	/**
	 * Saves changes to an existing sickness and waits for the server to answer. The confirmation shows the new details
	 * before the save has finished, so reloading straight away cancelled the save.
	 */
	async saveSicknessChanges(): Promise<void> {
		const saved = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'PUT' &&
				/\/absence\/employee\/[^/]+\/sickness\/[^/]+\/time$/.test(new URL(response.url()).pathname)
		);
		await this.sicknessSubmitButton.click();
		await saved;
	}

	/** Opens an existing sickness: the full editor for an admin, or the fit note and documents editor for the employee */
	async gotoSickness(employeeId: number, sicknessGuid: string): Promise<void> {
		await this.page.goto(`/employee/${employeeId}/sickness/${sicknessGuid}`);
	}

	/**
	 * Expands every row of the sickness timeline, which opens collapsed. A row shows only its date, who made the change
	 * and how many changes; what changed (e.g. "Fit note requested on:") is inside it. A sickness has only a few rows.
	 * An expanded row's button is no longer named "expand row content", so the first collapsed row is expanded each time.
	 */
	async expandSicknessTimeline(): Promise<void> {
		const expandButtons = this.page.getByRole('button', { name: 'expand row content' });
		await expandButtons.first().waitFor();
		const collapsedRows = await expandButtons.count();
		for (let row = 0; row < collapsedRows; row++) {
			await expandButtons.first().click();
		}
	}

	async openReturnToWorkForm(): Promise<void> {
		await this.createReturnToWorkButton.click();
	}

	/** Step 1's answers that aren't filled in for you: a self-diagnosed sickness and the reason for absence */
	async answerReturnToWorkStep1(reasonForAbsence: string): Promise<void> {
		await this.selfDiagnosedOption.click();
		await this.reasonForAbsenceInput.fill(reasonForAbsence);
	}

	/** Step 2's one answer that isn't filled in for you */
	async enterRecordOfDiscussion(recordOfDiscussion: string): Promise<void> {
		await this.recordOfDiscussionInput.fill(recordOfDiscussion);
	}

	async goToNextReturnToWorkStep(): Promise<void> {
		await this.returnToWorkNextButton.click();
	}

	async goBackAReturnToWorkStep(): Promise<void> {
		await this.returnToWorkBackButton.click();
	}

	/** Cancel is on step 1 only; it closes the drawer and keeps what was entered */
	async cancelReturnToWorkForm(): Promise<void> {
		await this.returnToWorkCancelButton.click();
	}

	/** Complete is on step 3; it closes the drawer. The form is only saved when the sickness is. */
	async completeReturnToWorkForm(): Promise<void> {
		await this.returnToWorkCompleteButton.click();
	}

	async chooseSicknessReason(reason: string): Promise<void> {
		await this.sicknessReasonSelect.selectOption(reason);
	}

	/** Types the sickness end date, e.g. "18/11/2026". The form applies it when the field loses focus. */
	async changeSicknessEndDate(date: string): Promise<void> {
		await fillAndBlur(this.sicknessEndDate, date);
	}

	async requestFitNote(): Promise<void> {
		await this.fitNoteRequestCheckbox.click();
	}

	/**
	 * Adds a fit note file to the sickness, covering one day picked in the calendar by its label, e.g.
	 * "Wednesday, 19 Nov"
	 */
	async addFitNote(file: UploadFile, dayLabel: string): Promise<void> {
		await this.addFitNoteButton.click();
		await this.fitNoteFileInput.setInputFiles(file);
		await this.attachFileButton.click();
		await this.fitNotePeriodInput.click();
		// The period is a date range picker: the first click sets the range's start and the second its end, so clicking
		// the same day twice covers that one day
		await this.page.getByLabel(dayLabel).click();
		await this.page.getByLabel(dayLabel).click();
	}

	/** Opens the add sickness form straight from its URL, as someone without a link to it would */
	async gotoAddSickness(employeeId: number): Promise<void> {
		await this.page.goto(`/employee/${employeeId}/sickness`);
	}

	/**
	 * Waits for the next balance request the add sickness screen makes once a start date is entered.
	 * Pass asOf to skip requests for other dates, e.g. an earlier date still in flight.
	 * Call before entering the date so the request can't be missed.
	 */
	async waitForEntitlementBalance(asOf?: string): Promise<EntitlementBalanceResponse> {
		const response = await this.page.waitForResponse((candidate) => {
			const url = new URL(candidate.url());
			return (
				candidate.request().method() === 'GET' &&
				isSicknessBalanceUrl(url) &&
				(asOf === undefined || url.searchParams.get('asOf') === asOf)
			);
		});
		const status = response.status();
		const body = status === 204 ? '' : await response.text();
		return toEntitlementBalanceResponse(status, body, new URL(response.url()).searchParams.get('asOf'));
	}

	/**
	 * Enters formDate (YYYY-MM-DD) as the start and end date, with the balance requests for formDate sent as of asOf
	 * instead, so the screen shows asOf's balance against formDate. The screen caches the balance by its own date and more
	 * than one request for it goes out, so every request for formDate is changed for the rest of the page, or a later
	 * unchanged one would overwrite the cache. Any earlier rewrite is stopped first. Use a different formDate for each
	 * call, so the screen can't show a balance it cached for an earlier one. Returns the first response the screen was given.
	 */
	async enterSicknessDateWithBalanceAsOf(
		formDate: string,
		asOf: string
	): Promise<RewrittenEntitlementBalanceResponse> {
		await this.stopRewritingEntitlementBalance();
		let resolveResponse: (response: RewrittenEntitlementBalanceResponse) => void = () => undefined;
		const rewrittenResponse = new Promise<RewrittenEntitlementBalanceResponse>((resolve) => {
			resolveResponse = resolve;
		});
		await this.page.route(isSicknessBalanceUrl, async (route) => {
			const url = new URL(route.request().url());
			const requestedAsOf = url.searchParams.get('asOf');
			if (requestedAsOf !== formDate) {
				await route.fallback();
				return;
			}
			url.searchParams.set('asOf', asOf);
			try {
				const response = await route.fetch({ url: url.toString() });
				const status = response.status();
				const body = status === 204 ? '' : await response.text();
				await route.fulfill({ response });
				resolveResponse({ ...toEntitlementBalanceResponse(status, body, asOf), requestedAsOf });
			} catch {
				// Not rethrown: Playwright's error for a failed fetch includes the request's headers, so the auth token would
				// end up in the test output and report. This happens when a late refetch is cut off by the test ending; a
				// failure mid-test still fails it, as the returned promise never resolves.
			}
		});
		// The form only asks for a balance once it has a start date
		await this.enterSicknessDates(formDate);
		return rewrittenResponse;
	}

	/** Stops rewriting balance requests, ignoring any still in flight. Call after tests that rewrite them. */
	async stopRewritingEntitlementBalance(): Promise<void> {
		await this.page.unrouteAll({ behavior: 'ignoreErrors' });
	}

	/** Records the status of every balance response for the employee from now on, e.g. to show none came back with a balance */
	recordEntitlementBalanceStatuses(employeeGuid: string): number[] {
		const statuses: number[] = [];
		this.page.on('response', (response) => {
			const { pathname } = new URL(response.url());
			if (ENTITLEMENT_PATTERN_PATH.test(pathname) && pathname.includes(employeeGuid)) {
				statuses.push(response.status());
			}
		});
		return statuses;
	}

	/** Enters the sickness start and end dates (YYYY-MM-DD), typed as the inputs expect them: dd/MM/yyyy */
	async enterSicknessDates(startIsoDate: string, endIsoDate = startIsoDate): Promise<void> {
		await this.sicknessStartDate.fill(startIsoDate.split('-').reverse().join('/'));
		await this.sicknessEndDate.fill(endIsoDate.split('-').reverse().join('/'));
	}

	/** Enters a single-day sickness and returns the balance request the screen made for it */
	async enterSicknessDateAndWaitForBalance(isoDate: string): Promise<EntitlementBalanceResponse> {
		const balanceResponse = this.waitForEntitlementBalance();
		await this.enterSicknessDates(isoDate);
		return balanceResponse;
	}

	/** Fills a single-day leave on the date (YYYY-MM-DD) */
	async fillPersonalCarersLeaveForm(
		reason: string,
		isoDate: string,
		startTime: string,
		endTime: string,
		notes: string
	): Promise<void> {
		const inputDate = isoDate.split('-').reverse().join('/');
		await this.fillSicknessForm({ reason, startDate: inputDate, endDate: inputDate, startTime, endTime, notes });
	}

	/** Opens "Take from balance" as an editor. It stays open until the dates change. */
	async openSicknessDeductionEditor(): Promise<void> {
		await this.sicknessDeductionEditButton.click();
		await this.sicknessDeductionHoursInput.waitFor();
	}

	/** Types the deduction into the open "Take from balance" editor */
	async enterSicknessDeduction({ hours, minutes }: { hours: number; minutes: number }): Promise<void> {
		await this.sicknessDeductionHoursInput.fill(String(hours));
		await this.sicknessDeductionMinutesInput.fill(String(minutes));
	}

	async setSicknessCompanyPaid(isPaid: boolean): Promise<void> {
		if ((await this.sicknessCompanyPaidToggle.isChecked()) !== isPaid) {
			await this.sicknessCompanyPaidSwitch.click();
		}
	}

	/** Submits the sickness form and returns the outcome of the create request it sends, with the payment it sent */
	async submitSicknessFormAndWaitForResponse(): Promise<{
		status: number;
		errorCodes: string[];
		body: string;
		sicknessPayment: SicknessTimeRequest['sicknessPayment'];
	}> {
		const responsePromise = this.page.waitForResponse(
			(candidate) =>
				candidate.request().method() === 'POST' &&
				/\/absence\/employee\/[^/]+\/sickness\/time$/.test(new URL(candidate.url()).pathname)
		);
		await this.sicknessSubmitButton.click();
		const response = await responsePromise;
		const body = await response.text();
		const isJsonError = !response.ok() && body.trimStart().startsWith('{');
		const errors = isJsonError ? (JSON.parse(body) as { errors?: { code: string }[] }).errors ?? [] : [];
		const { sicknessPayment } = response.request().postDataJSON() as SicknessTimeRequest;
		return { status: response.status(), errorCodes: errors.map(({ code }) => code), body, sicknessPayment };
	}
}
