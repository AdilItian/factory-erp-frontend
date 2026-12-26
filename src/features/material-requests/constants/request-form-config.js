import { z } from 'zod';

export const REQUEST_STATUS_OPTIONS = [
  { value: 'REQUESTED', label: 'Waiting for store' },
  { value: 'PARTLY_ISSUED', label: 'Partly issued' },
  { value: 'ISSUED', label: 'Issued' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'DECLINED', label: 'Declined' },
  { value: 'CANCELLED', label: 'Cancelled' }
];

export const requestSchema = z.object({
  storeId: z.string().min(1, 'Choose a store'),
  purpose: z.string().trim().min(1, 'Say what it is for'),
  neededBy: z.string().optional()
});

export const getRequestSections = (storeOptions) => [
  {
    id: 'request',
    title: 'Who and why',
    icon: 'warehouse',
    columns: 2,
    fields: [
      {
        name: 'storeId',
        label: 'Ask which store',
        type: 'select',
        placeholder: 'Choose a store',
        options: storeOptions
      },
      { name: 'neededBy', label: 'Needed by', type: 'date', placeholder: 'Today' },
      {
        name: 'purpose',
        label: 'What is it for?',
        type: 'text',
        placeholder: 'Samples for a new customer',
        wrapperClassName: 'sm:col-span-2'
      }
    ]
  }
];

export const LINE_DEFAULTS = { itemId: '', quantity: '' };

export const lineSchema = z.object({
  itemId: z.string().min(1, 'Choose a material'),
  quantity: z.string().refine((value) => Number(value) > 0, 'Enter a quantity')
});

export const getLineFields = (materialOptions) => [
  {
    name: 'itemId',
    label: 'Material',
    type: 'select',
    placeholder: 'Choose a material',
    options: materialOptions
  },
  { name: 'quantity', label: 'Quantity', type: 'text', placeholder: '10' }
];

export const declineSchema = z.object({
  reason: z.string().trim().min(1, 'Say why, so they know what to do')
});

export const DECLINE_SECTIONS = [
  {
    id: 'reason',
    title: 'Reason',
    icon: 'post',
    fields: [
      {
        name: 'reason',
        label: 'Why can the store not issue this?',
        type: 'textarea',
        placeholder: 'This fabric is kept for another order until Monday.'
      }
    ]
  }
];
