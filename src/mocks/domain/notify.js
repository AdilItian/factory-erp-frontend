import { currentUser, peopleFor } from './people.js';

/**
 * Tells people about something that needs them. `to` is a list of user ids or a team,
 * see `peopleFor`. `kind` decides when a message counts as handled, see notifications.js.
 * Nobody is told about what they did themselves.
 */
export function notify(db, { to, kind, entity, entityId, title, message }) {
  if (!db.isNotifying()) return;
  const sender = currentUser(db);
  const people = Array.isArray(to) ? to : peopleFor(db, to);
  for (const userId of new Set(people)) {
    if (!userId || userId === sender?.id) continue;
    db.insert('notifications', {
      userId,
      kind,
      entity,
      entityId,
      title,
      message,
      from: db.actor(),
      at: db.timestamp(),
      readAt: null
    });
  }
}
