import { useCallback, useEffect, useRef, useState } from 'react';

import {
  fetchInvoices,
  getInvoiceHistoryErrorMessage,
} from '../services/invoiceHistoryService';
import type { Invoice } from '../types';

const PAGE_SIZE = 10;

export function useInvoiceHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedType, setSelectedType] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const isFetchingMoreRef = useRef(false);

  const loadFirstPage = useCallback(
    async (type: string, mode: 'initial' | 'refresh' = 'initial') => {
      await Promise.resolve();

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      isFetchingMoreRef.current = false;

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
        setInvoices([]);
        setTotal(0);
      }

      setError(null);
      setLoadMoreError(null);
      setIsLoadingMore(false);

      try {
        const response = await fetchInvoices({
          tipoEcf: type || undefined,
          pagina: 1,
          porPagina: PAGE_SIZE,
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        setInvoices(response.facturas);
        setTotal(response.total);
        setPage(response.pagina);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }
        setError(getInvoiceHistoryErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      await Promise.resolve();
      if (!cancelled) {
        await loadFirstPage(selectedType);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [loadFirstPage, selectedType]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const refresh = useCallback(() => {
    void loadFirstPage(selectedType, 'refresh');
  }, [loadFirstPage, selectedType]);

  const retry = useCallback(() => {
    void loadFirstPage(selectedType);
  }, [loadFirstPage, selectedType]);

  const loadMore = useCallback(async () => {
    if (
      isFetchingMoreRef.current ||
      isLoading ||
      isRefreshing ||
      invoices.length >= total
    ) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    isFetchingMoreRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const response = await fetchInvoices({
        tipoEcf: selectedType || undefined,
        pagina: page + 1,
        porPagina: PAGE_SIZE,
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      setInvoices((current) => {
        const existingIds = new Set(current.map((invoice) => invoice.id));
        const nextInvoices = response.facturas.filter(
          (invoice) => !existingIds.has(invoice.id),
        );
        return [...current, ...nextInvoices];
      });
      setTotal(response.total);
      setPage(response.pagina);
    } catch (requestError) {
      if (controller.signal.aborted) {
        return;
      }
      setLoadMoreError(getInvoiceHistoryErrorMessage(requestError));
    } finally {
      setIsLoadingMore(false);
      isFetchingMoreRef.current = false;
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, [
    invoices.length,
    isLoading,
    isRefreshing,
    page,
    selectedType,
    total,
  ]);

  return {
    invoices,
    total,
    selectedType,
    setSelectedType,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    loadMoreError,
    hasMore: invoices.length < total,
    refresh,
    retry,
    loadMore,
  };
}
