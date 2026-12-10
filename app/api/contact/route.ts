// app/api/contact/route.ts
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { MAIL_FROM } from '@/lib/email';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MAX = 600;
const CONTACT_TO = process.env.CONTACT_TO_EMAIL || 'jgutierrez@jacana-dev.com';

// Límite simple por IP (en memoria): frena abuso/spam sin dependencias. Se reinicia con cada deploy.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
    if (recent.length >= RATE_MAX) {
        hits.set(ip, recent);
        return true;
    }
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) {
        for (const [k, v] of hits) if (v.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(k);
    }
    return false;
}

const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function POST(req: Request) {
    let body: Record<string, unknown>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
    }

    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
    if (rateLimited(ip)) {
        return NextResponse.json({ error: 'Has enviado varios mensajes seguidos. Espera unos minutos o escríbenos por WhatsApp.' }, { status: 429 });
    }

    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const company = String(body.company ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const service = String(body.service ?? '').trim();
    const budget = String(body.budget ?? '').trim();
    const message = String(body.message ?? '').trim();
    // Honeypot: campo oculto en el form que un humano nunca llena.
    const website = String(body.website ?? '').trim();

    if (website) {
        // No delatamos el honeypot: respondemos como si todo hubiera salido bien.
        return NextResponse.json({ ok: true });
    }

    if (!name || !email || !message) {
        return NextResponse.json({ error: 'Nombre, email y mensaje son requeridos.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: 'El email no es válido.' }, { status: 400 });
    }
    if (message.length > MESSAGE_MAX) {
        return NextResponse.json({ error: `El mensaje no puede superar ${MESSAGE_MAX} caracteres.` }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
        console.error('[api/contact] Falta RESEND_API_KEY en el entorno.');
        return NextResponse.json({ error: 'El servicio de email no está configurado.' }, { status: 500 });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const rows: [string, string][] = [
        ['Nombre', name],
        ['Email', email],
        ['Empresa', company || '—'],
        ['Teléfono', phone || '—'],
        ['Servicio de interés', service || '—'],
        ['Presupuesto estimado', budget || '—'],
    ];

    try {
        // Resend NO lanza excepción ante un rechazo: devuelve { error }
        const text = [
            'Nuevo mensaje desde el formulario de contacto de jacana-dev.com',
            '',
            ...rows.map(([label, value]) => `${label}: ${value}`),
            '',
            'Mensaje:',
            message,
            '',
            `Responde a este correo para escribirle a ${name} (${email}).`,
        ].join('\n');

        const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nuevo contacto</title></head>
<body style="margin:0;padding:24px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2933;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e1e4e8;border-radius:8px;">
    <tr><td style="padding:24px 28px;">
      <h2 style="margin:0 0 16px 0;font-size:18px;font-weight:600;color:#1f2933;">Nuevo mensaje desde jacana-dev.com</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
        ${rows.map(([label, value]) => `<tr>
          <td style="padding:6px 16px 6px 0;color:#6b7785;font-size:13px;vertical-align:top;white-space:nowrap;">${label}</td>
          <td style="padding:6px 0;color:#1f2933;font-size:14px;">${escapeHtml(value)}</td>
        </tr>`).join('')}
      </table>
      <p style="margin:0 0 6px 0;color:#6b7785;font-size:13px;">Mensaje</p>
      <p style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</p>
    </td></tr>
  </table>
</body>
</html>`;

        const { error } = await resend.emails.send({
            from: MAIL_FROM,
            to: CONTACT_TO,
            replyTo: email,
            subject: `Nuevo contacto de ${name}${service ? ` - ${service}` : ''}`.replace(/[\r\n]+/g, ' '),
            html,
            text,
        });
        if (error) throw new Error(`${error.name ?? 'resend'}: ${error.message}`);

        // Confirmación al visitante: estándar de las grandes empresas. Si falla, no afecta al envío principal.
        try {
            const firstName = name.split(/\s+/)[0];
            const ack = await resend.emails.send({
                from: MAIL_FROM,
                to: email,
                replyTo: CONTACT_TO,
                subject: 'Recibimos tu mensaje - Jacana Dev',
                text: [
                    `Hola ${firstName},`,
                    '',
                    'Gracias por escribirnos. Recibimos tu mensaje y te responderemos en menos de 1 día hábil (Lun-Vie 9:00-18:00, hora de Costa Rica).',
                    '',
                    'Si es urgente, escríbenos por WhatsApp: https://wa.me/50687905876',
                    '',
                    'Jacana Dev',
                    'jacana-dev.com',
                ].join('\n'),
                html: `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Recibimos tu mensaje</title></head>
<body style="margin:0;padding:24px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2933;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e1e4e8;border-radius:8px;">
    <tr><td style="padding:28px;">
      <p style="margin:0 0 12px 0;font-size:16px;">Hola ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;">Gracias por escribirnos. Recibimos tu mensaje y te responderemos en <strong>menos de 1 día hábil</strong> (Lun–Vie 9:00–18:00, hora de Costa Rica).</p>
      <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;">Si es urgente, escríbenos por <a href="https://wa.me/50687905876" style="color:#4a6b00;">WhatsApp</a>.</p>
      <p style="margin:0;font-size:13px;color:#6b7785;">Jacana Dev · <a href="https://jacana-dev.com" style="color:#6b7785;">jacana-dev.com</a></p>
    </td></tr>
  </table>
</body></html>`,
            });
            if (ack.error) console.error('[api/contact] No se pudo enviar la confirmación al visitante:', ack.error.message);
        } catch (ackErr) {
            console.error('[api/contact] Error en la confirmación al visitante:', ackErr);
        }
    } catch (err) {
        console.error('[api/contact] Error enviando email con Resend:', err);
        return NextResponse.json({ error: 'No se pudo enviar el mensaje. Intenta de nuevo en unos minutos.' }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
}
