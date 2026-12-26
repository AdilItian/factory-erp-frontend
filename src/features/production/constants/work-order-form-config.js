import { z } from 'zod';

export const workOrderSchema = z.object({
  itemId: z.string().min(1, 'Select an item'),
  bomId: z.string().min(1, 'Select a recipe'),
  locationId: z.string().min(1, 'Select a location'),
  quantity: z.string().trim().min(1, 'Quantity is required'),
  dueDate: z.string().optional(),
  notes: z.string().optional()
});

export const WORK_ORDER_DEFAULTS = {
  itemId: '',
  bomId: '',
  locationId: '',
  quantity: '',
  dueDate: '',
  notes: ''
};

export function getWorkOrderFormSections({
  itemOptions = [],
  bomOptions = [],
  locationOptions = []
} = {}) {
  return [
    {
      id: 'identity',
      title: 'Work order',
      description: 'What to make, from which recipe, and where.',
      icon: 'production',
      columns: 2,
      fields: [
        {
          name: 'itemId',
          label: 'Finished item',
          type: 'select',
          placeholder: 'Select item',
          options: itemOptions
        },
        {
          name: 'bomId',
          label: 'Recipe',
          type: 'select',
          placeholder: 'Select recipe',
          options: bomOptions
        },
        {
          name: 'locationId',
          label: 'Factory',
          type: 'select',
          placeholder: 'Select location',
          options: locationOptions
        },
        {
          name: 'quantity',
          label: 'Quantity',
          type: 'text',
          placeholder: '500'
        },
        {
          name: 'dueDate',
          label: 'Due date',
          type: 'date',
          placeholder: 'Pick a date'
        }
      ]
    },
    {
      id: 'notes',
      title: 'Notes',
      description: 'Sizes, colours, or anything the floor should know.',
      icon: 'post',
      fields: [
        {
          name: 'notes',
          label: 'Notes',
          type: 'textarea',
          placeholder: 'Outlet restock — white, mixed sizes'
        }
      ]
    }
  ];
}

export function nextWorkOrderStatus({ status, request }) {
  if (status === 'DRAFT') return { label: 'Release', status: 'RELEASED' };
  if (status === 'RELEASED' && request && !request.isOpen)
    return { label: 'Start', status: 'IN_PROGRESS' };
  return null;
}

export const WORK_ORDER_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'RELEASED', label: 'Ready to start' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' }
];
