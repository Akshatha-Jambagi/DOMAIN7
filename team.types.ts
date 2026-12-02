/** POST company/team (200, no body): a new team, with its members by employee GUID */
export type CreateTeamRequest = { name: string; employees: string[] };
