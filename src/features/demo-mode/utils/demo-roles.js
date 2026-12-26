/** The three views offered in the demo. `id` is also used to filter the menu. */
export const DEMO_ROLES = [
  {
    id: 'owner',
    label: 'Owner',
    description: 'Results, money and every report',
    user: {
      id: 'user-1',
      fullName: 'Hamza Sheikh',
      email: 'owner@factory.example',
      roles: ['Owner']
    }
  },
  {
    id: 'manager',
    label: 'Factory manager',
    description: 'Orders, production and purchasing',
    user: {
      id: 'user-2',
      fullName: 'Ayesha Malik',
      email: 'manager@factory.example',
      roles: ['Factory manager']
    }
  },
  {
    id: 'store',
    label: 'Store keeper',
    description: 'Receiving, issuing and counting stock',
    user: {
      id: 'user-3',
      fullName: 'Usman Tariq',
      email: 'store@factory.example',
      roles: ['Store keeper']
    }
  }
];

export const DEFAULT_DEMO_ROLE = 'owner';

export const demoRole = (id) => DEMO_ROLES.find((role) => role.id === id) ?? DEMO_ROLES[0];
