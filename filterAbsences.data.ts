export const filterAbsencesData = {
	calendarNavLabel: 'Calendar',

	// Each type's filter shows its name and how many absences it has this month, e.g. "Annual leave (3)". The count
	// depends on what other tests have added to the shared company, so only its presence is checked.
	typeFilters: {
		all: /^All \(\d+\)$/,
		annualLeave: /^Annual leave \(\d+\)$/,
		sickness: /^Sickness \(\d+\)$/,
		lateness: /^Lateness \(\d+\)$/,
		toil: /^TOIL \(\d+\)$/,
		other: /^Other \(\d+\)$/,
	},
};
