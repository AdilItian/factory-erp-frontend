import { formatNumber } from '@/lib/format-values';

function stateOf(stage, order) {
  if (order.status === 'COMPLETED' || stage.completedAt) return 'DONE';
  return stage.startedAt || stage.waiting > 0 ? 'ACTIVE' : 'WAITING';
}

/** A work order's stations as steps for StageTrack. */
export function stageSteps(order) {
  const hasStarted = ['IN_PROGRESS', 'COMPLETED'].includes(order.status);
  return order.stages.map((stage) => {
    const state = hasStarted ? stateOf(stage, order) : 'WAITING';
    const done = `${formatNumber(stage.goodQty)} done`;
    return {
      key: stage.id,
      label: stage.name,
      state,
      hint:
        state === 'WAITING'
          ? 'Not started'
          : stage.waiting
            ? `${done}, ${formatNumber(stage.waiting)} waiting`
            : done
    };
  });
}
