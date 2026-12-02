import { test, expect } from 'fixtures';
import { Tags } from 'tests/tags';
import { ClockInLocationsPage } from 'pages/clockInLocations.page';
import { ClockInLocationHelper } from 'helpers/clockInLocationHelper';
import { TimeTrackingHelper } from 'helpers/timeTrackingHelper';
import { uniqueName } from 'utils/names';
import { clockInLocationsData } from './data/clockInLocations.data';

// Each test starts from its own location, created through the API, and checks its change after reloading the list.
// Adding a location through the UI isn't covered: its address search depends on Google Places, which failed too often
// in sandbox and preview runs to be worth keeping (dropped 18 Nov).
test.describe('Clock-in locations: changing a location', { tag: Tags.Regression }, () => {
	let locationsPage: ClockInLocationsPage;
	let locationHelper: ClockInLocationHelper;

	test.beforeEach(({ page, company }) => {
		locationsPage = new ClockInLocationsPage(page);
		locationHelper = new ClockInLocationHelper(company);
	});

	test('An admin can rename a clock-in location', async ({ loginAsAdmin }) => {
		const { existingLocationPrefix, renamedLocationPrefix } = clockInLocationsData;
		const locationName = uniqueName(existingLocationPrefix);
		const newName = uniqueName(renamedLocationPrefix);
		await locationHelper.createLocation(locationName);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await locationsPage.openLocations();
		await locationsPage.renameLocation(locationName, newName);
		await expect(locationsPage.locationUpdatedToast).toBeVisible();

		await locationsPage.openLocations();
		await expect(locationsPage.getLocationCard(newName)).toBeVisible();
		await expect(locationsPage.getLocationCard(locationName)).toBeHidden();
	});

	test('An admin can make a clock-in location private to one employee', async ({
		loginAsAdmin,
		company,
		hoursEmployee,
	}) => {
		const locationName = uniqueName(clockInLocationsData.existingLocationPrefix);
		await locationHelper.createLocation(locationName);
		// The employee picker lists Time Tracking's own employees, which a new employee takes a while to reach
		await new TimeTrackingHelper(company).waitForEmployeeSync(hoursEmployee.guid);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await locationsPage.openLocations();
		await locationsPage.makePrivateFor(locationName, hoursEmployee.name);
		await expect(locationsPage.locationUpdatedToast).toBeVisible();

		await locationsPage.openLocations();
		await locationsPage.openLocation(locationName);
		await expect(locationsPage.overviewStatus).toContainText(clockInLocationsData.privateStatus);
		// The overview shows selected employees as initials only, so who has access is checked in the employee picker
		await locationsPage.findInEmployeePickerFromOverview(hoursEmployee.name);
		// Two checks, so a failure shows whether the search didn't find the employee or they weren't saved as selected
		await expect(locationsPage.getEmployeeInPicker(hoursEmployee.name)).toBeVisible();
		await expect(locationsPage.getSelectedMarkInPicker(hoursEmployee.name)).toBeVisible();
	});

	test('An admin can delete a clock-in location', async ({ loginAsAdmin }) => {
		const locationName = uniqueName(clockInLocationsData.existingLocationPrefix);
		await locationHelper.createLocation(locationName);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await locationsPage.openLocations();
		await locationsPage.deleteLocation(locationName);
		await expect(locationsPage.locationDeletedToast).toBeVisible();

		await locationsPage.openLocations();
		await expect(locationsPage.addNewLocationButton).toBeVisible();
		await expect(locationsPage.getLocationCard(locationName)).toBeHidden();
	});

	// Nothing is saved: the form refuses to save and shows both messages
	test('A location needs a name, and a private location needs at least one employee', async ({ loginAsAdmin }) => {
		const locationName = uniqueName(clockInLocationsData.existingLocationPrefix);
		await locationHelper.createLocation(locationName);

		await loginAsAdmin.navigateViaMainNav('Time Tracking');
		await locationsPage.openLocations();
		await locationsPage.saveWithoutNameOrEmployees(locationName);

		// The messages are rendered only when the form has the error; zero-height paragraphs count as hidden to toBeVisible
		await expect(locationsPage.nameRequiredMessage).toBeAttached();
		await expect(locationsPage.selectAnEmployeeMessage).toBeAttached();
	});
});
