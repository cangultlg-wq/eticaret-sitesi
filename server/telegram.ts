/**
 * Telegram Bot Notification Helper
 * Sends messages to Telegram when orders are created or updated
 */

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_USER_ID = process.env.TELEGRAM_USER_ID;
const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

export async function sendTelegramNotification(message: string): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_USER_ID) {
    console.warn("[Telegram] Credentials not configured");
    return false;
  }

  try {
    const response = await fetch(`${TELEGRAM_API_URL}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_USER_ID,
        text: message,
        parse_mode: "HTML",
      }),
    });

    if (!response.ok) {
      console.error("[Telegram] API error:", response.statusText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Telegram] Failed to send notification:", error);
    return false;
  }
}

export function formatOrderNotification(order: {
  id: number;
  userId: number;
  totalAmount: string;
  createdAt: Date;
  customerUsername?: string;
  customerEmail?: string;
}): string {
  const formattedDate = new Date(order.createdAt).toLocaleString("tr-TR");
  return `
📦 <b>YENİ SİPARİŞ GELDİ!</b>

<b>Sipariş No:</b> #${order.id}
<b>Müşteri Adı:</b> ${order.customerUsername || "Bilinmiyor"}
<b>Müşteri Email:</b> ${order.customerEmail || "Bilinmiyor"}
<b>Müşteri ID:</b> ${order.userId}
<b>Tutar:</b> $${parseFloat(order.totalAmount).toFixed(2)}
<b>Tarih:</b> ${formattedDate}

<i>Admin panelinden işlem yapabilirsin</i>
  `.trim();
}
