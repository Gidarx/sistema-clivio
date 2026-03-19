import React, { useMemo } from 'react';
import { ArrowRight, LoaderCircle, MailCheck, MailOpen, TriangleAlert } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Card } from '../components/ui/Card';
import Grainient from '../components/ui/Grainient';
import { useAuthContext } from '../context/AuthContext';

type ConfirmationState = 'loading' | 'success' | 'error' | 'idle';

export default function EmailConfirmationPage() {
  const location = useLocation();
  const { isLoading, authError, authUser, profile } = useAuthContext();

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const urlError = searchParams.get('error_description') ?? searchParams.get('error');

  const state: ConfirmationState = useMemo(() => {
    if (isLoading) return 'loading';
    if (urlError || authError) return 'error';
    if (profile || authUser) return 'success';
    return 'idle';
  }, [authError, authUser, isLoading, profile, urlError]);

  const content = {
    loading: {
      icon: <LoaderCircle className="h-8 w-8 animate-spin" />,
      iconClassName: 'border-[var(--color-border)] bg-white text-[var(--color-ink)]',
      eyebrow: 'Confirmando acesso',
      title: 'Validando o link do seu email',
      description: 'Estamos finalizando a confirmação da conta e sincronizando o seu acesso com o workspace.',
      primaryHref: null,
      primaryLabel: null,
      secondaryHref: null,
      secondaryLabel: null,
    },
    success: {
      icon: <MailCheck className="h-8 w-8" />,
      iconClassName: 'border-emerald-200 bg-emerald-50 text-emerald-600',
      eyebrow: 'Email confirmado',
      title: 'Sua conta já está pronta',
      description: authUser?.email
        ? `O email ${authUser.email} foi confirmado com sucesso. Você já pode abrir o workspace autenticado.`
        : 'Seu email foi confirmado com sucesso. Você já pode abrir o workspace autenticado.',
      primaryHref: '/app',
      primaryLabel: 'Abrir workspace',
      secondaryHref: '/auth',
      secondaryLabel: 'Voltar para login',
    },
    error: {
      icon: <TriangleAlert className="h-8 w-8" />,
      iconClassName: 'border-red-200 bg-red-50 text-red-600',
      eyebrow: 'Falha na confirmação',
      title: 'Não foi possível confirmar o email',
      description:
        urlError ??
        authError ??
        'O link de confirmação parece inválido, expirado ou já consumido. Solicite um novo email e tente novamente.',
      primaryHref: '/auth',
      primaryLabel: 'Ir para login',
      secondaryHref: null,
      secondaryLabel: null,
    },
    idle: {
      icon: <MailOpen className="h-8 w-8" />,
      iconClassName: 'border-[var(--color-border)] bg-[var(--color-surface-soft)] text-[var(--color-ink)]',
      eyebrow: 'Aguardando confirmação',
      title: 'Abra o link enviado para o seu email',
      description:
        'Se você acabou de criar a conta, clique no link mais recente enviado pelo sistema. Depois disso, você poderá entrar normalmente no workspace.',
      primaryHref: '/auth',
      primaryLabel: 'Voltar para login',
      secondaryHref: null,
      secondaryLabel: null,
    },
  }[state];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 sm:px-6 sm:py-12">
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
        <div className="absolute inset-0 bg-black/35 mix-blend-multiply" />
      </div>

      <Card className="relative z-10 w-full max-w-[560px] border-white/20 bg-white/92 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-10">
        <div className="space-y-8">
          <BrandLogo
            iconClassName="h-10 w-10"
            labelClassName="text-[18px] text-[var(--color-ink)]"
          />

          <div className={`inline-flex h-16 w-16 items-center justify-center rounded-[22px] border ${content.iconClassName}`}>
            {content.icon}
          </div>

          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[var(--color-text-muted)]">
              {content.eyebrow}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
              {content.title}
            </h1>
            <p className="text-[15px] leading-7 text-[var(--color-text-muted)]">
              {content.description}
            </p>
          </div>

          {content.primaryHref ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to={content.primaryHref}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-[20px] bg-[var(--color-ink)] px-6 text-[15px] font-semibold text-white transition hover:bg-black"
              >
                <span>{content.primaryLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              {content.secondaryHref && content.secondaryLabel ? (
                <Link
                  to={content.secondaryHref}
                  className="inline-flex h-14 items-center justify-center rounded-[20px] border border-[var(--color-border)] bg-white px-6 text-[15px] font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)]"
                >
                  {content.secondaryLabel}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
