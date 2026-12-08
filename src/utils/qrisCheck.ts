export interface QrisCheckResult {
    ok: boolean;      // request succeeded
    paid: boolean;    // payment confirmed
    error?: string;
}

const CHECK_URL = 'https://pgs.andisusanto.my.id/check-payment';

/**
 * Check QRIS payment status via external /check-payment endpoint.
 * `startTime` must be unix seconds. Returns paid=true only when the
 * endpoint reports the matching amount was received after startTime.
 */
export async function checkQrisPayment(
    amount: number,
    startTimeSec: number,
    token: string,
    apiKey: string,
): Promise<QrisCheckResult> {
    if (!token.trim()) return { ok: false, paid: false, error: 'Token kosong' };
    if (!apiKey.trim()) return { ok: false, paid: false, error: 'X-API-Key kosong' };
    try {
        const res = await fetch(CHECK_URL, {
            method: 'POST',
            headers: {
                accept: 'application/json',
                'Content-Type': 'application/json',
                'X-Shopee-Token': token.trim(),
                'X-API-Key': apiKey.trim(),
            },
            body: JSON.stringify({ amount, startTime: startTimeSec }),
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return { ok: false, paid: false, error: `HTTP ${res.status}` };
        const data = await res.json().catch(() => null as any);
        if (!data) return { ok: false, paid: false, error: 'Respons bukan JSON' };
        return { ok: true, paid: data.paid === true };
    } catch (err: any) {
        return { ok: false, paid: false, error: err?.message || 'Gagal cek pembayaran' };
    }
}
