import { useEffect } from 'react';
import { prepareTransfer } from '../lesson/transfer';
import { simulateComparison } from '../simulation/model';
import type { LessonDispatch } from './types';

export function usePreparation(attemptId: number | null, autoplay: boolean, dispatch: LessonDispatch) {
  useEffect(() => {
    if (attemptId === null) return;
    // Yield so the preparing state can paint. This does not interrupt CPU work.
    const task = setTimeout(() => {
      const result = simulateComparison();
      if (result.kind === 'failure') {
        dispatch({ kind: 'ComparisonFailed', attemptId, failure: result.error });
        return;
      }
      const transfer = prepareTransfer();
      dispatch(transfer.kind === 'success'
        ? {
            kind: 'ComparisonReady',
            attemptId,
            autoplay: autoplay && !document.hidden,
            comparison: result.value,
            transfer: transfer.value,
          }
        : { kind: 'ComparisonFailed', attemptId, failure: { kind: 'transfer-failure', cause: transfer.error } });
    }, 120);
    return () => clearTimeout(task);
  }, [attemptId, autoplay, dispatch]);
}
