import { DEMO_ROLES } from './demo-roles';

/** The team in the sample data. Ids and names match the users in mocks/seed/organisation.js. */
export const DEMO_PEOPLE = [
  { id: 'user-1', name: 'Hamza Sheikh', roleId: 'owner', job: 'Owner' },
  { id: 'user-2', name: 'Ayesha Malik', roleId: 'manager', job: 'Production manager' },
  { id: 'user-4', name: 'Bilal Ahmed', roleId: 'manager', job: 'Finishing manager' },
  { id: 'user-3', name: 'Usman Tariq', roleId: 'store', job: 'Raw material store' },
  { id: 'user-5', name: 'Nadia Aslam', roleId: 'store', job: 'Finished goods store' },
  { id: 'user-6', name: 'Kamran Yousaf', roleId: 'store', job: 'Outlet stores' },
  { id: 'user-7', name: 'Sana Javed', roleId: 'sales', job: 'Wholesale sales' },
  { id: 'user-8', name: 'Fahad Iqbal', roleId: 'sales', job: 'Outlet sales' },
  { id: 'user-9', name: 'Imran Qureshi', roleId: 'buyer', job: 'Purchase officer' },
  { id: 'user-10', name: 'Rabia Khan', roleId: 'accounts', job: 'Customer accounts' },
  { id: 'user-11', name: 'Zain Abbas', roleId: 'accounts', job: 'Supplier accounts' }
];

export const DEFAULT_PERSON = DEMO_PEOPLE[0].id;

export const personById = (id) => DEMO_PEOPLE.find((person) => person.id === id) ?? DEMO_PEOPLE[0];

/** The team as `{ role, people }`, in the order work passes between them. */
export const PEOPLE_BY_ROLE = DEMO_ROLES.map((role) => ({
  role,
  people: DEMO_PEOPLE.filter((person) => person.roleId === role.id)
}));
