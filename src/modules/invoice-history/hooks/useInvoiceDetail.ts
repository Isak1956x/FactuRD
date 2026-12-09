import { useCallback, useEffect, useRef, useState } from 'react';

import {
  createInvoiceShareLink,
  fetchInvoiceById,
  fetchInvoiceStatus,
  getInvoiceHistoryErrorMessage,
} from '../services/invoiceHistoryService';
import type {
  Invoice,
  InvoiceShareResponse,
  InvoiceStatusResponse,
} from '../types';

const STATUS_POLL_INTERVAL_MS = 3000;

export function useInvoiceDetail(invoiceId: string | null, visible: boolean) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [status, setStatus] = useState<InvoiceStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareInfo, setShareInfo] = useState<InvoiceShareResponse | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);

  const detailAbortRef = useRef<AbortController | null>(null);
  const statusInFlightRef = useRef(false);
  const shareInFlightRef = useRef(false);
  const activeDetailIdRef = useRef<string | null>(null);

  const loadDetail = useCallback(async (id: string) => {
    await Promise.resolve();

    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;
    activeDetailIdRef.current = id;

    setIsLoading(true);
    setError(null);
    setStatusError(null);
    setInvoice(null);
    setStatus(null);
    setShareInfo(null);
    setShareError(null);

    try {
      const detailResponse = await fetchInvoiceById(id, controller.signal);
      if (controller.signal.aborted) {
        return;
      }

      setInvoice(detailResponse.factura);

      try {
        const statusResponse = await fetchInvoiceStatus(id, controller.signal);
        if (!controller.signal.aborted) {
          setStatus(statusResponse);
        }
      } catch (statusRequestError) {
        if (!controller.signal.aborted) {
          setStatusError(getInvoiceHistoryErrorMessage(statusRequestError));
        }
      }
    } catch (requestError) {
      if (!controller.signal.aborted) {
        setError(getInvoiceHistoryErrorMessage(requestError));
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
      if (detailAbortRef.current === controller) {
        detailAbortRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    if (!visible || !invoiceId) {
      return;
    }

    let cancelled = false;
    const run = async () => {
      await Promise.resolve();
      if (!cancelled) {
        await loadDetail(invoiceId);
      }
    };

    void run();

    return () => {
      cancelled = true;
      detailAbortRef.current?.abort();
    };
  }, [invoiceId, visible, loadDetail]);

  useEffect(
    () => () => {
      detailAbortRef.current?.abort();
    },
    [],
  );

  const reset = useCallback(() => {
    detailAbortRef.current?.abort();
    detailAbortRef.current = null;
    activeDetailIdRef.current = null;
    setInvoice(null);
    setStatus(null);
    setError(null);
    setStatusError(null);
    setShareInfo(null);
    setShareError(null);
    setIsLoading(false);
    setIsRefreshingStatus(false);
    setIsSharing(false);
  }, []);

  const retry = useCallback(() => {
    if (invoiceId) {
      void loadDetail(invoiceId);
    }
  }, [invoiceId, loadDetail]);

  const refreshStatus = useCallback(async () => {
    if (!invoiceId || statusInFlightRef.current) {
      return;
    }

    statusInFlightRef.current = true;
    setIsRefreshingStatus(true);
    setStatusError(null);

    try {
      const nextStatus = await fetchInvoiceStatus(invoiceId);
      if (activeDetailIdRef.current !== invoiceId) {
        return;
      }

      setStatus(nextStatus);
      setInvoice((current) =>
        current
          ? {
              ...current,
              estado_dgii: nextStatus.estado_dgii,
              track_id: nextStatus.track_id ?? current.track_id,
              mensaje_dgii:
                nextStatus.mensaje_dgii ?? current.mensaje_dgii,
            }
          : current,
      );
    } catch (requestError) {
      if (activeDetailIdRef.current === invoiceId) {
        setStatusError(getInvoiceHistoryErrorMessage(requestError));
      }
    } finally {
      statusInFlightRef.current = false;
      setIsRefreshingStatus(false);
    }
  }, [invoiceId]);

  const isFinalStatus =
    status?.es_final ?? (invoice ? invoice.estado_dgii !== 'enviado' : true);

  useEffect(() => {
    if (!visible || !invoiceId || isLoading || isFinalStatus) {
      return;
    }

    const timer = setInterval(() => {
      void refreshStatus();
    }, STATUS_POLL_INTERVAL_MS);

    return () => {
      clearInterval(timer);
    };
  }, [visible, invoiceId, isLoading, isFinalStatus, refreshStatus]);

  const requestShare = useCallback(async (): Promise<InvoiceShareResponse | null> => {
    if (!invoiceId || shareInFlightRef.current) {
      return null;
    }

    shareInFlightRef.current = true;
    setIsSharing(true);
    setShareError(null);

    try {
      const shareResponse = await createInvoiceShareLink(invoiceId);
      if (activeDetailIdRef.current !== invoiceId) {
        return null;
      }

      setShareInfo(shareResponse);
      return shareResponse;
    } catch (requestError) {
      if (activeDetailIdRef.current === invoiceId) {
        setShareError(getInvoiceHistoryErrorMessage(requestError));
      }
      return null;
    } finally {
      shareInFlightRef.current = false;
      setIsSharing(false);
    }
  }, [invoiceId]);

  return {
    invoice,
    status,
    isLoading,
    error,
    statusError,
    isRefreshingStatus,
    isSharing,
    shareInfo,
    shareError,
    isFinalStatus,
    retry,
    refreshStatus,
    requestShare,
    reset,
  };
}
