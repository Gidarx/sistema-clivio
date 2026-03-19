import React, { useState } from 'react';
import { LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Field, Input } from '../components/forms/FormPrimitives';
import { useAuthContext } from '../context/AuthContext';
import Grainient from '../components/ui/Grainient';
import { cn } from '../utils/format';
import { MIN_PASSWORD_LENGTH, PASSWORD_POLICY_HINT, getPasswordPolicyError } from '../utils/passwordPolicy';

type AuthMode = 'signin' | 'signup' | 'reset';

export default function AuthPage() {
  const { signIn, signUp, requestPasswordReset, updatePassword, isLoading, isRecoveryMode, authError, clearAuthError } = useAuthContext();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const visualMode = isRecoveryMode ? 'recovery' : mode;

  const switchMode = (nextMode: AuthMode) => {
    clearAuthError();
    setFeedback(null);
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    clearAuthError();
    setFeedback(null);

    try {
      if (visualMode === 'signin') {
        await signIn({ email, password });
      } else if (visualMode === 'signup') {
        const passwordPolicyError = getPasswordPolicyError(password);
        if (passwordPolicyError) {
          setFeedback(passwordPolicyError);
          return;
        }
        const result = await signUp({ name, email, password });
        setFeedback(
          result.requiresEmailConfirmation
            ? 'Conta criada. Confira o email para confirmar o acesso antes de entrar.'
            : 'Conta criada com sucesso. Você já pode entrar no workspace.',
        );
        if (!result.requiresEmailConfirmation) {
          setMode('signin');
        }
      } else if (visualMode === 'reset') {
        await requestPasswordReset(email);
        setFeedback('Enviamos um link de redefinição. Abra o email e volte pelo link para atualizar a senha.');
      } else {
        const passwordPolicyError = getPasswordPolicyError(password);
        if (passwordPolicyError) {
          setFeedback(passwordPolicyError);
          return;
        }
        if (password !== confirmPassword) {
          setFeedback('A confirmação da senha não confere.');
          return;
        }
        await updatePassword(password);
        setFeedback('Senha atualizada com sucesso. Redirecionando para o workspace.');
      }
    } catch {
      // Error surfaced by auth context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 sm:px-6 sm:py-12">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0 h-full w-full">
        <Grainient
          color1="#172230"
          color2="#a9bfe9"
          color3="#ff9e7a"
          timeSpeed={0.25}
          colorBalance={0}
          warpStrength={1}
          warpFrequency={5}
          warpSpeed={2}
          warpAmplitude={50}
          blendAngle={0}
          blendSoftness={0.05}
          rotationAmount={500}
          noiseScale={2}
          grainAmount={0.1}
          grainScale={2}
          grainAnimated={false}
          contrast={1.5}
          gamma={1}
          saturation={1}
          centerX={0}
          centerY={0}
          zoom={0.9}
        />
        {/* Dark overlay to ensure readability */}
        <div className="absolute inset-0 bg-black/30 mix-blend-multiply" />
      </div>

      <div className="relative z-10 grid w-full max-w-[1200px] gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.2fr)_440px]">
        {/* Info Card */}
        <Card className="overflow-hidden border-white/10 bg-black/40 p-0 text-white shadow-[0_28px_90px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
          <div className="flex h-full flex-col justify-between gap-6 p-7 sm:p-8 lg:p-10">
            <div className="space-y-5">
              <BrandLogo
                iconClassName="h-10 w-10 sm:h-12 sm:w-12"
                labelClassName="text-[18px] text-white sm:text-[20px]"
              />
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#ff9e7a]/90 sm:text-[11px]">
                  Sistema operacional de social media
                </p>
                <h1 className="max-w-lg text-3xl font-light leading-tight text-white sm:text-4xl lg:text-[3rem] lg:leading-[1.08]">
                  Clientes, conteúdos, campanhas e calendário em um único
                  <span className="font-medium text-[#ff9e7a]"> workspace operacional</span>.
                </h1>
                <p className="max-w-lg pt-1 text-sm leading-7 text-white/72 lg:text-[15px] lg:leading-7">
                  Organize a rotina de social media sem cair em CRM comercial. O sistema centraliza clientes, briefing,
                  conteúdos, campanhas, demandas, calendário editorial, histórico e referências em um único painel.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Auth Form Card */}
        <Card className="flex flex-col justify-center border-white/20 bg-white/90 p-8 shadow-[0_18px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-10">
          <div className="space-y-8">
            <div className="inline-flex rounded-full border border-gray-200/50 bg-gray-100/50 p-1 backdrop-blur-sm">
              {[
                ['signin', 'Entrar'],
                ['signup', 'Criar acesso'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => switchMode(value as AuthMode)}
                  className={cn(
                    'rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300',
                    mode === value
                      ? 'bg-[var(--color-ink)] text-white shadow-md'
                      : 'text-gray-500 hover:text-gray-900',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-ink)] sm:text-[11px]">
                {visualMode === 'signin'
                  ? 'Acesso ao workspace'
                  : visualMode === 'signup'
                    ? 'Novo acesso'
                    : visualMode === 'reset'
                      ? 'Recuperação de senha'
                      : 'Atualizar senha'}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
                {visualMode === 'signin'
                  ? 'Sua Conta'
                  : visualMode === 'signup'
                    ? 'Criar Conta'
                    : visualMode === 'reset'
                      ? 'Reset de Senha'
                      : 'Nova Senha'}
              </h2>
              <p className="text-[14px] leading-6 text-gray-500">
                {visualMode === 'signin'
                  ? 'Use seu email e senha para abrir o workspace sincronizado.'
                  : visualMode === 'signup'
                    ? 'Crie uma conta para testar o fluxo autenticado no Supabase.'
                    : visualMode === 'reset'
                      ? 'Informe o email da conta para receber o link de redefinição.'
                      : 'Defina a nova senha da sua conta para voltar ao workspace.'}
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {visualMode === 'signup' ? (
                <Field label="Nome completo">
                  <div className="group relative">
                    <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-full w-12 items-center justify-center text-gray-500 transition-colors group-focus-within:text-[var(--color-ink)]">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Seu nome"
                      className="h-14 w-full rounded-2xl border-gray-200 bg-white/50 pl-12 pr-4 text-[15px] shadow-sm backdrop-blur-sm transition-all focus:border-[var(--color-ink)] focus:bg-white focus:ring-1 focus:ring-[var(--color-ink)]"
                      required
                    />
                  </div>
                </Field>
              ) : null}

              <Field label="Email">
                <div className="group relative">
                  <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-full w-12 items-center justify-center text-gray-500 transition-colors group-focus-within:text-[var(--color-ink)]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <Input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="voce@marca.com"
                    className="h-14 w-full rounded-2xl border-gray-200 bg-white/50 pl-12 pr-4 text-[15px] shadow-sm backdrop-blur-sm transition-all focus:border-[var(--color-ink)] focus:bg-white focus:ring-1 focus:ring-[var(--color-ink)]"
                    required
                    disabled={visualMode === 'recovery'}
                  />
                </div>
              </Field>

              {visualMode !== 'reset' ? (
                <Field label={visualMode === 'recovery' ? 'Nova senha' : 'Senha'} hint={visualMode === 'signup' || visualMode === 'recovery' ? PASSWORD_POLICY_HINT : undefined}>
                  <div className="group relative">
                    <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-full w-12 items-center justify-center text-gray-500 transition-colors group-focus-within:text-[var(--color-ink)]">
                      <LockKeyhole className="h-5 w-5" />
                    </div>
                    <Input
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={visualMode === 'recovery' ? 'Defina a nova senha' : 'Sua senha'}
                      className="h-14 w-full rounded-2xl border-gray-200 bg-white/50 pl-12 pr-4 text-[15px] shadow-sm backdrop-blur-sm transition-all focus:border-[var(--color-ink)] focus:bg-white focus:ring-1 focus:ring-[var(--color-ink)]"
                      minLength={MIN_PASSWORD_LENGTH}
                      required
                    />
                  </div>
                </Field>
              ) : null}

              {visualMode === 'recovery' ? (
                <Field label="Confirmar senha">
                  <div className="group relative">
                    <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-full w-12 items-center justify-center text-gray-500 transition-colors group-focus-within:text-[var(--color-ink)]">
                      <LockKeyhole className="h-5 w-5" />
                    </div>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Repita a nova senha"
                      className="h-14 w-full rounded-2xl border-gray-200 bg-white/50 pl-12 pr-4 text-[15px] shadow-sm backdrop-blur-sm transition-all focus:border-[var(--color-ink)] focus:bg-white focus:ring-1 focus:ring-[var(--color-ink)]"
                      minLength={MIN_PASSWORD_LENGTH}
                      required
                    />
                  </div>
                </Field>
              ) : null}

              {authError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] font-medium text-red-600 sm:text-sm">
                  {authError}
                </div>
              ) : null}

              {feedback ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] font-medium text-emerald-600 sm:text-sm">
                  {feedback}
                </div>
              ) : null}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="group relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-[var(--color-ink)] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(23,34,48,0.3)] transition-all hover:-translate-y-0.5 hover:bg-[#0c131b] hover:shadow-[0_12px_25px_rgba(23,34,48,0.4)] disabled:pointer-events-none disabled:opacity-70"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ transform: 'skewX(-20deg)', animation: 'shimmer 2s infinite' }} />
                  {isSubmitting || isLoading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
                  <span>
                    {visualMode === 'signin'
                      ? 'Entrar no Workspace'
                      : visualMode === 'signup'
                        ? 'Criar Conta'
                        : visualMode === 'reset'
                          ? 'Enviar link de reset'
                          : 'Atualizar senha'}
                  </span>
                </button>
              </div>
            </form>

            {!isRecoveryMode ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200/70 pt-5 text-sm">
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'reset' ? 'signin' : 'reset')}
                  className="font-medium text-[var(--color-ink)] transition hover:text-black"
                >
                  {mode === 'reset' ? 'Voltar para entrar' : 'Esqueci minha senha'}
                </button>
                {mode !== 'signup' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="text-gray-500 transition hover:text-[var(--color-ink)]"
                  >
                    Ainda não tem conta? Criar acesso
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="text-gray-500 transition hover:text-[var(--color-ink)]"
                  >
                    Já tem conta? Entrar
                  </button>
                )}
              </div>
            ) : (
              <div className="border-t border-gray-200/70 pt-5 text-sm text-gray-500">
                O link de recuperação abriu uma sessão protegida temporária. Atualize a senha para voltar ao painel.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
