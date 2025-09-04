import { useState, useEffect } from 'react';
import { NetworkUtils } from '../utils/networkUtils';

/**
 * Hook pentru monitorizarea stării conectivității la internet
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    // Verifică starea inițială
    const checkInitialStatus = async () => {
      try {
        const connected = await NetworkUtils.hasInternetConnection();
        if (isMounted) {
          setIsOnline(connected);
          setIsLoading(false);
        }
      } catch (error) {
        console.warn('Error checking initial network status:', error);
        if (isMounted) {
          setIsOnline(false);
          setIsLoading(false);
        }
      }
    };

    checkInitialStatus();

    // Monitorizează schimbările
    const unsubscribe = NetworkUtils.subscribeToNetworkChanges((connected) => {
      if (isMounted) {
        setIsOnline(connected);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  return {
    isOnline,
    isLoading,
    refresh: async () => {
      setIsLoading(true);
      try {
        const connected = await NetworkUtils.hasInternetConnection();
        setIsOnline(connected);
      } catch (error) {
        console.warn('Error refreshing network status:', error);
        setIsOnline(false);
      } finally {
        setIsLoading(false);
      }
    }
  };
};