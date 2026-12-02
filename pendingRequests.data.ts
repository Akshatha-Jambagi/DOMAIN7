// The employee logs 2 hours of their own overtime today, from 18:00, with notes the test makes unique. An employee's
// own overtime has no reward until it's approved.
export const pendingRequestsData = {
	hours: 2,
	toilNotes: 'Automated test: overtime to approve as TOIL',
	paidNotes: 'Automated test: overtime to approve as payable',
	// The reward radios on the card's "Overtime reward" form
	toilReward: 'TOIL',
	payableReward: 'Payable',

	// The overtime entry on the employee's profile once approved: its status, then what the reward did
	approvedStatus: 'Approved',
	addedToToil: 'Added to TOIL balance',
	// Approved as payable, but not yet marked as paid
	notYetPaid: 'Unpaid',
	// The employee is new, so their TOIL balance is only this overtime
	twoHoursToil: '2h 0m',
	noToil: '0h 0m',
} as const;
