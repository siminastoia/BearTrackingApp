import NetInfo from '@react-native-community/netinfo';

/**
 * Utility pentru gestionarea conectivității la internet
 */
export class NetworkUtils {
  /**
   * Verifică dacă dispozitivul este conectat la internet
   */
  static async hasInternetConnection(): Promise<boolean> {
    try {
      const netInfoState = await NetInfo.fetch();
      const isConnected = netInfoState.isConnected === true && netInfoState.isInternetReachable === true;
      
      console.log('Network check:', {
        isConnected: netInfoState.isConnected,
        isInternetReachable: netInfoState.isInternetReachable,
        type: netInfoState.type,
        result: isConnected
      });
      
      return isConnected;
    } catch (error) {
      console.warn('Error checking internet connection:', error);
      return false;
    }
  }

  /**
   * Monitorizează schimbările în conectivitatea la internet
   */
  static subscribeToNetworkChanges(callback: (isConnected: boolean) => void) {
    return NetInfo.addEventListener(state => {
      const isConnected = state.isConnected === true && state.isInternetReachable === true;
      callback(isConnected);
    });
  }
}