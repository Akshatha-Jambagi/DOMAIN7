import { addDays } from 'date-fns';
import { toInputDate } from 'utils/dates';

export const goalsData = {
	// Created through the API for the edit, note and delete tests
	targetValue: 20,
	progressBeforeEdit: '0 / 20',

	// The create test
	goalNamePrefix: 'Goal',
	dueDate: toInputDate(addDays(new Date(), 30)),
	startValue: '0',
	createdTargetValue: '10',
	createdProgress: '0 / 10',
	toDoStatus: 'To do',

	// The app's toasts once a save or delete has finished
	goalCreatedToast: 'Goal created successfully',
	goalEditedToast: 'Goal edited successfully',
	goalDeletedToast: 'Goal successfully deleted',

	// The edit test
	newTargetValue: '50',
	progressAfterEdit: '0 / 50',

	// The note test
	note: 'Automated test note on this goal',

	// The validation test
	nameRequired: 'Goal name is required',
	employeeRequired: 'Goal must be assigned to an employee',
	dueDateRequired: 'Due date is required',
	measurementTypeRequired: 'Measurement type is required',
	nameOver100Characters: 'x'.repeat(101),
	nameTooLong: 'Keep goal names within 100 characters',
	// Today is the form's start date, so yesterday is before it
	dueDateBeforeStart: toInputDate(addDays(new Date(), -1)),
	dueDateBeforeStartError: 'The due date must be after the start date',
};
