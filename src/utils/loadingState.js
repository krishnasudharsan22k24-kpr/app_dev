/**
 * Standardized async/loading state factory helpers.
 */
export const LOADING_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

export function createInitialAsyncState(initialData = null) {
  return {
    status: LOADING_STATUS.IDLE,
    data: initialData,
    error: null,
  };
}

export function isLoadingState(state) {
  return state?.status === LOADING_STATUS.LOADING;
}

export function hasErrorState(state) {
  return state?.status === LOADING_STATUS.ERROR;
}
