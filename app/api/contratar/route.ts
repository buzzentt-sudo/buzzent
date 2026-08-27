import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getService } from '@/lib/services';

export async function POST(req: Request) {
  try {
    const form = await req.formData();

    const slug = String(form.get('servicio') || '');
    const rawData = String(form.get('data') || '{}');

    let data: Record<string, any>;

    try {
      data = JSON.parse(rawData);
    } catch {
      return NextResponse.json(
        { error: 'Los datos del formulario no son válidos.' },
        { status: 400 }
      );
    }

    const service = getService(slug);

    if (!service) {
      return NextResponse.json(
        { error: 'El servicio seleccionado no existe.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        'Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY'
      );

      return NextResponse.json(
        { error: 'Supabase no está configurado correctamente en el servidor.' },
        { status: 500 }
      );
    }

    /*
     * IMPORTANTE:
     * Este cliente usa SERVICE_ROLE_KEY.
     * Solo se ejecuta en el servidor.
     * NUNCA exponer esta clave al navegador.
     */
    const client = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    /*
     * Crear proyecto
     */
    const { data: project, error: projectError } = await client
      .from('proyectos')
      .insert({
        cliente_nombre: data.nombre || '',
        whatsapp: data.whatsapp || '',
        email: data.email || '',
        negocio_nombre: data.negocio || '',
        servicio_id: service.id,
        precio_total: service.price,
        sena: service.deposit,
        saldo: service.price - service.deposit,
        estado: 'Nuevo',
      })
      .select('id')
      .single();

    if (projectError) {
      console.error('Error creando proyecto:', projectError);

      return NextResponse.json(
        {
          error: `Error creando proyecto: ${projectError.message}`,
        },
        { status: 500 }
      );
    }

    if (!project) {
      return NextResponse.json(
        { error: 'No se pudo crear el proyecto.' },
        { status: 500 }
      );
    }

    /*
     * Guardar respuestas del formulario
     */
    const { error: formError } = await client
      .from('formularios_respuestas')
      .insert({
        proyecto_id: project.id,
        respuestas: data,
      });

    if (formError) {
      console.error(
        'Error guardando respuestas:',
        formError
      );

      /*
       * Si falla el formulario, eliminamos
       * el proyecto que acabamos de crear.
       */
      await client
        .from('proyectos')
        .delete()
        .eq('id', project.id);

      return NextResponse.json(
        {
          error: `Error guardando las respuestas: ${formError.message}`,
        },
        { status: 500 }
      );
    }

    /*
     * Subir logo
     */
    const logo = form.get('logo');

    if (logo instanceof File && logo.size > 0) {
      const safeName = logo.name.replace(
        /[^a-zA-Z0-9._-]/g,
        '-'
      );

      const path =
        `${project.id}/logo-${Date.now()}-${safeName}`;

      const { error: uploadError } = await client.storage
        .from('proyectos')
        .upload(path, logo, {
          upsert: false,
          contentType: logo.type || undefined,
        });

      if (uploadError) {
        console.error(
          'Error subiendo logo:',
          uploadError
        );
      } else {
        const { error: updateError } = await client
          .from('formularios_respuestas')
          .update({
            logo_path: path,
          })
          .eq('proyecto_id', project.id);

        if (updateError) {
          console.error(
            'Error guardando logo_path:',
            updateError
          );
        }
      }
    }

    /*
     * Subir fotografías
     */
    const photos = form.getAll('photos');

    for (const file of photos) {
      if (!(file instanceof File)) continue;
      if (file.size === 0) continue;

      const safeName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        '-'
      );

      const path =
        `${project.id}/fotos/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}-${safeName}`;

      const { error: uploadError } = await client.storage
        .from('proyectos')
        .upload(path, file, {
          upsert: false,
          contentType: file.type || undefined,
        });

      if (uploadError) {
        console.error(
          'Error subiendo fotografía:',
          uploadError
        );
      }
    }

    /*
     * Todo correcto
     */
    return NextResponse.json({
      success: true,
      projectId: project.id,
    });
  } catch (error: any) {
    console.error(
      'Error general en /api/contratar:',
      error
    );

    return NextResponse.json(
      {
        error:
          error?.message ||
          'No se pudo guardar el proyecto.',
      },
      { status: 500 }
    );
  }
}