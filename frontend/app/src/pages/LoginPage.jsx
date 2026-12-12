import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    const dest = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !senha) {
      setError('Informe seu e-mail corporativo e senha.');
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), senha, persistent });
      const dest = location.state?.from?.pathname || '/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      if (err.status === 401) {
        setError('E-mail ou senha inválidos.');
      } else {
        setError(err.message || 'Não foi possível realizar o login.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-gutter-md py-gutter-xl bg-light-surface text-light-on-surface">
      <header className="max-w-md w-full mx-auto flex items-center justify-center pt-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              hub
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-none">
              NexoOps
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Indústria Paulista
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-md w-full mx-auto my-gutter-xl">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm">
          <div className="mb-gutter-lg">
            <h1 className="font-headline text-headline-md text-light-on-surface mb-gutter-xs">
              Acessar plataforma
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Central de chamados internos. Entre com suas credenciais corporativas para abrir ou
              acompanhar solicitações.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded border border-light-outline-variant bg-light-error-container text-light-on-error-container p-gutter-sm flex items-center gap-gutter-xs font-body text-body-sm"
              >
                <span className="material-symbols-outlined text-title-md shrink-0">error</span>
                <span>{error}</span>
              </div>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                E-mail corporativo
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@empresa.com.br"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">Senha</span>
              </div>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-10 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  aria-label="Mostrar ou ocultar senha"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-gutter-sm text-light-on-surface-variant hover:text-light-on-surface p-gutter-xs"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={persistent}
                  onChange={(e) => setPersistent(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Manter sessão conectada
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change disabled:opacity-50"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Entrando...' : 'Entrar na plataforma'}
              </span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </form>
        </section>
      </main>

      <footer className="max-w-md w-full mx-auto text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          NexoOps • Gestão Interna de Chamados • Indústria Paulista
        </p>
      </footer>
    </div>
  );
}
