import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import ServiceCard from '@/components/ServiceCard';
import { fallbackServices } from '@/lib/services';
import { supabase } from '@/lib/supabase';
import {
  ArrowRight,
  Clock3,
  Globe2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const works = [
  [
    'Barbería Norte',
    'Web para barbería',
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80',
  ],
  [
    'Estudio Delta',
    'Página para empresa',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
  ],
  [
    'Casa Marea',
    'Landing page',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
  ],
  [
    'Tienda Nativa',
    'Tienda online',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80',
  ],
  [
    'Café Central',
    'Página web profesional',
    'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=80',
  ],
  [
    'Studio Fit',
    'Landing page',
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
  ],
];

export default async function Home() {
  const client = supabase();

  let services = fallbackServices;

  if (client) {
    const { data } = await client
      .from('servicios')
      .select('*')
      .eq('activo', true)
      .order('created_at', { ascending: true });

    if (data?.length) {
      services = data.map((x: any) => ({
        id: x.id,
        name: x.nombre,
        slug: x.slug,
        price: x.precio_total,
        deposit: x.sena,
        description: x.descripcion,
        features: x.caracteristicas || [],
      }));
    }
  }

  return (
    <>
      <Header />

      <main>
        {/* HERO */}
        <section className="grid-bg relative overflow-hidden pt-32 pb-20 md:pt-44 md:pb-28">
          <div className="container-bz grid items-center gap-12 md:grid-cols-[1.05fr_.95fr]">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-brand">
                <Sparkles size={14} />
                DISEÑO + TECNOLOGÍA + RESULTADOS
              </div>

              <h1 className="max-w-3xl text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
                Tu página web profesional{' '}
                <span className="text-brand">en solo 7 días.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                Creamos webs modernas que hacen que tu negocio se vea
                profesional, genere confianza y reciba consultas. Sin vueltas,
                sin reuniones interminables.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contratar/pagina-web-profesional"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 font-bold text-white transition hover:-translate-y-1"
                >
                  Empezar mi proyecto
                  <ArrowRight size={18} />
                </Link>

                <a
                  href="#servicios"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold"
                >
                  Ver servicios
                </a>
              </div>

              <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <Clock3 size={16} />
                  Entrega rápida
                </span>

                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} />
                  Proceso seguro
                </span>

                <span className="flex items-center gap-2">
                  <Globe2 size={16} />
                  100% online
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-8 rounded-full bg-brand/10 blur-3xl" />

              <div className="relative mx-auto max-w-md rotate-1 rounded-[28px] border border-slate-200 bg-white p-3 shadow-bz">
                <div className="rounded-2xl bg-soft p-5">
                  <div className="flex gap-2">
                    <i className="h-2 w-2 rounded-full bg-slate-300" />
                    <i className="h-2 w-2 rounded-full bg-slate-300" />
                    <i className="h-2 w-2 rounded-full bg-slate-300" />
                  </div>

                  <div className="mt-7 rounded-2xl bg-brand p-7 text-white">
                    <div className="text-xs tracking-[.25em] text-slate-300">
                      BUZZENT / 2026
                    </div>

                    <div className="mt-8 text-4xl font-bold">
                      Tu negocio,
                      <br />
                      mejor online.
                    </div>

                    <div className="mt-7 h-2 w-24 rounded bg-white/30" />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="h-20 rounded-xl bg-white" />
                    <div className="h-20 rounded-xl bg-white" />
                    <div className="h-20 rounded-xl bg-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENEFICIOS */}
        <section className="py-20" id="beneficios">
          <div className="container-bz">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-[.2em] text-brand">
                  POR QUÉ BUZZENT
                </p>

                <h2 className="mt-3 text-4xl font-bold md:text-5xl">
                  Tu web debería trabajar por vos.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-4">
              {[
                [
                  Clock3,
                  'Lista en 7 días',
                  'Nos enfocamos en entregar rápido sin sacrificar calidad.',
                ],
                [
                  Globe2,
                  '100% online',
                  'Contratás, cargás tu información y seguís todo desde donde estés.',
                ],
                [
                  MessageCircle,
                  'Seguimiento claro',
                  'Sabés qué estamos haciendo y qué necesitamos de vos.',
                ],
                [
                  ShieldCheck,
                  'Sin vueltas',
                  'Un proceso simple, precios claros y próximos pasos definidos.',
                ],
              ].map(([I, t, d], i) => {
                const Icon = I as any;

                return (
                  <Reveal key={t as string} delay={i * 0.06}>
                    <div className="h-full rounded-2xl border border-slate-200 p-6">
                      <Icon className="text-brand" />

                      <h3 className="mt-5 text-xl font-bold">
                        {t as string}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {d as string}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* SERVICIOS */}
        <section className="bg-soft py-20" id="servicios">
          <div className="container-bz">
            <Reveal>
              <p className="text-xs font-bold tracking-[.2em] text-brand">
                SERVICIOS
              </p>

              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <h2 className="mt-3 max-w-2xl text-4xl font-bold md:text-5xl">
                  Elegí cómo querés llevar tu negocio al próximo nivel.
                </h2>

                <p className="max-w-sm text-sm leading-6 text-slate-600">
                  Precios claros. Seña para arrancar. Saldo al finalizar.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </div>
        </section>

        {/* TRABAJOS */}
        <section className="py-20" id="trabajos">
          <div className="container-bz">
            <Reveal>
              <p className="text-xs font-bold tracking-[.2em] text-brand">
                NUESTROS TRABAJOS
              </p>

              <h2 className="mt-3 text-4xl font-bold md:text-5xl">
                Diseño que se nota.
              </h2>

              <p className="mt-4 text-sm text-slate-600">
                Ejemplos visuales de portfolio — reemplazá estas muestras por
                tus trabajos reales.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {works.map(([name, type, img], i) => (
                <Reveal key={name} delay={i * 0.04}>
                  <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl">
                    <img
                      src={img}
                      alt={name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition group-hover:opacity-100" />

                    <div className="absolute bottom-0 left-0 right-0 translate-y-3 p-6 text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                      <div className="font-bold">{name}</div>

                      <div className="mt-1 text-sm text-white/70">
                        {type}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PROCESO */}
        <section className="bg-brand py-20 text-white" id="proceso">
          <div className="container-bz">
            <Reveal>
              <p className="text-xs font-bold tracking-[.2em] text-slate-300">
                CÓMO FUNCIONA
              </p>

              <h2 className="mt-3 max-w-3xl text-4xl font-bold md:text-5xl">
                De la idea a una web lista, sin complicarte.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-4 md:grid-cols-6">
              {[
                'Elegís tu servicio',
                'Completás el formulario',
                'Pagás la seña',
                'Desarrollamos tu página',
                'Pagás el saldo',
                'Recibís tu web lista',
              ].map((step, i) => (
                <Reveal key={step} delay={i * 0.05}>
                  <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
                    <div className="text-sm font-bold text-slate-300">
                      0{i + 1}
                    </div>

                    <div className="mt-5 font-semibold">{step}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIOS */}
        <section className="py-20">
          <div className="container-bz">
            <Reveal>
              <div className="grid gap-5 md:grid-cols-3">
                {[
                  [
                    '“El proceso fue rapidísimo y la página quedó mucho más profesional de lo que imaginaba.”',
                    'Cliente de ejemplo',
                    'Página web profesional',
                  ],
                  [
                    '“Pude mandar toda la información online y no perdí tiempo coordinando reuniones.”',
                    'Cliente de ejemplo',
                    'Landing page',
                  ],
                  [
                    '“Ahora los clientes encuentran nuestros servicios y nos escriben directo por WhatsApp.”',
                    'Cliente de ejemplo',
                    'Página para barbería',
                  ],
                ].map(([quote, name, service], i) => (
                  <div
                    key={i}
                    className="rounded-3xl border border-slate-200 p-7"
                  >
                    <div className="text-amber-500">★★★★★</div>

                    <p className="mt-5 text-lg font-medium leading-7">
                      {quote}
                    </p>

                    <div className="mt-6 text-sm font-bold">{name}</div>

                    <div className="mt-1 text-xs text-slate-500">
                      {service} · Testimonio placeholder para reemplazar
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CONTACTO */}
        <section className="pb-20" id="contacto">
          <div className="container-bz">
            <div className="overflow-hidden rounded-[32px] bg-soft p-8 md:p-14">
              <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-xs font-bold tracking-[.2em] text-brand">
                    ¿LISTO PARA EMPEZAR?
                  </p>

                  <h2 className="mt-3 max-w-2xl text-4xl font-bold md:text-6xl">
                    Tu próximo cliente puede estar buscando tu negocio ahora.
                  </h2>

                  <p className="mt-5 max-w-xl text-slate-600">
                    Arrancá hoy. Elegí un servicio, completá tus datos y
                    nosotros hacemos el resto.
                  </p>
                </div>

                <div className="grid gap-3">
                  <Link
                    href="/contratar/pagina-web-profesional"
                    className="rounded-xl bg-brand px-7 py-4 text-center font-bold text-white"
                  >
                    Empezar mi proyecto
                  </Link>

                  <a
                    href="https://wa.me/543442557837"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-slate-200 bg-white px-7 py-4 text-center font-bold"
                  >
                    Hablar por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}