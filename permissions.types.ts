/**
 * POST api/Permissions/PostUsersSubordinatesAndRole, as the app's Settings > Permissions screen sends it. userRole is a
 * role id (1 DepartmentManager, 2 HrAdministrator, 3 Employee). The backend adds every name in roles as another role
 * on top of userRole, so the app sends roles empty except for payroll.
 */
export type UserSubordinatesAndRoleRequest = {
	userId: number;
	userRole: number;
	subordinates: number[];
	roles: string[];
};
