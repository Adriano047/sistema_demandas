import { useCallback, useEffect, useState } from 'react';
import { listarChamados } from '../api/chamados.js';

/**
 * Carrega GET /api/chamados (já filtrado pelo backend conforme a role).
 * O filtro por tela fica a cargo de quem usa o hook.
 */
export default function useChamados() {
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listarChamados();
      setChamados(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Não foi possível carregar os chamados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { chamados, loading, error, setError, reload };
}
