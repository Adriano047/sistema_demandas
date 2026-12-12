import React, { useCallback, useEffect, useRef, useState } from 'react';
import { desativarUsuario, listarUsuarios, reativarUsuario } from '../api/usuarios.js';
import SetoresSection from '../components/admin/SetoresSection.jsx';
import UsuarioFormModal from '../components/admin/UsuarioFormModal.jsx';
import AppShell from '../components/layout/AppShell.jsx';
import AlertMessage from '../components/ui/AlertMessage.jsx';
import { btnPrimaryClass, inputClass, tdClass, thClass } from '../components/ui/styles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCatalogo } from '../context/CatalogoContext.jsx';
import { ROLE_BADGE_CLASS, ROLE_LABELS, ROLE_OPTIONS } from '../utils/dominios.js';

const LIMIT = 10;

/** Conta usuários ativos percorrendo todas as páginas (o backend não tem esse total). */
async function contarAtivos() {
  let page = 1;
  let total = 0;
  let totalPages = 1;
  do {
    // eslint-disable-next-line no-await-in-loop
    const resp = await listarUsuarios({ page, limit: 100 });
    total += (resp?.data || []).filter((u) => u.ativo).length;
    totalPages = resp?.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);
  return total;
}

function Kpi({ titulo, icone, iconeClass, valor, legenda }) {
  return (
    <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-label text-label-md text-light-on-surface-variant">{titulo}</h2>
        <span className={`material-symbols-outlined text-title-lg ${iconeClass}`} aria-hidden="true">
          {icone}
        </span>
      </header>
      <div className="flex items-center gap-gutter-sm">
        <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">{valor}</p>
        <span className="font-body text-body-sm text-light-on-surface-variant">{legenda}</span>
      </div>
    </article>
  );
}

export default function AdminUsuariosPage() {
  const { user } = useAuth();
  const { setores } = useCatalogo();

  const [filtroNome, setFiltroNome] = useState('');
  const [nomeDebounced, setNomeDebounced] = useState('');
  const [filtroRole, setFiltroRole] = useState('');
  const [filtroSetor, setFiltroSetor] = useState('');
  const [page, setPage] = useState(1);

  const [usuarios, setUsuarios] = useState([]);
  const [meta, setMeta] = useState({ totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ativosCount, setAtivosCount] = useState(null);
  const [editing, setEditing] = useState(null); // null fechado; {} novo; usuario para editar
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setNomeDebounced(filtroNome.trim()), 300);
    return () => clearTimeout(t);
  }, [filtroNome]);

  useEffect(() => {
    setPage(1);
  }, [nomeDebounced, filtroRole, filtroSetor]);

  const requestSeq = useRef(0);
  const carregar = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError('');
    try {
      const resp = await listarUsuarios({
        page,
        limit: LIMIT,
        sort: 'nome',
        order: 'asc',
        nome: nomeDebounced,
        role: filtroRole,
        setorId: filtroSetor,
      });
      if (seq !== requestSeq.current) return; // resposta de uma busca já substituída
      setUsuarios(Array.isArray(resp?.data) ? resp.data : []);
      setMeta(resp?.meta || { totalItems: 0, totalPages: 1 });
    } catch (err) {
      if (seq === requestSeq.current) setError(err.message || 'Não foi possível carregar os usuários.');
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [page, nomeDebounced, filtroRole, filtroSetor]);

  const carregarKpi = useCallback(() => {
    contarAtivos()
      .then(setAtivosCount)
      .catch((err) => setError(err.message || 'Não foi possível contar os usuários ativos.'));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    carregarKpi();
  }, [carregarKpi]);

  const handleSaved = async (msg) => {
    setEditing(null);
    await carregar();
    setSuccess(msg);
    carregarKpi();
  };

  const handleDesativar = async (u) => {
    if (!window.confirm(`Desativar ${u.nome}? O usuário perde o acesso à plataforma até ser reativado.`)) {
      return;
    }
    setBusyId(u.id);
    setError('');
    setSuccess('');
    try {
      await desativarUsuario(u.id);
      setSuccess(`${u.nome} foi desativado.`);
      await carregar();
      carregarKpi();
    } catch (err) {
      setError(err.message || 'Não foi possível desativar o usuário.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReativar = async (u) => {
    if (!window.confirm(`Reativar ${u.nome}? O usuário volta a acessar a plataforma com a senha atual.`)) {
      return;
    }
    setBusyId(u.id);
    setError('');
    setSuccess('');
    try {
      await reativarUsuario(u.id);
      await carregar();
      setSuccess(`${u.nome} foi reativado.`);
      carregarKpi();
    } catch (err) {
      setError(err.message || 'Não foi possível reativar o usuário.');
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, meta.totalPages || 1);
  const pagBtn = (enabled) =>
    enabled
      ? 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md'
      : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed font-label text-label-md';

  return (
    <AppShell title="Painel Administrativo" subtitle="Gerencie usuários, níveis de acesso e cadastro de setores">
      {error && <AlertMessage variant="error" message={error} onClose={() => setError('')} />}
      {success && <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
        <Kpi
          titulo="Usuários ativos"
          icone="group"
          iconeClass="text-light-primary"
          valor={ativosCount ?? '—'}
          legenda="com acesso liberado"
        />
        <Kpi
          titulo="Setores cadastrados"
          icone="domain"
          iconeClass="text-info"
          valor={setores.filter((s) => s.ativo).length}
          legenda="ativos na operação"
        />
        <Kpi
          titulo="Níveis de acesso"
          icone="admin_panel_settings"
          iconeClass="text-success"
          valor={ROLE_OPTIONS.length}
          legenda="perfis configurados"
        />
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface">Usuários e níveis de acesso</h2>
          <button type="button" onClick={() => { setSuccess(''); setEditing({}); }} className={btnPrimaryClass}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span className="font-label text-label-md">Cadastrar usuário</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-sm">
          <div className="relative flex items-center md:col-span-2">
            <span
              className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-md pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              aria-label="Filtrar por nome"
              value={filtroNome}
              onChange={(e) => setFiltroNome(e.target.value)}
              placeholder="Filtrar por nome..."
              className={`${inputClass} pl-10 text-body-sm`}
            />
          </div>
          <select
            aria-label="Nível de acesso"
            value={filtroRole}
            onChange={(e) => setFiltroRole(e.target.value)}
            className={`${inputClass} text-body-sm`}
          >
            <option value="">Todos os níveis de acesso</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Setor"
            value={filtroSetor}
            onChange={(e) => setFiltroSetor(e.target.value)}
            className={`${inputClass} text-body-sm`}
          >
            <option value="">Todos os setores</option>
            {setores.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className={thClass}>Usuário</th>
                  <th scope="col" className={thClass}>Registro</th>
                  <th scope="col" className={thClass}>Setor</th>
                  <th scope="col" className={thClass}>Gestor</th>
                  <th scope="col" className={thClass}>Nível de acesso</th>
                  <th scope="col" className={`${thClass} text-right`}>Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading && usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                      Carregando usuários...
                    </td>
                  </tr>
                ) : usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-gutter-md py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                      Nenhum usuário encontrado.
                    </td>
                  </tr>
                ) : (
                  usuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                      <td className={tdClass}>
                        <div className="flex flex-col">
                          <span className={`font-label text-label-lg ${u.ativo ? 'text-light-on-surface' : 'text-light-on-surface-variant'}`}>
                            {u.nome}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">{u.emailInstitucional}</span>
                        </div>
                      </td>
                      <td className={`${tdClass} font-mono text-mono-md text-light-on-surface tabular-nums`}>
                        {u.registroFuncionario}
                      </td>
                      <td className={`${tdClass} font-body text-body-sm text-light-on-surface-variant`}>{u.setorNome}</td>
                      <td className={`${tdClass} font-body text-body-md ${u.gestorNome ? 'text-light-on-surface' : 'text-light-on-surface-variant'}`}>
                        {u.gestorNome || '—'}
                      </td>
                      <td className={tdClass}>
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          <span className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap ${ROLE_BADGE_CLASS[u.role] || ROLE_BADGE_CLASS.SOLICITANTE}`}>
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                          {!u.ativo && (
                            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-md">
                              Inativo
                            </span>
                          )}
                        </div>
                      </td>
                      <td className={`${tdClass} text-right whitespace-nowrap`}>
                        {u.ativo ? (
                          <div className="inline-flex items-center gap-gutter-sm">
                            <button
                              type="button"
                              onClick={() => { setSuccess(''); setEditing(u); }}
                              className="font-label text-label-md text-light-primary hover:underline"
                            >
                              Editar acesso
                            </button>
                            {u.id !== user?.id && (
                              <>
                                <span className="text-light-outline-variant">•</span>
                                <button
                                  type="button"
                                  disabled={busyId === u.id}
                                  onClick={() => handleDesativar(u)}
                                  className="font-label text-label-md text-light-error hover:underline disabled:opacity-50"
                                >
                                  Desativar
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleReativar(u)}
                            className="font-label text-label-md text-light-primary hover:underline disabled:opacity-50"
                          >
                            Reativar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Página {Math.min(page, totalPages)} de {totalPages} · {meta.totalItems}{' '}
              {meta.totalItems === 1 ? 'usuário' : 'usuários'}
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={pagBtn(page > 1)}>
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={pagBtn(page < totalPages)}
              >
                Próxima
              </button>
            </div>
          </div>
        </div>
      </section>

      <SetoresSection />

      {editing && <UsuarioFormModal usuario={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </AppShell>
  );
}
