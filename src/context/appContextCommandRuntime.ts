import { MutationResult } from '../domain/workspaceMutations';
import { Activity, WorkspaceState } from '../types';

export type LocalMutationCommit<TResult> = {
  outcome: MutationResult<TResult>;
  nextState: WorkspaceState;
  activity?: Activity;
};

export type ApplyLocalMutation = <TResult>(
  mutation: (current: WorkspaceState) => MutationResult<TResult>,
) => LocalMutationCommit<TResult> | undefined;

export function createSequentialOperationQueue(onPendingChange?: (pendingCount: number) => void) {
  let chain = Promise.resolve<unknown>(undefined);
  let pendingCount = 0;

  return {
    enqueue<T>(operation: () => Promise<T>) {
      pendingCount += 1;
      onPendingChange?.(pendingCount);

      const queued = chain.catch(() => undefined).then(operation);
      chain = queued.catch(() => undefined);

      return queued.finally(() => {
        pendingCount = Math.max(0, pendingCount - 1);
        onPendingChange?.(pendingCount);
      });
    },
    getPendingCount() {
      return pendingCount;
    },
  };
}

type OptimisticMutationOptions<TResult, TPayload> = {
  mutation: (current: WorkspaceState) => MutationResult<TResult>;
  getRemotePayload: (commit: LocalMutationCommit<TResult>) => TPayload | undefined;
  persistRemote: (payload: TPayload, commit: LocalMutationCommit<TResult>) => Promise<unknown>;
};

export function executeOptimisticMutation<TResult, TPayload>(
  applyLocalMutation: ApplyLocalMutation,
  enqueueRemoteOperation: <T>(operation: () => Promise<T>) => Promise<T>,
  options: OptimisticMutationOptions<TResult, TPayload>,
) {
  const commit = applyLocalMutation(options.mutation);
  const payload = commit ? options.getRemotePayload(commit) : undefined;

  if (commit && payload !== undefined) {
    void enqueueRemoteOperation(() => options.persistRemote(payload, commit));
  }

  return commit?.outcome.result;
}
