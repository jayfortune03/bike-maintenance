import { useCallback, useEffect, useRef, useState } from 'react';
import * as z from 'zod';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import type { RemoteMotorcycle } from './contracts';
import { ApiClientError, SessionExpiredError, StaleSessionError } from './errors';
import { accountApi, authSession } from './runtime';
import { useAuthSnapshot } from './AuthProvider';

function loadMessage(error: ApiClientError | z.ZodError): string {
  if (error instanceof z.ZodError) return 'Data garasi bersama dari server tidak dapat dibaca.';
  if (error.kind === 'network') return 'Garasi bersama belum dapat dijangkau. Garasi lokal tetap tersedia.';
  return 'Garasi bersama belum dapat dimuat.';
}

export function useSharedMotorcycles() {
  const session = useAuthSnapshot();
  const isFocused = useIsFocused();
  const userId = session.status === 'signed-in' ? session.user.id : undefined;
  const request = useRef(0);
  const [motorcycles, setMotorcycles] = useState<readonly RemoteMotorcycle[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    const currentRequest = ++request.current;
    setMessage('');
    if (!userId) {
      setMotorcycles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const next = await accountApi.listMotorcycles();
      if (currentRequest !== request.current || authSession.accountId !== userId) return;
      setMotorcycles(next);
    } catch (error) {
      if (currentRequest !== request.current || authSession.accountId !== userId || error instanceof StaleSessionError || error instanceof SessionExpiredError) return;
      if (error instanceof ApiClientError || error instanceof z.ZodError) setMessage(loadMessage(error));
      else throw error;
    } finally {
      if (currentRequest === request.current && authSession.accountId === userId) setLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    void refresh();
    return () => { ++request.current; };
  }, [refresh]));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && isFocused) void refresh();
    });
    return () => subscription.remove();
  }, [isFocused, refresh]);

  return { signedIn: userId !== undefined, motorcycles, loading, message, refresh };
}
