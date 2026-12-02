import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { DashboardPage } from 'pages/dashboard.page';
import { dashboardData } from './data/dashboard.data';

const {
	mainNavLinks,
	peopleOverviewTabs,
	mySummaryTabs,
	rotasTabs,
	absenceQuickActions,
	overtimeAndToilQuickActions,
	peopleAndRecruitmentQuickActions,
	appSwitcherTiles,
	documentFolderLinks,
} = dashboardData;

// Tagged per test: smoke keeps the core dashboard checks, and regression runs the rest
test.describe('UK Dashboard', () => {
	let dashboardPage: DashboardPage;

	test.beforeEach(({ loginAsAdmin }) => {
		dashboardPage = loginAsAdmin;
	});

	// Read-only checks share one login, with a step per check so the report still shows which one failed. Each login is
	// a round trip to the sandbox's identity service, the main source of environment failures.
	test('An admin sees the dashboard heading, tiles and tabs', { tag: Tags.Smoke }, async ({ company }) => {
		await test.step('heading shows the company name and the current date', async () => {
			await expect(dashboardPage.companyNameHeading).toHaveText(company.companyName);
			await expect(dashboardPage.currentDateText).toHaveText(dashboardData.expectedCurrentDateText());
		});

		// Only the to-do link's target is checked, not its text: the admin's to-do list isn't empty, so no empty state
		await test.step('documents tile links to the to-do list and the document folders', async () => {
			await expect(dashboardPage.documentToDoLink).toHaveAttribute('href', dashboardData.documentToDoUrl);
			await expect(dashboardPage.getDocumentFolderLink(documentFolderLinks.myDocuments.name)).toHaveAttribute(
				'href',
				documentFolderLinks.myDocuments.url
			);
			await expect(
				dashboardPage.getDocumentFolderLink(documentFolderLinks.companyDocuments.name)
			).toHaveAttribute('href', documentFolderLinks.companyDocuments.url);
		});

		await test.step('People overview: "Who\'s absent?" tab shows the annual leave filter', async () => {
			await dashboardPage.selectTab(peopleOverviewTabs.whosAbsent.name);

			await expect(dashboardPage.getTab(peopleOverviewTabs.whosAbsent.name)).toHaveAttribute(
				'aria-selected',
				'true'
			);
			await expect(dashboardPage.getFilterChip(peopleOverviewTabs.whosAbsent.filterChipName)).toBeVisible();
		});

		await test.step('People overview: "Working status" tab shows the working from home filter', async () => {
			await dashboardPage.selectTab(peopleOverviewTabs.workingStatus.name);

			await expect(dashboardPage.getTab(peopleOverviewTabs.workingStatus.name)).toHaveAttribute(
				'aria-selected',
				'true'
			);
			await expect(dashboardPage.getFilterChip(peopleOverviewTabs.workingStatus.filterChipName)).toBeVisible();
		});

		await test.step('My summary: "Leave" tab shows annual leave', async () => {
			await dashboardPage.selectTab(mySummaryTabs.leave.name);

			await expect(dashboardPage.getTab(mySummaryTabs.leave.name)).toHaveAttribute('aria-selected', 'true');
			await expect(dashboardPage.getMySummaryHeading(mySummaryTabs.leave.headingName)).toBeVisible();
		});

		await test.step('My summary: "Overtime" tab shows claims', async () => {
			await dashboardPage.selectTab(mySummaryTabs.overtime.name);

			await expect(dashboardPage.getTab(mySummaryTabs.overtime.name)).toHaveAttribute('aria-selected', 'true');
			await expect(dashboardPage.getMySummaryHeading(mySummaryTabs.overtime.headingName)).toBeVisible();
		});

		await test.step('Rotas and shifts: "Me" tab can be selected', async () => {
			await dashboardPage.selectTab(rotasTabs.me);

			await expect(dashboardPage.getTab(rotasTabs.me)).toHaveAttribute('aria-selected', 'true');
		});

		await test.step('Rotas and shifts: "Team" tab can be selected', async () => {
			await dashboardPage.selectTab(rotasTabs.team);

			await expect(dashboardPage.getTab(rotasTabs.team)).toHaveAttribute('aria-selected', 'true');
		});

		// Last: opening the search list covers part of the page
		await test.step('header search lists employees', async () => {
			await expect(dashboardPage.searchCombobox).toBeVisible();

			await dashboardPage.openSearchCombobox();

			await expect(dashboardPage.firstSearchResult).toBeVisible();
		});
	});

	// Quarantined: on the sandbox, the E-learning panel often never finishes loading (seen 24 Nov, two runs in a row).
	// Take it out of quarantine once E-learning loads reliably there.
	test(
		'My summary: the "E-learning" tab shows assigned courses',
		{
			tag: Tags.Quarantine,
			annotation: { type: 'issue', description: 'TODO: add the ticket URL for the E-learning panel not loading' },
		},
		async () => {
			await dashboardPage.selectTab(mySummaryTabs.eLearning.name);

			await expect(dashboardPage.getTab(mySummaryTabs.eLearning.name)).toHaveAttribute('aria-selected', 'true');
			await expect(dashboardPage.getMySummaryHeading(mySummaryTabs.eLearning.headingName)).toBeVisible();
		}
	);

	// Each panel is opened from a freshly loaded dashboard (a page load, not a login) so one left open can't cover the next
	test('An admin opens the header and navigation panels', { tag: Tags.Smoke }, async ({ page }) => {
		await test.step('app switcher lists the Bright apps', async () => {
			await dashboardPage.openAppSwitcher();

			await expect(dashboardPage.appSwitcherDialog).toBeVisible();
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.brightHr.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.brightHr.url
			);
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.brightSafe.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.brightSafe.url
			);
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.brainbox.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.brainbox.url
			);
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.brightExchange.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.brightExchange.url
			);
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.pop.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.pop.url
			);
			await expect(dashboardPage.getAppSwitcherTile(appSwitcherTiles.blip.name)).toHaveAttribute(
				'href',
				appSwitcherTiles.blip.url
			);
		});

		await dashboardPage.goToDashboard();
		// Only that the drawer opens, not its contents: the admin's notifications aren't empty, and other tests add to them
		await test.step('notifications drawer opens', async () => {
			await dashboardPage.openNotifications();

			await expect(dashboardPage.notificationsDrawerTitle).toBeVisible();
		});

		await dashboardPage.goToDashboard();
		await test.step('Documents and Performance in the sidebar open flyouts rather than pages', async () => {
			await expect(dashboardPage.documentsNavButton).toBeVisible();
			await expect(dashboardPage.performanceNavButton).toBeVisible();

			await dashboardPage.openDocumentsFlyout();
			await expect(dashboardPage.getNavFlyoutLink(dashboardData.documentsFlyoutLinkText)).toBeVisible();

			await dashboardPage.openPerformanceFlyout();
			await expect(dashboardPage.getNavFlyoutLink(dashboardData.performanceFlyoutLinkText)).toBeVisible();
		});

		await dashboardPage.goToDashboard();
		await test.step('"What\'s new" and "Help" in the header open their panels', async () => {
			await dashboardPage.openWhatsNew();
			await expect(dashboardPage.getWhatsNewHeading(dashboardData.whatsNewHeading)).toBeVisible();

			await dashboardPage.openHelp();
			await expect(dashboardPage.helpDialog).toBeVisible();
		});

		// Last: it leaves the dashboard
		await dashboardPage.goToDashboard();
		await test.step('"Add time off" opens the absence page', async () => {
			await dashboardPage.navigateToAddTimeOff();

			await expect(page).toHaveURL(dashboardData.addTimeOffUrl);
		});
	});

	// Regression only: smoke sets a working status from the employee profile header (employee-profile/permissions.spec.ts)
	// Changes the owner's saved working status. It's kept on the server, so every later test that logs in as the owner
	// sees it; openWorkingStatusModal opens the modal from either the "Set" or the "Edit" button for that reason.
	test('An admin sets their working status from the profile menu', { tag: Tags.Regression }, async () => {
		// Saves nothing, so it runs first, while the modal opens on the owner's current status
		await test.step('typing a custom status enables "Set status"', async () => {
			await dashboardPage.openWorkingStatusModal();
			await expect(dashboardPage.setStatusButton).toBeDisabled();

			await dashboardPage.enterCustomWorkingStatus(dashboardData.customWorkingStatusText);

			await expect(dashboardPage.setStatusButton).toBeEnabled();
		});

		await dashboardPage.goToDashboard();
		await test.step('choosing a preset status saves it and closes the modal', async () => {
			await dashboardPage.openWorkingStatusModal();
			await expect(dashboardPage.workingStatusDialog).toBeVisible();

			await dashboardPage.selectPresetWorkingStatus(dashboardData.workingStatusPreset);

			await expect(dashboardPage.workingStatusDialog).toBeHidden();
			await expect(dashboardPage.editWorkingStatusButton).toBeVisible();
		});
	});

	test('Main navigation links open their pages', { tag: Tags.Smoke }, async ({ page }) => {
		await test.step('Employees', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.employees.name);
			await expect(page).toHaveURL(mainNavLinks.employees.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Calendar', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.calendar.name);
			await expect(page).toHaveURL(mainNavLinks.calendar.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Rotas & shifts', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.rotas.name);
			await expect(page).toHaveURL(mainNavLinks.rotas.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Time Tracking', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.timeTracking.name);
			await expect(page).toHaveURL(mainNavLinks.timeTracking.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('E-Learning', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.eLearning.name);
			await expect(page).toHaveURL(mainNavLinks.eLearning.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Reports', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.reports.name);
			await expect(page).toHaveURL(mainNavLinks.reports.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Payroll', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.payroll.name);
			await expect(page).toHaveURL(mainNavLinks.payroll.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Expenses', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.expenses.name);
			await expect(page).toHaveURL(mainNavLinks.expenses.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Recruitment', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.recruitment.name);
			await expect(page).toHaveURL(mainNavLinks.recruitment.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('HR Advice', async () => {
			await dashboardPage.navigateViaMainNav(mainNavLinks.hrAdvice.name);
			await expect(page).toHaveURL(mainNavLinks.hrAdvice.url);
		});
	});

	// Separate tests: logging out ends the session
	test('An admin logs out from the header', { tag: Tags.Smoke }, async ({ page }) => {
		await dashboardPage.logoutFromHeader();

		await expect(page).toHaveURL(dashboardData.logoutUrl);
	});

	test('An admin logs out from the profile menu', { tag: Tags.Regression }, async ({ page }) => {
		await dashboardPage.logoutFromProfileDrawer();

		await expect(page).toHaveURL(dashboardData.logoutUrl);
	});

	// One test per group of quick actions: a single 9-link test averaged 69s against the 120s timeout and timed out on
	// slow sandbox runs, while one test per link added a login per link
	test('Absence quick actions open their pages', { tag: Tags.Smoke }, async ({ page }) => {
		await test.step('Add annual leave', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(absenceQuickActions.annualLeave.name);
			await expect(page).toHaveURL(absenceQuickActions.annualLeave.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Add sickness', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(absenceQuickActions.sickness.name);
			await expect(page).toHaveURL(absenceQuickActions.sickness.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Add lateness', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(absenceQuickActions.lateness.name);
			await expect(page).toHaveURL(absenceQuickActions.lateness.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Add other absence', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(absenceQuickActions.otherAbsence.name);
			await expect(page).toHaveURL(absenceQuickActions.otherAbsence.url);
		});
	});

	test('Overtime and TOIL quick actions open their pages', { tag: Tags.Regression }, async ({ page }) => {
		await test.step('Log overtime', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(overtimeAndToilQuickActions.logOvertime.name);
			await expect(page).toHaveURL(overtimeAndToilQuickActions.logOvertime.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Use TOIL balance', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(overtimeAndToilQuickActions.useToil.name);
			await expect(page).toHaveURL(overtimeAndToilQuickActions.useToil.url);
		});
	});

	test('People and recruitment quick actions open their pages', { tag: Tags.Regression }, async ({ page }) => {
		await test.step('Add employees', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(peopleAndRecruitmentQuickActions.addEmployees.name);
			await expect(page).toHaveURL(peopleAndRecruitmentQuickActions.addEmployees.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Manage teams', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(peopleAndRecruitmentQuickActions.manageTeams.name);
			await expect(page).toHaveURL(peopleAndRecruitmentQuickActions.manageTeams.url);
		});

		await dashboardPage.goToDashboard();
		await test.step('Add job', async () => {
			await dashboardPage.openQuickActions();
			await dashboardPage.navigateViaQuickAction(peopleAndRecruitmentQuickActions.addJob.name);
			await expect(page).toHaveURL(peopleAndRecruitmentQuickActions.addJob.url);
		});
	});
});
