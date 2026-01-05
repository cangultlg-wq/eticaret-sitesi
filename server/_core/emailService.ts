import { TRPCError } from "@trpc/server";
import { ENV } from "./env";

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

const buildEndpointUrl = (baseUrl: string): string => {
  const normalizedBase = baseUrl.endsWith("/")
    ? baseUrl
    : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendEmail",
    normalizedBase
  ).toString();
};

const validatePayload = (input: EmailPayload): EmailPayload => {
  if (!input.to || !input.to.includes("@")) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Valid email address is required.",
    });
  }
  if (!input.subject || input.subject.trim().length === 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Email subject is required.",
    });
  }
  if (!input.html || input.html.trim().length === 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Email content is required.",
    });
  }

  return input;
};

/**
 * Gönder email kullanıcılara - Manus built-in email servisi kullanarak
 */
export async function sendEmail(
  payload: EmailPayload
): Promise<boolean> {
  const { to, subject, html } = validatePayload(payload);

  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Email service URL is not configured.",
    });
  }

  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Email service API key is not configured.",
    });
  }

  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({ to, subject, html }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Email] Failed to send email to ${to} (${response.status} ${response.statusText})${
          detail ? `: ${detail}` : ""
        }`
      );
      return false;
    }

    console.log(`[Email] Email sent successfully to ${to}`);
    return true;
  } catch (error) {
    console.warn("[Email] Error calling email service:", error);
    return false;
  }
}

/**
 * Email onay linki gönder
 */
export async function sendVerificationEmail(
  email: string,
  name: string,
  verificationToken: string,
  baseUrl: string = "https://jnzpanel.com"
): Promise<boolean> {
  const verificationLink = `${baseUrl}/verify-email?token=${verificationToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1e3a8a; color: white; padding: 20px; text-align: center; border-radius: 5px; }
          .content { padding: 20px; background-color: #f9fafb; border-radius: 5px; margin-top: 20px; }
          .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>JNZ PANEL - Email Doğrulama</h1>
          </div>
          <div class="content">
            <p>Merhaba ${name},</p>
            <p>JNZ PANEL'e hoş geldiniz! Email adresinizi doğrulamak için aşağıdaki linke tıklayın:</p>
            <a href="${verificationLink}" class="button">Email'i Doğrula</a>
            <p>Veya bu linki tarayıcınıza yapıştırın:</p>
            <p style="word-break: break-all; color: #2563eb;">${verificationLink}</p>
            <p style="color: #666; font-size: 14px;">Bu link 24 saat geçerlidir.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 JNZ PANEL. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: "JNZ PANEL - Email Doğrulama",
    html,
  });
}
