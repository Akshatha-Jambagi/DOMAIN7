import { toDashboardDate } from 'utils/dates';

// URLs the browser lands on are patterns: each must appear somewhere in the page's URL, which also has the host and,
// for some pages, an id. Link hrefs (app switcher, document links) are exact strings.
export const dashboardData = {
	// A function, so the date is today's when the test runs rather than when this file loaded
	expectedCurrentDateText: () => toDashboardDate(new Date()),
	addTimeOffUrl: /\/absence\?source=dashboard/,
	logoutUrl: /\/logout/,
	mainNavLinks: {
		employees: { name: 'Employees', url: /\/employee-hub/ },
		calendar: { name: 'Calendar', url: /\/calendar/ },
		// UK's label; AU's is "Rosters & shifts"
		rotas: { name: 'Rotas & shifts', url: /\/rota-planner/ },
		timeTracking: { name: 'Time Tracking', url: /\/blip/ },
		eLearning: { name: 'E-Learning', url: /\/e-learning/ },
		reports: { name: 'Reports', url: /\/reports/ },
		payroll: { name: 'Payroll', url: /\/payroll/ },
		expenses: { name: 'Expenses', url: /\/pop/ },
		recruitment: { name: 'Recruitment', url: /\/people\/recruitment\/dashboard/ },
		hrAdvice: { name: 'HR Advice', url: /\/advice\/summary/ },
	},
	peopleOverviewTabs: {
		whosAbsent: { name: "Who's absent?", filterChipName: 'Annual leave' },
		workingStatus: { name: 'Working status', filterChipName: 'Working from home' },
	},
	mySummaryTabs: {
		leave: { name: 'Leave', headingName: 'Annual leave' },
		overtime: { name: 'Overtime', headingName: 'Claims' },
		eLearning: { name: 'E-learning', headingName: 'Assigned to me' },
	},
	rotasTabs: { me: 'Me', team: 'Team' },
	workingStatusPreset: 'Working from home',
	customWorkingStatusText: 'On annual leave',
	// One group per test: one test per link meant a login per link, the most failure-prone step
	absenceQuickActions: {
		annualLeave: { name: 'Add annual leave', url: /\/absence\/annual-leave\?source=dashboard/ },
		sickness: { name: 'Add sickness', url: /\/absence\/sickness\?source=dashboard/ },
		lateness: { name: 'Add lateness', url: /\/absence\/lateness\?source=dashboard/ },
		otherAbsence: { name: 'Add other absence', url: /\/absence\/other\?source=dashboard/ },
	},
	overtimeAndToilQuickActions: {
		// The URL has an employee-id segment that varies per test company, so only the static suffix is checked
		logOvertime: { name: 'Log overtime', url: /\/log-overtime\/\?source=dashboard/ },
		useToil: { name: 'Use TOIL balance', url: /\/absence\/time-off-in-lieu\?source=dashboard/ },
	},
	peopleAndRecruitmentQuickActions: {
		addEmployees: { name: 'Add employees', url: /\/add-multiple-employees/ },
		manageTeams: { name: 'Manage teams', url: /\/employee-hub\/manage-teams/ },
		addJob: { name: 'Add job', url: /\/people\/recruitment\/create-job/ },
	},
	appSwitcherTiles: {
		brightHr: { name: 'BrightHR Core HR services', url: '/' },
		brightSafe: { name: 'BrightSafe Health & safety support', url: 'https://app-uat.brightsafe.com/' },
		brainbox: {
			name: 'Croner BRAINBOX+ Get instant access to expert HR and health & safety and payroll answers and advice without spending a penny.',
			url: 'https://sandbox-brainbox.brighthr.com/uk/?logged-in=true',
		},
		brightExchange: {
			name: 'BrightExchange Free online marketplace',
			url: 'https://sandbox-exchange.brighthr.com/groups',
		},
		pop: { name: 'Pop Expense and mileage tracker', url: '/pop' },
		blip: { name: 'Blip Clocking in system', url: '/blip' },
	},
	whatsNewHeading: 'Latest product updates',
	documentToDoUrl: '/document/toDoList',
	documentFolderLinks: {
		myDocuments: { name: 'My documents', url: '/documents/my-documents' },
		companyDocuments: { name: 'Company documents', url: '/documents/company' },
	},
	// Links only present once the Documents/Performance nav flyouts are opened, proving they're drawers, not links
	documentsFlyoutLinkText: 'Document to-do list',
	performanceFlyoutLinkText: 'Goals',
};
