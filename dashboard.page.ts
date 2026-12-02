import type { Locator, Page } from '@playwright/test';
import { BasePage } from 'pages/components/basePage';

/** How long the dashboard can take to load after a login on the sandbox, in milliseconds */
export const DASHBOARD_LOAD_TIMEOUT = 60_000;

export class DashboardPage extends BasePage {
	readonly employeesLink: Locator;
	readonly settingsButton: Locator;
	readonly companyNameHeading: Locator;
	// The app's login error page (pages/Account/LoginError), which has no test ids. LC-GT on it means sandbox login
	// signed the user in but its token endpoint then failed.
	readonly loginErrorHeading: Locator;
	readonly loginIssueCode: Locator;
	// No role/testid on this node; the date text is matched by its distinctive "Mon 24th Aug 2026" shape.
	readonly currentDateText: Locator;
	readonly addTimeOffLink: Locator;
	// People overview's "N pending absence(s)" link, only there for an admin or manager with requests to approve
	readonly pendingAbsencesButton: Locator;
	readonly headerLogoutLink: Locator;
	readonly profileButton: Locator;
	// Scoped to the "Main navigation" landmark so it doesn't match the header's own Logout link.
	readonly profileDrawerLogoutLink: Locator;
	readonly workingStatusButton: Locator;
	// Scoped to the "Main navigation" landmark, same reasoning as profileDrawerLogoutLink.
	readonly editWorkingStatusButton: Locator;
	readonly workingStatusDialog: Locator;
	readonly customStatusTextbox: Locator;
	readonly setStatusButton: Locator;
	readonly actionsButton: Locator;
	readonly appSwitcherButton: Locator;
	readonly appSwitcherDialog: Locator;
	readonly notificationsButton: Locator;
	// The notifications drawer's title, shown whether or not there are notifications
	readonly notificationsDrawerTitle: Locator;
	readonly whatsNewButton: Locator;
	readonly helpButton: Locator;
	readonly helpDialog: Locator;
	readonly documentsNavButton: Locator;
	readonly performanceNavButton: Locator;
	readonly viewProfileLink: Locator;
	// The documents tile's link to the to-do list: "Your to-do list is empty." or "View all (n)", depending on whether
	// the owner has documents to act on. Other tests can give them some, so either is accepted.
	readonly documentToDoLink: Locator;
	// Scoped two levels up from the heading (heading is wrapped in a link; the folder list is that link's sibling).
	// The same link names also appear in the Documents nav flyout, so scoping avoids collisions.
	readonly documentFoldersSection: Locator;
	// Unnamed in the accessible tree; scoped to the banner since it's the only combobox there (others live in page content).
	readonly searchCombobox: Locator;
	// The first employee in the open header search list
	readonly firstSearchResult: Locator;
	// "My summary" web clocking panel (BlipDashboardClocking); only rendered when the company has web clocking enabled.
	readonly webClockedOutStatus: Locator;
	readonly webClockedInStatus: Locator;
	readonly webClockInButton: Locator;
	readonly webClockOutButton: Locator;
	readonly webStartBreakButton: Locator;
	// Clock-in time and method, e.g. "13:49 Web Clock-in"
	readonly webClockInMethodText: Locator;
	// My summary, Leave tab
	readonly leaveSummary: Locator;
	readonly remainingAnnualLeave: Locator;
	readonly nextUpAbsence: Locator;

	constructor(page: Page) {
		super(page);

		// The sidebar's link: a manager's dashboard also has a "See all employees" link
		this.employeesLink = page.getByTestId('sideBar').getByRole('link', { name: 'Employees' });
		this.settingsButton = page.getByRole('link', { name: 'Link to Settings page' });
		// Filtered to non-empty text: this app also renders an empty placeholder level-1 heading.
		this.companyNameHeading = page.getByTestId('dashboard-company-name');
		this.loginErrorHeading = page.getByRole('heading', { name: 'Something went wrong', level: 1 });
		this.loginIssueCode = page.getByText(/^Issue code: /);
		// Text selector on purpose: the app renders the date in a plain <p> with no test id or role
		// (app/react/pages/Dashboard/index.tsx). Swap for a test id once the app adds one.
		this.currentDateText = page.getByText(/^[A-Za-z]{3} \d{1,2}(st|nd|rd|th) [A-Za-z]{3} \d{4}$/);
		this.addTimeOffLink = page.getByRole('link', { name: 'Add time off' });
		this.pendingAbsencesButton = page.getByTestId('pending-absences-button');
		this.headerLogoutLink = page.getByRole('banner').getByRole('link', { name: 'Logout' });
		this.profileButton = page.getByRole('button', { name: 'profile' });
		this.profileDrawerLogoutLink = page.getByLabel('Main').getByRole('link', { name: 'Logout' });
		this.workingStatusButton = page.getByRole('button', { name: 'Set working status' });
		this.editWorkingStatusButton = page.getByRole('button', { name: 'Edit' });
		this.workingStatusDialog = page.getByRole('dialog').filter({ hasText: 'Select your current status' });
		this.customStatusTextbox = this.workingStatusDialog.getByRole('textbox', { name: 'Enter a custom status' });
		this.setStatusButton = this.workingStatusDialog.getByRole('button', { name: 'Set status' });
		this.actionsButton = page.getByRole('button', { name: 'Actions' });
		// The link in the profile flyout. The dashboard has its own "View profile" link too, so the name alone matches both.
		this.viewProfileLink = page.getByTestId('profileLink');
		this.appSwitcherButton = page.getByRole('button', { name: 'Open app switcher modal' });
		this.appSwitcherDialog = page.getByRole('dialog').filter({ hasText: 'Bright Apps' });
		this.notificationsButton = page.getByRole('button', { name: /notifications/i });
		// Text selector on purpose: the title is a plain <p> with no test id or role
		// (app/react/components/NewHeader/components/NotificationMenu/index.tsx). Swap for a test id once the app adds one.
		this.notificationsDrawerTitle = page.getByText('Notifications', { exact: true });
		this.whatsNewButton = page.getByRole('button', { name: "What's new" });
		this.helpButton = page.getByRole('button', { name: 'Help' });
		this.helpDialog = page.getByRole('dialog').filter({ hasText: 'Bright super solutions help' });
		this.documentsNavButton = page.getByTestId('sideBar').getByRole('button', { name: 'Documents' });
		this.performanceNavButton = page.getByTestId('sideBar').getByRole('button', { name: 'Performance' });
		this.documentToDoLink = page.getByRole('link', { name: /^(Your to-do list is empty\.|View all \(\d+\))$/ });
		this.documentFoldersSection = page
			.getByRole('heading', { name: 'Document folders', level: 3 })
			.locator('../..');
		this.searchCombobox = page.getByRole('banner').getByRole('combobox');
		// .first(): any one result shows the search returned employees; which one comes first depends on other tests
		this.firstSearchResult = page.getByRole('option').first();
		this.webClockedOutStatus = page.getByText('Clocked out', { exact: true });
		// Followed by the time since clocking in, e.g. "Clocked in 0 hrs 0 mins"
		this.webClockedInStatus = page.getByText(/^Clocked in\b/);
		this.webClockInButton = page.getByRole('button', { name: 'Clock in', exact: true });
		this.webClockOutButton = page.getByRole('button', { name: 'Clock out', exact: true });
		this.webStartBreakButton = page.getByRole('button', { name: 'Start break', exact: true });
		this.webClockInMethodText = page.getByText(/^\d{2}:\d{2} Web Clock-in$/);

		// My summary, Leave tab. The tab's container has the id "loader", so it is narrowed to the one holding "Next up".
		// The remaining and total allowance share the id "allowanceText", so the remaining one is found by its label.
		this.nextUpAbsence = page.getByTestId('dashboard-summary-next-up');
		this.leaveSummary = page.getByTestId('loader').filter({ has: this.nextUpAbsence });
		this.remainingAnnualLeave = this.leaveSummary
			.getByRole('paragraph')
			.filter({ hasText: 'remaining' })
			.getByTestId('allowanceText');
	}

	// "Hi {first name}" in the My summary tile; shown for every user, unlike the HR-only company name heading
	getGreeting(firstName: string): Locator {
		return this.page.getByText(`Hi ${firstName}`, { exact: true });
	}

	// "Hi, {first name}" in the page heading; only admins and managers get it, so it shows the manager dashboard loaded
	getManagerGreeting(firstName: string): Locator {
		return this.page.getByTestId('dashboard-user-name').filter({ hasText: `Hi, ${firstName}` });
	}

	getEmployeeProfileLink(employeeName: string): Locator {
		return this.page.locator('p').filter({ hasText: employeeName }).locator('..').getByTestId('profile-link');
	}

	getTab(name: string | RegExp): Locator {
		// exact:true avoids substring collisions, e.g. "Me" matching "Overtime".
		return this.page.getByRole('tab', { name, exact: true });
	}

	getFilterChip(name: string): Locator {
		return this.page.getByRole('button', { name: `Click to filter by ${name}` });
	}

	getMySummaryHeading(name: string): Locator {
		return this.page.getByRole('heading', { name, level: 3 });
	}

	/** A link in the Documents or Performance sidebar flyout, e.g. "Goals"; it's only there once the flyout is open */
	getNavFlyoutLink(name: string): Locator {
		return this.page.getByRole('link', { name });
	}

	/** The What's new panel's heading, e.g. "Latest product updates" */
	getWhatsNewHeading(name: string): Locator {
		return this.page.getByRole('heading', { name });
	}

	/** Selects a dashboard tab, e.g. People overview's "Who's absent?" or My summary's "Leave" */
	async selectTab(name: string): Promise<void> {
		await this.getTab(name).click();
	}

	async openMySummaryLeave(): Promise<void> {
		await this.getTab('Leave').click();
	}

	/** The remaining annual leave on My summary in minutes, read from text such as "196 hrs 30 mins" */
	async getRemainingAnnualLeaveInMinutes(): Promise<number> {
		const text = await this.remainingAnnualLeave.innerText();
		const [hours, minutes] = (text.match(/-?\d+/g) ?? []).map(Number);
		return hours * 60 + minutes;
	}

	getPresetStatusButton(name: string): Locator {
		return this.workingStatusDialog.getByRole('button', { name });
	}

	getQuickActionLink(name: string): Locator {
		return this.page.getByRole('link', { name });
	}

	getAppSwitcherTile(name: string): Locator {
		return this.appSwitcherDialog.getByRole('link', { name });
	}

	getDocumentFolderLink(name: string): Locator {
		return this.documentFoldersSection.getByRole('link', { name });
	}

	async login(email: string, password: string): Promise<void> {
		await this.page.goto('/');
		await this.page.getByRole('textbox', { name: 'Email address' }).fill(email);
		await this.page.getByRole('textbox', { name: 'Password visibility' }).fill(password);
		await this.page.getByRole('button', { name: 'Login' }).click();
	}

	/**
	 * Logs in and waits for `loaded`, which shows the user's dashboard has loaded. If the app shows its login error page
	 * instead (sandbox login failing, e.g. issue code LC-GT), it logs in once more. A second error page, or neither page
	 * within the timeout, throws an error starting "Login failed", which the flakiness report counts as the environment.
	 */
	async loginAndWaitFor(email: string, password: string, loaded: Locator): Promise<void> {
		const firstIssueCode = await this.loginOnce(email, password, loaded);
		if (firstIssueCode === null) {
			return;
		}
		const secondIssueCode = await this.loginOnce(email, password, loaded);
		if (secondIssueCode !== null) {
			throw new Error(
				`Login failed twice: the app showed login issue code ${firstIssueCode}, then ${secondIssueCode}`
			);
		}
	}

	/** Logs in once; returns null once `loaded` shows, or the issue code if the login error page shows instead */
	private async loginOnce(email: string, password: string, loaded: Locator): Promise<string | null> {
		await this.login(email, password);
		try {
			await loaded.or(this.loginErrorHeading).waitFor({ timeout: DASHBOARD_LOAD_TIMEOUT });
		} catch (error) {
			throw new Error(
				`Login failed: neither the dashboard nor the login error page showed within ${
					DASHBOARD_LOAD_TIMEOUT / 1000
				} s. ${error instanceof Error ? error.message : String(error)}`
			);
		}
		if (!(await this.loginErrorHeading.isVisible())) {
			return null;
		}
		// The page only shows an issue code when the app has one; allTextContents doesn't wait for it
		const [issueText = ''] = await this.loginIssueCode.allTextContents();
		return issueText.replace('Issue code:', '').trim() || 'none';
	}

	async goToDashboard(): Promise<void> {
		await this.page.goto('/dashboard');
	}

	async navigateToSettings(): Promise<void> {
		await this.settingsButton.click();
	}

	/**
	 * Opens the company's own folder, "<company name> documents", by its route. The folder list it is linked from shows
	 * 10 folders a page, and every team adds a folder to it, so the link can be on a later page.
	 */
	async navigateToCompanyDocuments(): Promise<void> {
		await this.page.goto('/document/Company');
		await this.page.getByTestId('breadcrumb-current-folder').waitFor();
		await this.page.getByTestId('documents-loading').waitFor({ state: 'hidden' });
	}

	async navigateToEmployee(employeeName: string): Promise<void> {
		await this.page.waitForLoadState('domcontentloaded');
		await this.employeesLink.click();
		await this.getEmployeeProfileLink(employeeName).click();
		// Wait for the profile to finish loading: on a slow sandbox an unfinished profile navigation can land after,
		// and override, the caller's next navigation (e.g. Who's In's click on Time Tracking)
		await this.page.waitForURL(/\/employee-profile\/\d+\//);
	}

	async navigateToOwnProfile(): Promise<void> {
		await this.profileButton.click();
		await this.viewProfileLink.click();
	}

	async navigateToAddTimeOff(): Promise<void> {
		await this.addTimeOffLink.click();
	}

	async logoutFromHeader(): Promise<void> {
		await this.headerLogoutLink.click();
	}

	async logoutFromProfileDrawer(): Promise<void> {
		await this.profileButton.click();
		await this.profileDrawerLogoutLink.click();
	}

	async openWorkingStatusModal(): Promise<void> {
		await this.profileButton.click();
		// companyAU is worker-scoped, so a status set by an earlier test persists; open via whichever button is showing.
		await this.workingStatusButton.or(this.editWorkingStatusButton).click();
	}

	async selectPresetWorkingStatus(name: string): Promise<void> {
		await this.getPresetStatusButton(name).click();
	}

	async enterCustomWorkingStatus(text: string): Promise<void> {
		await this.customStatusTextbox.fill(text);
	}

	async openQuickActions(): Promise<void> {
		await this.actionsButton.click();
	}

	async navigateViaQuickAction(name: string): Promise<void> {
		await this.getQuickActionLink(name).click();
	}

	async openAppSwitcher(): Promise<void> {
		await this.appSwitcherButton.click();
	}

	async openNotifications(): Promise<void> {
		await this.notificationsButton.click();
	}

	async openWhatsNew(): Promise<void> {
		await this.whatsNewButton.click();
	}

	async openHelp(): Promise<void> {
		await this.helpButton.click();
	}

	async openDocumentsFlyout(): Promise<void> {
		await this.documentsNavButton.click();
	}

	async openPerformanceFlyout(): Promise<void> {
		await this.performanceNavButton.click();
	}

	async openSearchCombobox(): Promise<void> {
		await this.searchCombobox.click();
	}

	async webClockIn(): Promise<void> {
		await this.webClockInButton.click();
	}

	async webClockOut(): Promise<void> {
		await this.webClockOutButton.click();
	}
}
