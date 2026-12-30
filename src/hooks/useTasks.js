import { useCallback } from 'react';
import { taskApi } from '../lib/taskApi.js';
import useQuery from './useQuery.js';

export function useTasks() {
  const load = useCallback(signal => taskApi.list(signal), []);
  return useQuery(load);
}

export function useTaskDetail(id) {
  const load = useCallback(signal => taskApi.get(id, signal), [id]);
  return useQuery(load);
}
