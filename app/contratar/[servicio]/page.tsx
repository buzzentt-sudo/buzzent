'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  UploadCloud,
} from 'lucide-react';
import { getService, money } from '@/lib/services';

const fields = [
  ['nombre', 'Nombre', 'text'],
  ['whatsapp', 'WhatsApp', 'tel'],
  ['email', 'Email', 'email'],
  ['negocio', 'Nombre del negocio', 'text'],
  ['instagram', 'Instagram', 'text'],
  ['tipo', 'Tipo de negocio', 'text'],
  [
    'mostrar',
    '¿Qué querés mostrar en la página?',
    'textarea',
  ],
  ['colores', 'Colores preferidos', 'text'],
  [
    'contacto',
    'Información de contacto del negocio',
    'textarea',
  ],
  [
    'servicios',
    'Servicios y precios que ofrece el negocio',
    'textarea',
  ],
  [
    'referencias',
    'Referencias de páginas que te gustan',
    'textarea',
  ],
  [
    'detalles',
    'Detalles adicionales',
    'textarea',
  ],
];

export default function Contratar() {
  const { servicio } =
    useParams<{ servicio: string }>();

  const router = useRouter();

  const service = useMemo(
    () => getService(servicio),
    [servicio]
  );

  const [step, setStep] = useState(1);

  const [data, setData] =
    useState<Record<string, string>>({});

  const [logo, setLogo] =
    useState<File | null>(null);

  const [photos, setPhotos] =
    useState<File[]>([]);

  const [loading, setLoading] =
    useState(false);

  const update = (
    key: string,
    value: string
  ) => {
    setData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const basic = fields.slice(0, 6);
  const content = fields.slice(6);

  async function submit() {
    if (loading) return;

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append(
        'servicio',
        service.slug
      );

      formData.append(
        'service_name',
        service.name
      );

      formData.append(
        'data',
        JSON.stringify(data)
      );

      if (logo) {
        formData.append(
          'logo',
          logo
        );
      }

      photos.forEach((photo) => {
        formData.append(
          'photos',
          photo
        );
      });

      const response = await fetch(
        '/api/contratar',
        {
          method: 'POST',
          body: formData,
        }
      );

      let result: any = null;

      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok) {
        throw new Error(
          result?.error ||
            `Error del servidor (${response.status})`
        );
      }

      if (!result?.projectId) {
        throw new Error(
          'El proyecto se creó, pero no se recibió el ID del proyecto.'
        );
      }

      router.push(
        `/contratar/${service.slug}/resumen?project=${result.projectId}`
      );
    } catch (error: any) {
      console.error(
        'Error enviando proyecto:',
        error
      );

      alert(
        error?.message ||
          'No se pudo guardar el proyecto.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-soft px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 flex items-center justify-between">
          <a
            href="/"
            className="text-sm font-semibold text-brand"
          >
            ← Buzzent
          </a>

          <div className="text-sm text-slate-500">
            Contratación segura
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-bz md:p-9">

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-brand">
              {service.name}
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Contanos sobre tu proyecto
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Te pedimos solo lo necesario para empezar a diseñar.
            </p>
          </div>

          <div className="mb-9">
            <div className="mb-2 flex justify-between text-xs font-bold">
              <span>
                Paso {step} de 3
              </span>

              <span>
                {Math.round(
                  (step / 3) * 100
                )}
                %
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-brand transition-all"
                style={{
                  width: `${
                    (step / 3) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {step === 1 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {basic.map(
                ([key, label, type]) => (
                  <label
                    key={key}
                    className="grid gap-2 text-sm font-semibold"
                  >
                    {label}

                    <input
                      required
                      value={
                        data[key] || ''
                      }
                      onChange={(event) =>
                        update(
                          key,
                          event.target.value
                        )
                      }
                      type={type}
                      className="rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand"
                    />
                  </label>
                )
              )}
            </div>
          ) : step === 2 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {content.map(
                ([key, label, type]) => (
                  <label
                    key={key}
                    className={`grid gap-2 text-sm font-semibold ${
                      type === 'textarea'
                        ? 'sm:col-span-2'
                        : ''
                    }`}
                  >
                    {label}

                    {type === 'textarea' ? (
                      <textarea
                        value={
                          data[key] || ''
                        }
                        onChange={(event) =>
                          update(
                            key,
                            event.target.value
                          )
                        }
                        rows={4}
                        className="rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand"
                      />
                    ) : (
                      <input
                        value={
                          data[key] || ''
                        }
                        onChange={(event) =>
                          update(
                            key,
                            event.target.value
                          )
                        }
                        className="rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand"
                      />
                    )}
                  </label>
                )
              )}
            </div>
          ) : (
            <div className="grid gap-6">

              <div>
                <p className="text-sm font-semibold">
                  Logo
                </p>

                <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-6">
                  <UploadCloud className="text-brand" />

                  <span className="text-sm text-slate-600">
                    {logo
                      ? logo.name
                      : 'Subir logo (PNG, JPG o SVG)'}
                  </span>

                  <input
                    type="file"
                    accept="image/*,.svg"
                    className="hidden"
                    onChange={(event) =>
                      setLogo(
                        event.target.files?.[0] ||
                          null
                      )
                    }
                  />
                </label>
              </div>

              <div>
                <p className="text-sm font-semibold">
                  Fotografías
                </p>

                <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-6">
                  <UploadCloud className="text-brand" />

                  <span className="text-sm text-slate-600">
                    {photos.length
                      ? `${photos.length} archivo(s) seleccionados`
                      : 'Subir varias fotografías'}
                  </span>

                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(event) =>
                      setPhotos(
                        Array.from(
                          event.target.files || []
                        )
                      )
                    }
                  />
                </label>
              </div>

              <div className="rounded-2xl bg-soft p-5 text-sm">
                <div className="font-bold">
                  Resumen
                </div>

                <div className="mt-3 flex justify-between">
                  <span>
                    {service.name}
                  </span>

                  <strong>
                    {money(service.price)}
                  </strong>
                </div>

                <div className="mt-1 flex justify-between text-slate-500">
                  <span>
                    Seña para comenzar
                  </span>

                  <strong>
                    {money(service.deposit)}
                  </strong>
                </div>
              </div>

            </div>
          )}

          <div className="mt-9 flex justify-between gap-3">

            <button
              type="button"
              disabled={step === 1 || loading}
              onClick={() =>
                setStep(
                  (current) =>
                    current - 1
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold disabled:opacity-40"
            >
              <ArrowLeft size={17} />
              Atrás
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() =>
                  setStep(
                    (current) =>
                      current + 1
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white"
              >
                Continuar
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={submit}
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60"
              >
                {loading
                  ? 'Guardando...'
                  : (
                    <>
                      Enviar proyecto
                      <Check size={17} />
                    </>
                  )}
              </button>
            )}

          </div>

        </div>
      </div>
    </main>
  );
}