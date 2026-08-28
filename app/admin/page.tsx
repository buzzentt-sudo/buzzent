'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import {
  LogOut,
  RefreshCw,
  Settings,
  CheckCircle2,
  X,
  CircleDollarSign,
} from 'lucide-react';
import { money } from '@/lib/services';

const states = [
  'Nuevo',
  'En desarrollo',
  'Página terminada',
  'Saldo pendiente',
  'Pagado',
  'Entregado',
];

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [projects, setProjects] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  const [editing, setEditing] = useState<any>(null);

  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDeposit, setNewDeposit] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmingDeposit, setConfirmingDeposit] = useState<string | null>(
    null
  );

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  function getClient() {
    const client = supabase();

    if (!client) {
      throw new Error(
        'Supabase no está configurado. Revisá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.'
      );
    }

    return client;
  }

  const loadData = useCallback(async () => {
    try {
      const client = getClient();

      setLoading(true);
      setErrorMessage('');

      const [projectsResponse, servicesResponse] = await Promise.all([
        client
          .from('proyectos')
          .select('*, servicios(nombre)')
          .order('created_at', {
            ascending: false,
          }),

        client
          .from('servicios')
          .select('*')
          .order('created_at', {
            ascending: true,
          }),
      ]);

      if (projectsResponse.error) {
        console.error(
          'Error cargando proyectos:',
          projectsResponse.error
        );

        setErrorMessage(
          `Error cargando proyectos: ${projectsResponse.error.message}`
        );
      } else {
        setProjects(projectsResponse.data || []);
      }

      if (servicesResponse.error) {
        console.error(
          'Error cargando servicios:',
          servicesResponse.error
        );

        setErrorMessage(
          `Error cargando servicios: ${servicesResponse.error.message}`
        );
      } else {
        setServices(servicesResponse.data || []);
      }
    } catch (error: any) {
      console.error(error);

      setErrorMessage(
        error?.message || 'No se pudieron cargar los datos.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const client = getClient();

        const {
          data: { session: currentSession },
        } = await client.auth.getSession();

        if (!mounted) return;

        setSession(currentSession);

        if (currentSession) {
          await loadData();
        }
      } catch (error: any) {
        console.error(error);

        if (mounted) {
          setErrorMessage(
            error?.message || 'No se pudo comprobar la sesión.'
          );
        }
      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [loadData]);

  async function login() {
    try {
      const client = getClient();

      if (!email.trim() || !password) {
        alert('Completá el email y la contraseña.');
        return;
      }

      setLoading(true);
      setErrorMessage('');

      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      setSession(data.session);
      setPassword('');

      await loadData();
    } catch (error: any) {
      console.error(error);

      alert(
        error?.message || 'No se pudo iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      const client = getClient();

      await client.auth.signOut();

      setSession(null);
      setProjects([]);
      setServices([]);

      setMessage('');
      setErrorMessage('');
    } catch (error: any) {
      console.error(error);
    }
  }

  /*
   * CONFIRMAR SEÑA
   *
   * El proyecto entra como "Nuevo".
   * Nosotros verificamos manualmente que la seña
   * haya sido recibida y recién ahí pasa a
   * "En desarrollo".
   */
  async function confirmDeposit(project: any) {
    const confirmed = window.confirm(
      `¿Confirmás que recibiste la seña de ${money(
        project.sena || 0
      )} de ${project.cliente_nombre || 'este cliente'}?`
    );

    if (!confirmed) return;

    try {
      const client = getClient();

      setConfirmingDeposit(project.id);
      setMessage('');
      setErrorMessage('');

      const oldProjects = [...projects];

      // Actualización optimista
      setProjects((current) =>
        current.map((item) =>
          item.id === project.id
            ? {
                ...item,
                estado: 'En desarrollo',
              }
            : item
        )
      );

      const { error } = await client
        .from('proyectos')
        .update({
          estado: 'En desarrollo',
        })
        .eq('id', project.id);

      if (error) {
        console.error(
          'Error confirmando seña:',
          error
        );

        setProjects(oldProjects);

        setErrorMessage(
          `No se pudo confirmar la seña: ${error.message}`
        );

        return;
      }

      setMessage(
        `Seña confirmada correctamente. ${project.cliente_nombre || 'El proyecto'} ya está en desarrollo.`
      );
    } catch (error: any) {
      console.error(error);

      setErrorMessage(
        error?.message ||
          'No se pudo confirmar la seña.'
      );
    } finally {
      setConfirmingDeposit(null);
    }
  }

  async function changeProjectStatus(
    id: string,
    estado: string
  ) {
    try {
      const client = getClient();

      setMessage('');
      setErrorMessage('');

      const oldProjects = [...projects];

      setProjects((current) =>
        current.map((project) =>
          project.id === id
            ? {
                ...project,
                estado,
              }
            : project
        )
      );

      const { error } = await client
        .from('proyectos')
        .update({ estado })
        .eq('id', id);

      if (error) {
        console.error(
          'Error actualizando estado:',
          error
        );

        setProjects(oldProjects);

        setErrorMessage(
          `No se pudo actualizar el estado: ${error.message}`
        );

        return;
      }

      setMessage('Estado actualizado correctamente.');
    } catch (error: any) {
      console.error(error);

      setErrorMessage(
        error?.message ||
          'No se pudo actualizar el estado.'
      );
    }
  }

  async function saveService() {
    try {
      const client = getClient();

      if (!newName.trim()) {
        alert('Ingresá el nombre del servicio.');
        return;
      }

      if (!newSlug.trim()) {
        alert('Ingresá el slug del servicio.');
        return;
      }

      const price = Number(newPrice);
      const deposit = Number(newDeposit);

      if (Number.isNaN(price) || price < 0) {
        alert('Ingresá un precio válido.');
        return;
      }

      if (Number.isNaN(deposit) || deposit < 0) {
        alert('Ingresá una seña válida.');
        return;
      }

      if (deposit > price) {
        alert(
          'La seña no puede ser mayor al precio total.'
        );
        return;
      }

      setSaving(true);
      setMessage('');
      setErrorMessage('');

      /*
       * EDITAR SERVICIO
       */
      if (editing) {
        const payload = {
          nombre: newName.trim(),
          slug: newSlug.trim(),
          descripcion:
            editing.descripcion || 'Servicio Buzzent',
          precio_total: price,
          sena: deposit,
          caracteristicas:
            editing.caracteristicas || [],
          activo: editing.activo !== false,
        };

        const { error } = await client
          .from('servicios')
          .update(payload)
          .eq('id', editing.id);

        if (error) {
          console.error(
            'Error actualizando servicio:',
            error
          );

          setErrorMessage(
            `No se pudo actualizar el servicio: ${error.message}`
          );

          return;
        }

        setServices((current) =>
          current.map((service) =>
            service.id === editing.id
              ? {
                  ...service,
                  ...payload,
                }
              : service
          )
        );

        setMessage(
          'Servicio actualizado correctamente.'
        );

        clearForm();

        return;
      }

      /*
       * CREAR SERVICIO
       */
      const payload = {
        id: crypto.randomUUID(),
        nombre: newName.trim(),
        slug: newSlug.trim(),
        descripcion: 'Servicio Buzzent',
        precio_total: price,
        sena: deposit,
        caracteristicas: [],
        activo: true,
      };

      const { error } = await client
        .from('servicios')
        .insert(payload);

      if (error) {
        console.error(
          'Error creando servicio:',
          error
        );

        setErrorMessage(
          `No se pudo crear el servicio: ${error.message}`
        );

        return;
      }

      setServices((current) => [
        ...current,
        payload,
      ]);

      setMessage(
        'Servicio creado correctamente.'
      );

      clearForm();
    } catch (error: any) {
      console.error(error);

      setErrorMessage(
        error?.message ||
          'Ocurrió un error al guardar el servicio.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeService(id: string) {
    try {
      const client = getClient();

      const confirmed = window.confirm(
        '¿Seguro que querés eliminar este servicio?'
      );

      if (!confirmed) return;

      setMessage('');
      setErrorMessage('');

      const oldServices = [...services];

      setServices((current) =>
        current.filter(
          (service) => service.id !== id
        )
      );

      const { error } = await client
        .from('servicios')
        .update({
          activo: false,
        })
        .eq('id', id);

      if (error) {
        console.error(
          'Error eliminando servicio:',
          error
        );

        setServices(oldServices);

        setErrorMessage(
          `No se pudo eliminar el servicio: ${error.message}`
        );

        return;
      }

      setMessage(
        'Servicio eliminado correctamente.'
      );
    } catch (error: any) {
      console.error(error);

      setErrorMessage(
        error?.message ||
          'No se pudo eliminar el servicio.'
      );
    }
  }

  function editService(service: any) {
    setEditing(service);

    setNewName(service.nombre || '');
    setNewSlug(service.slug || '');
    setNewPrice(
      String(service.precio_total ?? '')
    );
    setNewDeposit(
      String(service.sena ?? '')
    );

    setMessage('');
    setErrorMessage('');

    setTimeout(() => {
      document
        .getElementById('form-servicio')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
    }, 50);
  }

  function clearForm() {
    setEditing(null);
    setNewName('');
    setNewSlug('');
    setNewPrice('');
    setNewDeposit('');
  }

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-soft">
        <div className="text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-brand"
          />

          <p className="mt-4 text-sm text-slate-500">
            Cargando panel...
          </p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-soft px-4 py-12">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-bz">
          <div className="text-xs font-bold tracking-[.2em] text-brand">
            BUZZENT / ADMIN
          </div>

          <h1 className="mt-3 text-3xl font-bold">
            Panel privado
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Acceso exclusivo para el equipo.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              login();
            }}
            className="mt-7 grid gap-4"
          >
            <input
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Email"
              type="email"
              autoComplete="email"
              className="rounded-xl border p-3 outline-none transition focus:border-brand"
            />

            <input
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Contraseña"
              type="password"
              autoComplete="current-password"
              className="rounded-xl border p-3 outline-none transition focus:border-brand"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-brand p-3 font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? 'Ingresando...'
                : 'Ingresar'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const activeServices = services.filter(
    (service) => service.activo !== false
  );

  return (
    <main className="min-h-screen bg-soft">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <b>Buzzent</b>

            <span className="ml-3 text-xs text-slate-400">
              ADMIN
            </span>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm transition hover:text-brand"
          >
            <LogOut size={16} />
            Salir
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Proyectos
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Gestioná entregas, pagos y servicios.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={
                loading ? 'animate-spin' : ''
              }
            />

            {loading
              ? 'Actualizando...'
              : 'Actualizar'}
          </button>
        </div>

        {message && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={17} />

            <span>{message}</span>

            <button
              onClick={() => setMessage('')}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="font-bold">
              Ocurrió un error
            </div>

            <div className="mt-1">
              {errorMessage}
            </div>
          </div>
        )}

        <section>
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Cliente</th>
                  <th>Negocio</th>
                  <th>Servicio</th>
                  <th>Total</th>
                  <th>Seña</th>
                  <th>Saldo</th>
                  <th>Estado</th>
                  <th>Pago inicial</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => {
                  const depositConfirmed =
                    project.estado !== 'Nuevo';

                  const confirming =
                    confirmingDeposit === project.id;

                  return (
                    <tr
                      key={project.id}
                      className="border-t transition hover:bg-slate-50"
                    >
                      <td className="p-4">
                        <Link
                          href={`/admin/proyecto/${project.id}`}
                          className="font-semibold text-brand hover:underline"
                        >
                          {project.cliente_nombre ||
                            'Sin nombre'}
                        </Link>

                        <div className="text-xs text-slate-400">
                          {project.email || '—'}
                        </div>
                      </td>

                      <td>
                        {project.negocio_nombre ||
                          '—'}
                      </td>

                      <td>
                        {project.servicios?.nombre ||
                          '—'}
                      </td>

                      <td>
                        {money(
                          project.precio_total || 0
                        )}
                      </td>

                      <td>
                        {money(project.sena || 0)}
                      </td>

                      <td>
                        {money(project.saldo || 0)}
                      </td>

                      <td>
                        <select
                          value={
                            project.estado ||
                            'Nuevo'
                          }
                          onChange={(event) =>
                            changeProjectStatus(
                              project.id,
                              event.target.value
                            )
                          }
                          className="rounded-lg border bg-white p-2 text-xs outline-none transition focus:border-brand"
                        >
                          {states.map((state) => (
                            <option
                              key={state}
                              value={state}
                            >
                              {state}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="pr-4">
                        {depositConfirmed ? (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                            <CheckCircle2
                              size={15}
                            />
                            Seña confirmada
                          </div>
                        ) : (
                          <button
                            onClick={() =>
                              confirmDeposit(
                                project
                              )
                            }
                            disabled={confirming}
                            className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CircleDollarSign
                              size={15}
                            />

                            {confirming
                              ? 'Confirmando...'
                              : 'Confirmar seña'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!projects.length && (
              <div className="p-10 text-center text-slate-500">
                No hay proyectos todavía.
              </div>
            )}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border bg-white p-6">
          <div className="flex items-center gap-2">
            <Settings size={18} />

            <h2 className="font-bold">
              Servicios
            </h2>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Administrá los servicios y precios que
            aparecen en la web.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {activeServices.map((service) => (
              <div
                key={service.id}
                className="rounded-xl border p-4 transition hover:border-slate-300"
              >
                <div className="font-bold">
                  {service.nombre}
                </div>

                <div className="mt-1 text-sm text-slate-500">
                  {money(
                    service.precio_total || 0
                  )}{' '}
                  · seña{' '}
                  {money(service.sena || 0)}
                </div>

                <div className="mt-3 flex gap-3">
                  <button
                    onClick={() =>
                      editService(service)
                    }
                    className="text-xs font-bold text-brand hover:underline"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() =>
                      removeService(service.id)
                    }
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            {!activeServices.length && (
              <div className="rounded-xl border border-dashed p-6 text-sm text-slate-500 md:col-span-3">
                No hay servicios activos.
              </div>
            )}
          </div>

          <div
            id="form-servicio"
            className="mt-6 rounded-xl border p-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="font-bold">
                {editing
                  ? 'Editar servicio'
                  : 'Agregar servicio'}
              </div>

              {editing && (
                <button
                  onClick={clearForm}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-black"
                >
                  <X size={14} />
                  Cancelar
                </button>
              )}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={newName}
                onChange={(event) =>
                  setNewName(event.target.value)
                }
                placeholder="Nombre"
                className="rounded-lg border p-2 outline-none transition focus:border-brand"
              />

              <input
                value={newSlug}
                onChange={(event) =>
                  setNewSlug(event.target.value)
                }
                placeholder="slug"
                className="rounded-lg border p-2 outline-none transition focus:border-brand"
              />

              <input
                value={newPrice}
                onChange={(event) =>
                  setNewPrice(event.target.value)
                }
                placeholder="Precio"
                type="number"
                min="0"
                className="rounded-lg border p-2 outline-none transition focus:border-brand"
              />

              <input
                value={newDeposit}
                onChange={(event) =>
                  setNewDeposit(event.target.value)
                }
                placeholder="Seña"
                type="number"
                min="0"
                className="rounded-lg border p-2 outline-none transition focus:border-brand"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={saveService}
                disabled={saving}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Guardando...'
                  : editing
                    ? 'Guardar cambios'
                    : 'Agregar servicio'}
              </button>

              {editing && (
                <button
                  onClick={clearForm}
                  disabled={saving}
                  className="rounded-lg border px-4 py-2 text-sm font-bold transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}