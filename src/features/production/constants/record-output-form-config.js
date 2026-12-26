import { z } from 'zod';
import { formatNumber } from '@/lib/format-values';

export const REJECT_REASONS = [
  'Stitching fault',
  'Fabric defect',
  'Stain or mark',
  'Wrong size',
  'Print or colour fault',
  'Other'
].map((reason) => ({ value: reason, label: reason }));

const pieces = z.string().refine((value) => value === '' || Number(value) >= 0, 'Enter a number');

export function buildOutputSchema(stages) {
  return z
    .object({
      stageId: z.string().min(1, 'Choose a station'),
      goodQty: pieces,
      rejectedQty: pieces,
      rejectReason: z.string().optional(),
      operator: z.string().optional()
    })
    .superRefine((values, context) => {
      const total = Number(values.goodQty || 0) + Number(values.rejectedQty || 0);
      const waiting = stages.find((stage) => stage.id === values.stageId)?.waiting ?? 0;
      if (total <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['goodQty'],
          message: 'Enter how many were finished'
        });
      } else if (total > waiting) {
        context.addIssue({
          code: 'custom',
          path: ['goodQty'],
          message: `Only ${formatNumber(waiting)} pieces are waiting here`
        });
      }
    });
}

export function getOutputDefaults(stages, stageId) {
  const stage = stages.find((row) => row.id === stageId) ?? stages[0];
  return {
    stageId: stage?.id ?? '',
    goodQty: stage ? String(stage.waiting) : '',
    rejectedQty: '',
    rejectReason: '',
    operator: ''
  };
}

export function getOutputSections(stages) {
  return [
    {
      id: 'output',
      title: 'What was finished',
      icon: 'production',
      columns: 2,
      fields: [
        {
          name: 'stageId',
          label: 'Station',
          type: 'select',
          placeholder: 'Choose a station',
          wrapperClassName: 'sm:col-span-2',
          options: stages.map((stage) => ({
            value: stage.id,
            label: `${stage.name} (${formatNumber(stage.waiting)} waiting)`
          }))
        },
        { name: 'goodQty', label: 'Good pieces', type: 'text', placeholder: '120' },
        { name: 'rejectedQty', label: 'Rejected pieces', type: 'text', placeholder: '0' },
        {
          name: 'rejectReason',
          label: 'Why rejected',
          type: 'select',
          placeholder: 'Choose a reason',
          options: REJECT_REASONS
        },
        { name: 'operator', label: 'Operator or line', type: 'text', placeholder: 'Line 2' }
      ]
    }
  ];
}
