import { useCallback, useEffect, useRef, useState } from 'react';

import { isApiClientError } from '@/services/api';

import * as service from '../services/clientsProductsService';
import type {
  Cliente,
  CreateClienteRequest,
  CreateProductoRequest,
  Producto,
  UpdateClienteRequest,
  UpdateProductoRequest,
} from '../types';

export type CatalogTab = 'clientes' | 'productos';

function extractErrorMessage(err: unknown): string {
  if (isApiClientError(err)) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

export function useClientsProducts() {
  const [activeTab, setActiveTab] = useState<CatalogTab>('clientes');
  const [search, setSearch] = useState('');
  const [clients, setClients] = useState<Cliente[]>([]);
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const fetchData = useCallback(
    async (isRefresh = false) => {
      const currentRequestId = ++requestId.current;
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        if (activeTab === 'clientes') {
          const res = await service.listClients(search);
          if (currentRequestId !== requestId.current) return;
          setClients(res.clientes ?? []);
        } else {
          const res = await service.listProducts(search);
          if (currentRequestId !== requestId.current) return;
          setProducts(res.productos ?? []);
        }
      } catch (err) {
        if (currentRequestId === requestId.current) {
          setError(extractErrorMessage(err));
        }
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [activeTab, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchData(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const saveClient = async (
    payload: CreateClienteRequest | UpdateClienteRequest,
    editingId?: string,
  ) => {
    if (editingId) {
      await service.updateClient(editingId, payload as UpdateClienteRequest);
    } else {
      await service.createClient(payload as CreateClienteRequest);
    }
    await fetchData(true);
  };

  const removeClient = async (id: string) => {
    await service.deleteClient(id);
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  const saveProduct = async (
    payload: CreateProductoRequest | UpdateProductoRequest,
    editingId?: string,
  ) => {
    if (editingId) {
      await service.updateProduct(editingId, payload as UpdateProductoRequest);
    } else {
      await service.createProduct(payload as CreateProductoRequest);
    }
    await fetchData(true);
  };

  const removeProduct = async (id: string) => {
    await service.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    clients,
    products,
    loading,
    refreshing,
    error,
    refresh: () => fetchData(true),
    saveClient,
    removeClient,
    saveProduct,
    removeProduct,
    lookupRnc: service.lookupRnc,
  };
}
