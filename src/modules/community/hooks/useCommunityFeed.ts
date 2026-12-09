import { useCallback, useEffect, useState } from 'react';

import { loadSection } from '../services';
import type { CommunityItem, CommunitySection } from '../types';
import { toErrorMessage } from '../utils/errors';

export type FeedStatus = 'loading' | 'ready' | 'error';

export interface CommunityFeed {
  items: CommunityItem[];
  status: FeedStatus;
  errorMessage: string | null;
  isRefreshing: boolean;
  retry: () => void;
  refresh: () => void;
  /** Recarga sin spinner: por ejemplo, después de publicar. */
  invalidate: () => void;
  reset: () => void;
}

/**
 * Lista de la sección activa. Cancela la solicitud al cambiar de sección para
 * que una respuesta vieja no pise la lista nueva.
 */
export function useCommunityFeed(section: CommunitySection): CommunityFeed {
  const [items, setItems] = useState<CommunityItem[]>([]);
  const [status, setStatus] = useState<FeedStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadSection(section, { signal: controller.signal }).then(
      (data) => {
        if (!active) return;
        setItems(data);
        setErrorMessage(null);
        setStatus('ready');
        setIsRefreshing(false);
      },
      (error: unknown) => {
        if (!active) return;
        setErrorMessage(toErrorMessage(error));
        setStatus('error');
        setIsRefreshing(false);
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [section, reloadToken]);

  const retry = useCallback(() => {
    setStatus('loading');
    setErrorMessage(null);
    setReloadToken((token) => token + 1);
  }, []);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setReloadToken((token) => token + 1);
  }, []);

  const invalidate = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const reset = useCallback(() => {
    setItems([]);
    setStatus('loading');
    setErrorMessage(null);
  }, []);

  return { items, status, errorMessage, isRefreshing, retry, refresh, invalidate, reset };
}
