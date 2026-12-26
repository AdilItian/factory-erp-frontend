export const nameOf = (user) => [user?.firstName, user?.lastName].filter(Boolean).join(' ');

/** The user behind the current request, or null for the system itself. */
export const currentUser = (db) =>
  db.where('users', (row) => nameOf(row) === db.actor())[0] ?? null;

/**
 * Everyone who should hear about something. `desk` narrows a role to the people doing that part
 * of the job, `storeId` to the keepers of that store. If nobody matches, the whole role is told.
 */
export function peopleFor(db, { role, desk, storeId }) {
  const team = db.where('users', (row) => row.roleId === role && row.isActive !== false);
  const close = team.filter(
    (row) => (!desk || row.desk === desk) && (!storeId || row.storeIds?.includes(storeId))
  );
  return (close.length ? close : team).map((row) => row.id);
}
