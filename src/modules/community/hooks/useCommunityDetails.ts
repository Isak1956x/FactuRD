import { useCallback, useState } from 'react';

import { loadItemDetails } from '../services';
import type { CommunityDetail, CommunityItemRef } from '../types';
import { toErrorMessage } from '../utils/errors';

export interface CommunityDetails {
  expandedId: string | null;
  detailsFor: (itemId: string) => CommunityDetail[] | undefined;
  errorFor: (itemId: string) => string | undefined;
  toggle: (item: CommunityItemRef) => void;
  /** Vuelve a pedir el detalle (por ejemplo, tras responder en el foro). */
  reload: (item: CommunityItemRef) => void;
  reset: () => void;
}

/**
 * Detalle bajo demanda: se pide al abrir y se guarda por identificador para no
 * repetir la solicitud al cerrar y volver a abrir.
 */
export function useCommunityDetails(): CommunityDetails {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailsById, setDetailsById] = useState<Record<string, CommunityDetail[]>>({});
  const [errorsById, setErrorsById] = useState<Record<string, string>>({});

  const fetchDetails = useCallback((item: CommunityItemRef) => {
    loadItemDetails(item).then(
      (details) => {
        setDetailsById((current) => ({ ...current, [item.id]: details }));
      },
      (error: unknown) => {
        setErrorsById((current) => ({ ...current, [item.id]: toErrorMessage(error) }));
      },
    );
  }, []);

  const toggle = useCallback(
    (item: CommunityItemRef) => {
      const isClosing = expandedId === item.id;
      setExpandedId(isClosing ? null : item.id);

      if (isClosing || detailsById[item.id] || errorsById[item.id]) {
        return;
      }

      fetchDetails(item);
    },
    [detailsById, errorsById, expandedId, fetchDetails],
  );

  const reload = useCallback(
    (item: CommunityItemRef) => {
      setErrorsById((current) => {
        if (!current[item.id]) return current;
        const next = { ...current };
        delete next[item.id];
        return next;
      });
      fetchDetails(item);
    },
    [fetchDetails],
  );

  const reset = useCallback(() => {
    setExpandedId(null);
    setDetailsById({});
    setErrorsById({});
  }, []);

  const detailsFor = useCallback((itemId: string) => detailsById[itemId], [detailsById]);
  const errorFor = useCallback((itemId: string) => errorsById[itemId], [errorsById]);

  return { expandedId, detailsFor, errorFor, toggle, reload, reset };
}
