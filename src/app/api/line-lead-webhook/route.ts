import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * Webhook for the lead bot (the LINE channel that receives lead-form notifications).
 * Its only job is setup: when the bot joins a group, or someone types "id", it replies
 * with the group or user id to put in LINE_LEAD_TARGET_ID.
 *
 * Needs LINE_LEAD_CHANNEL_SECRET (to verify LINE's signature) and
 * LINE_LEAD_CHANNEL_ACCESS_TOKEN (to reply). The report bot keeps /api/line-webhook.
 */

const env = (name: string) => (process.env[name] ?? "").trim().replace(/^['"]|['"]$/g, "");

type LineSource = { type?: string; userId?: string; groupId?: string; roomId?: string };
type LineEvent = {
  type?: string;
  replyToken?: string;
  source?: LineSource;
  message?: { type?: string; text?: string };
};

function signatureValid(body: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(body).digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64");
  } catch {
    return false;
  }
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

function targetId(source: LineSource | undefined): string | null {
  return source?.groupId || source?.roomId || source?.userId || null;
}

function idMessage(source: LineSource | undefined): string {
  const id = targetId(source);
  if (!id) return "หา ID ของแชตนี้ไม่เจอ";
  const where = source?.groupId ? "กลุ่มนี้" : source?.roomId ? "ห้องนี้" : "บัญชีของคุณ";
  return `ID ของ${where} สำหรับใส่ LINE_LEAD_TARGET_ID ใน Vercel:\n\n${id}`;
}

async function reply(replyToken: string, text: string, token: string): Promise<void> {
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ replyToken, messages: [{ type: "text", text }] }),
  });
  if (!res.ok) console.error("[line-lead-webhook] reply failed", res.status, await res.text());
}

export async function POST(req: NextRequest) {
  const secret = env("LINE_LEAD_CHANNEL_SECRET");
  const token = env("LINE_LEAD_CHANNEL_ACCESS_TOKEN");
  if (!secret || !token) {
    return NextResponse.json({ error: "Lead bot is not configured" }, { status: 503 });
  }

  const body = await req.text();
  if (!signatureValid(body, req.headers.get("x-line-signature") ?? "", secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let events: LineEvent[] = [];
  try {
    events = (JSON.parse(body) as { events?: LineEvent[] }).events ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  for (const event of events) {
    if (!event.replyToken) continue;
    const askedForId =
      event.type === "message" &&
      event.message?.type === "text" &&
      /^\s*\/?id\s*$/i.test(event.message.text ?? "");
    if (event.type === "join" || askedForId) {
      await reply(event.replyToken, idMessage(event.source), token);
    }
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    configured: Boolean(env("LINE_LEAD_CHANNEL_SECRET") && env("LINE_LEAD_CHANNEL_ACCESS_TOKEN")),
  });
}
