import { describe, expect, it, vi } from 'vitest';
import { createEmptyWorkspaceState } from '../data/workspaceRepository';
import { executeOptimisticMutation, createSequentialOperationQueue, type ApplyLocalMutation } from './appContextCommandRuntime';

describe('appContextCommandRuntime', () => {
  it('serializa operacoes remotas na ordem de enfileiramento', async () => {
    const queue = createSequentialOperationQueue();
    const executionOrder: string[] = [];

    const first = queue.enqueue(async () => {
      executionOrder.push('first:start');
      await new Promise((resolve) => setTimeout(resolve, 20));
      executionOrder.push('first:end');
      return 'first';
    });

    const second = queue.enqueue(async () => {
      executionOrder.push('second:start');
      executionOrder.push('second:end');
      return 'second';
    });

    await Promise.all([first, second]);

    expect(executionOrder).toEqual(['first:start', 'first:end', 'second:start', 'second:end']);
    expect(queue.getPendingCount()).toBe(0);
  });

  it('executa a mutacao local, devolve o resultado e agenda persistencia remota', async () => {
    const nextState = createEmptyWorkspaceState();
    let enqueueCalls = 0;
    const enqueueRemoteOperation = async <T,>(operation: () => Promise<T>) => {
      enqueueCalls += 1;
      return operation();
    };
    const persistRemote = vi.fn().mockResolvedValue(undefined);
    let applyCalls = 0;
    const applyLocalMutation = ((() => {
      applyCalls += 1;
      return {
        outcome: {
          nextState,
          result: 'client-1',
        },
        nextState,
      };
    }) as unknown) as ApplyLocalMutation;

    const result = executeOptimisticMutation(applyLocalMutation, enqueueRemoteOperation, {
      mutation: (current) => ({
        nextState: current,
        result: 'client-1',
      }),
      getRemotePayload: () => ({ entityId: 'client-1' }),
      persistRemote,
    });

    await Promise.resolve();

    expect(result).toBe('client-1');
    expect(applyCalls).toBe(1);
    expect(enqueueCalls).toBe(1);
    expect(persistRemote).toHaveBeenCalledWith({ entityId: 'client-1' }, expect.anything());
  });

  it('nao agenda persistencia quando a mutacao local falha ou nao produz payload remoto', async () => {
    let enqueueCalls = 0;
    const enqueueRemoteOperation = async <T,>(operation: () => Promise<T>) => {
      enqueueCalls += 1;
      return operation();
    };
    const persistRemote = vi.fn().mockResolvedValue(undefined);
    const missingCommitApply: ApplyLocalMutation = () => undefined;

    const missingCommitResult = executeOptimisticMutation(missingCommitApply, enqueueRemoteOperation, {
      mutation: (current) => ({
        nextState: current,
      }),
      getRemotePayload: () => ({ entityId: 'unused' }),
      persistRemote,
    });

    const emptyPayloadApply: ApplyLocalMutation = () => ({
      outcome: {
        nextState: createEmptyWorkspaceState(),
      },
      nextState: createEmptyWorkspaceState(),
    });

    const emptyPayloadResult = executeOptimisticMutation(emptyPayloadApply, enqueueRemoteOperation, {
      mutation: (current) => ({
        nextState: current,
      }),
      getRemotePayload: () => undefined,
      persistRemote,
    });

    await Promise.resolve();

    expect(missingCommitResult).toBeUndefined();
    expect(emptyPayloadResult).toBeUndefined();
    expect(enqueueCalls).toBe(0);
    expect(persistRemote).not.toHaveBeenCalled();
  });
});
