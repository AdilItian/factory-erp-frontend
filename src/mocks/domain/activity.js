/** One line of history. `entity` and `entityId` let screens show and link it. */
export function logActivity(db, { action, entity, entityId, code, message }) {
  return db.insert('activity', {
    action,
    entity,
    entityId,
    code,
    message,
    actor: db.actor(),
    at: db.timestamp()
  });
}
