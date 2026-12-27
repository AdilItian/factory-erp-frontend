'use client';

import { useState } from 'react';
import { EntityCellAction } from '@/components/erp/entity-cell-action';
import { toastResult } from '@/lib/toast-result';
import { useDeleteSetupRowMutation } from '../api/mutations';
import { rowTitle } from '../utils/setup-tables';
import { SetupRowFormSheet } from './setup-row-form-sheet';

export function SetupRowActions({ list, row }) {
  const [isEditing, setIsEditing] = useState(false);
  const { mutate: deleteRow, isPending } = useDeleteSetupRowMutation(
    toastResult({ success: `Deleted ${rowTitle(list, row)}`, error: 'It could not be deleted' })
  );

  return (
    <>
      {isEditing ? (
        <SetupRowFormSheet list={list} row={row} open onOpenChange={setIsEditing} />
      ) : null}
      <EntityCellAction
        onEdit={() => setIsEditing(true)}
        deletePending={isPending}
        onDelete={
          row.isBase
            ? undefined
            : (close) => deleteRow({ list: list.key, id: row.id }, { onSettled: close })
        }
      />
    </>
  );
}
