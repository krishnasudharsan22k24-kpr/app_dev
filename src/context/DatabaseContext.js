import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { initializeDatabase } from '../database';
import { LOADING_STATUS, handleAppError } from '../utils';

const DatabaseContext = createContext(null);

export function DatabaseProvider({ children }) {
  const [status, setStatus] = useState(LOADING_STATUS.LOADING);
  const [dbInfo, setDbInfo] = useState(null);
  const [error, setError] = useState(null);

  const setup = useCallback(async () => {
    setStatus(LOADING_STATUS.LOADING);
    setError(null);
    try {
      const info = await initializeDatabase();
      setDbInfo(info);
      setStatus(LOADING_STATUS.SUCCESS);
    } catch (err) {
      const result = handleAppError(
        'DatabaseInit',
        err,
        'Unable to initialize the local database.'
      );
      setError(result.error);
      setStatus(LOADING_STATUS.ERROR);
    }
  }, []);

  useEffect(() => {
    setup();
  }, [setup]);

  return (
    <DatabaseContext.Provider value={{ status, dbInfo, error, retry: setup }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabaseContext() {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabaseContext must be used inside a DatabaseProvider.');
  }
  return context;
}
