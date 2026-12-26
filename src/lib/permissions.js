/**
 * Who may do what, beyond opening a page. This only hides buttons: a real backend
 * must check the same rules itself.
 */
const ACTIONS = {
  'sales.manage': ['owner', 'manager', 'sales'],
  'sales.deliver': ['owner', 'manager', 'sales', 'store'],
  'production.run': ['owner', 'manager'],
  'materials.request': ['owner', 'manager'],
  'materials.issue': ['owner', 'store'],
  'materials.buy': ['owner', 'buyer'],
  'purchasing.order': ['owner', 'manager', 'buyer'],
  'purchasing.receive': ['owner', 'manager', 'store'],
  'money.record': ['owner', 'accounts']
};

export const can = (roleId, action) => ACTIONS[action].includes(roleId);
