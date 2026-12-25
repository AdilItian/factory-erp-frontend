'use client';

import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertModal } from '@/components/modal/alert-modal';
import { resetDemoData } from '../utils/reset-demo-data';

export function ResetDemoDialog({ open, onClose }) {
  const queryClient = useQueryClient();

  async function reset() {
    await resetDemoData();
    await queryClient.resetQueries();
    toast.success('Sample data restored');
    onClose();
  }

  return (
    <AlertModal
      isOpen={open}
      onClose={onClose}
      onConfirm={reset}
      loading={false}
      title='Reset sample data?'
      description='Every change made in this browser will be lost.'
      confirmLabel='Reset data'
    />
  );
}
