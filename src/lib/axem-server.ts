import { z } from "zod";
import { AXEM_EMAIL, analyzeDiagnostic, type Answers } from "./diagnostic";

const DiagnosticSubmissionSchema = z.object({
  nom: z.string().min(1).max(120),
  entreprise: z.string().min(1).max(120),
  email: z.string().email().max(255),
  tel: z.string().max(40).optional().default(""),
  modeConversion: z.enum(["synthese", "rdv"]),
  date: z.string().max(30).optional().default(""),
  creneau: z.string().max(30).optional().default(""),
  canal: z.string().max(40).optional().default(""),
  besoin: z.string().max(2000).optional().default(""),
  packName: z.string().min(1).max(80),
  roiPourcent: z.number().finite().nullable().optional().default(null),
  economieRealiste: z.number().finite(),
  heuresAnnuelles: z.number().finite(),
  summaryText: z.string().min(1).max(20000),
  answers: z.record(z.string(), z.unknown()).optional(),
  pdfBase64: z.string().max(2_000_000).optional(),
  pdfFilename: z.string().max(180).optional(),
});

const SupportSubmissionSchema = z.object({
  nom: z.string().min(1).max(120),
  email: z.string().email().max(255),
  sujet: z.string().min(1).max(180),
  priorite: z.enum(["Basse", "Normale", "Urgente"]),
  message: z.string().min(1).max(4000),
});

function makeId(prefix: string) {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}

function readEnv(env: unknown, key: string): string | undefined {
  if (env && typeof env === "object" && key in env) {
    const val = (env as Record<string, unknown>)[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  if (typeof process !== "undefined" && process.env?.[key]?.trim()) {
    return process.env[key]!.trim();
  }
  return undefined;
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

async function forwardWebhook(url: string, payload: unknown): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sendViaResend(apiKey: string, fromEmail: string, payload: z.infer<typeof DiagnosticSubmissionSchema>, referenceId: string): Promise<boolean> {
  try {
    const body: Record<string, unknown> = {
      from: fromEmail,
      to: [AXEM_EMAIL],
      reply_to: payload.email,
      subject: `[Diagnostic ${referenceId}] ${payload.entreprise} - ${payload.packName}`,
      text: payload.summaryText,
    };
    if (payload.pdfBase64 && payload.pdfFilename) {
      body["attachments"] = [
        {
          filename: payload.pdfFilename,
          content: payload.pdfBase64,
        },
      ];
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Handles custom AXEM API routes (/api/diagnostic, /api/support); returns null for all other requests. */
export async function handleAxemApiRequest(request: Request, env: unknown): Promise<Response | null> {
  const url = new URL(request.url);
  if (request.method !== "POST") return null;

  if (url.pathname === "/api/diagnostic") {
    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "JSON invalide." }, 400);
    }
    const parsed = DiagnosticSubmissionSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonResponse({ ok: false, error: "Données du diagnostic incomplètes ou invalides." }, 400);
    }

    const data = parsed.data;
    // Recalcul côté serveur lorsque la structure Answers complète est fournie
    const serverReport = data.answers ? analyzeDiagnostic(data.answers as unknown as Answers) : null;
    const referenceId = makeId("AXEM");
    const resendKey = readEnv(env, "RESEND_API_KEY");
    const fromEmail = readEnv(env, "AXEM_FROM_EMAIL") ?? "AXEM Diagnostic <onboarding@resend.dev>";
    const webhookUrl = readEnv(env, "AXEM_CRM_WEBHOOK_URL");

    const emailSent = resendKey ? await sendViaResend(resendKey, fromEmail, data, referenceId) : false;
    const webhookForwarded = webhookUrl
      ? await forwardWebhook(webhookUrl, {
          type: "diagnostic",
          referenceId,
          createdAt: new Date().toISOString(),
          ...data,
          serverComputedHours: serverReport?.impact.heuresAnnuelles,
          serverComputedPack: serverReport?.pack.name,
        })
      : false;

    console.info(
      `[AXEM Diagnostic] ${referenceId} | ${data.entreprise} (${data.email}) | ${serverReport?.pack.name ?? data.packName} | ROI ${data.roiPourcent ?? "NC"} | emailSent=${emailSent} | webhook=${webhookForwarded}`,
    );

    return jsonResponse({
      ok: true,
      referenceId,
      destinationEmail: AXEM_EMAIL,
      emailSent,
      webhookForwarded,
      serverReport,
      transmittedVia: emailSent ? "email_api" : webhookForwarded ? "crm_webhook" : "server_recorded",
    });
  }

  if (url.pathname === "/api/support") {
    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "JSON invalide." }, 400);
    }
    const parsed = SupportSubmissionSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonResponse({ ok: false, error: "Données de demande support invalides." }, 400);
    }
    const data = parsed.data;
    const ticketId = makeId("TCK");
    const webhookUrl = readEnv(env, "AXEM_CRM_WEBHOOK_URL");
    const webhookForwarded = webhookUrl
      ? await forwardWebhook(webhookUrl, { type: "support_ticket", ticketId, createdAt: new Date().toISOString(), ...data })
      : false;

    console.info(`[AXEM Support] ${ticketId} | ${data.priorite} | ${data.email} | ${data.sujet} | webhook=${webhookForwarded}`);

    return jsonResponse({
      ok: true,
      ticketId,
      createdAt: new Date().toISOString(),
      webhookForwarded,
    });
  }

  return null;
}
