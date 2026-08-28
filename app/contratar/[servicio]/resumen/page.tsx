'use client';

import { useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { getService, money } from '@/lib/services';
import Link from 'next/link';
import { CheckCircle2, LockKeyhole, Copy, Check } from 'lucide-react';

export default function Resumen() {
  const { servicio } = useParams<{ servicio: string }>();
  const params = useSearchParams();

  const service = getService(servicio);
  const project = params.get('project') || '';

  const [copied, setCopied] = useState(false);

  const alias = 'kevinmachado.';
  const titular = 'Kevin Machado';
  const deposit = 16000;

  async function copyAlias() {
    try {
      await navigator.clipboard.writeText(alias);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      alert(`Copiá manualmente el alias: ${alias}`);
    }
  }

  return (
    <main className="min-h-screen bg-soft px-4 py-12">
      <div className="mx-auto max-w-xl">
        <Link
          href="/"
          className="text-sm font-semibold text-brand"
        >
          ← Volver a Buzzent
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-7 shadow-bz md:p-10">
          <CheckCircle2
            className="text-brand"
            size={42}
          />

          <h1 className="mt-5 text-3xl font-bold">
            Tu proyecto está listo para arrancar.
          </h1>

          <p className="mt-2 text-slate-600">
            Revisá el resumen y realizá la transferencia de la seña
            para que podamos comenzar.
          </p>

          {/* RESUMEN */}
          <div className="my-8 grid gap-4 rounded-2xl bg-soft p-5">
            <div className="flex justify-between gap-4">
              <span>Servicio</span>
              <strong className="text-right">
                {service.name}
              </strong>
            </div>

            <div className="flex justify-between">
              <span>Total</span>
              <strong>
                {money(service.price)}
              </strong>
            </div>

            <div className="flex justify-between text-brand">
              <span>Seña ahora</span>
              <strong>
                {money(deposit)}
              </strong>
            </div>

            <div className="flex justify-between text-slate-500">
              <span>Saldo al finalizar</span>
              <strong>
                {money(service.price - deposit)}
              </strong>
            </div>
          </div>

          {/* DATOS DE TRANSFERENCIA */}
          <div className="rounded-2xl border border-slate-200 p-5">
            <h2 className="text-lg font-bold">
              Datos para realizar la transferencia
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Transferí la seña de {money(deposit)} a los siguientes
              datos:
            </p>

            <div className="mt-5 grid gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Titular
                </span>

                <div className="mt-1 font-semibold">
                  {titular}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Alias
                </span>

                <div className="mt-1 flex items-center gap-2">
                  <div className="flex-1 rounded-xl bg-soft px-4 py-3 font-bold">
                    {alias}
                  </div>

                  <button
                    type="button"
                    onClick={copyAlias}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50"
                  >
                    {copied ? (
                      <>
                        <Check size={16} />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Monto
                </span>

                <div className="mt-1 text-xl font-bold text-brand">
                  {money(deposit)}
                </div>
              </div>
            </div>
          </div>

          {/* INSTRUCCIONES */}
          <div className="mt-5 rounded-2xl bg-soft p-5 text-sm text-slate-600">
            <div className="font-bold text-slate-900">
              ¿Qué hago después de transferir?
            </div>

            <ol className="mt-3 list-decimal space-y-2 pl-5">
              <li>
                Realizá la transferencia por {money(deposit)}.
              </li>

              <li>
                Guardá el comprobante de pago.
              </li>

              <li>
                Enviá el comprobante por WhatsApp a Buzzent.
              </li>

              <li>
                Una vez verificado el pago, comenzamos con tu página.
              </li>
            </ol>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <strong>Importante:</strong> el proyecto comienza una vez
            confirmada la recepción de la seña.
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <LockKeyhole size={14} />
            Proyecto registrado · {project.slice(0, 8) || 'nuevo'}
          </div>
        </div>
      </div>
    </main>
  );
}