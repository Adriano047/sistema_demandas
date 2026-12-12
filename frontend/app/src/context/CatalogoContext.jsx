import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { listarCategorias } from '../api/categorias.js';
import { listarSetores } from '../api/setores.js';
import { useAuth } from './AuthContext.jsx';

const CatalogoContext = createContext(null);

export function CatalogoProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [setores, setSetores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reloadCatalogo = useCallback(async () => {
    if (!isAuthenticated) {
      setSetores([]);
      setCategorias([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [setoresData, categoriasData] = await Promise.all([
        listarSetores(),
        listarCategorias(),
      ]);
      setSetores(Array.isArray(setoresData) ? setoresData : []);
      setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
    } catch (err) {
      setError(err.message || 'Não foi possível carregar setores e categorias.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    reloadCatalogo();
  }, [reloadCatalogo]);

  const categoriasById = useMemo(() => {
    const map = new Map();
    categorias.forEach((cat) => {
      map.set(cat.id, cat);
    });
    return map;
  }, [categorias]);

  const setoresById = useMemo(() => {
    const map = new Map();
    setores.forEach((s) => {
      map.set(s.id, s);
    });
    return map;
  }, [setores]);

  const getSetorByCategoriaId = useCallback(
    (categoriaId) => {
      if (categoriaId === null || categoriaId === undefined) return null;
      const cat = categoriasById.get(Number(categoriaId));
      if (!cat) return null;
      return cat.setor || (cat.setorId ? setoresById.get(cat.setorId) : null) || null;
    },
    [categoriasById, setoresById]
  );

  const getCategoriaById = useCallback(
    (categoriaId) => {
      if (categoriaId === null || categoriaId === undefined) return null;
      return categoriasById.get(Number(categoriaId)) || null;
    },
    [categoriasById]
  );

  const value = useMemo(
    () => ({
      setores,
      categorias,
      loading,
      error,
      reloadCatalogo,
      getSetorByCategoriaId,
      getCategoriaById,
    }),
    [setores, categorias, loading, error, reloadCatalogo, getSetorByCategoriaId, getCategoriaById]
  );

  return <CatalogoContext.Provider value={value}>{children}</CatalogoContext.Provider>;
}

export function useCatalogo() {
  const ctx = useContext(CatalogoContext);
  if (!ctx) throw new Error('useCatalogo deve ser usado dentro de CatalogoProvider');
  return ctx;
}
