/**
 * Limite de requisições em memória, por isolate do Worker. Reinicia a cada
 * cold start/deploy e não é compartilhado entre isolates — é um freio contra
 * rajadas de abuso (bot, retry em loop, um usuário/sessão específico), não um
 * limite de segurança rígido. Suficiente para o risco real destas rotas
 * (comunidade, ouvidoria, uploads, tutor); um limite durável (D1 ou KV)
 * exigiria migração/provisionamento novo — ver docs/PLANO-DE-ACAO.md item D.2.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Guarda simples contra o Map crescer sem limite se muitas chaves distintas
// aparecerem (IPs diferentes, por exemplo). Não é exato, só evita vazamento.
const MAX_TRACKED_KEYS = 5_000;

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    if (buckets.size >= MAX_TRACKED_KEYS) buckets.clear();
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (existing.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function requestIp(request: Request) {
  return request.headers.get("cf-connecting-ip") || "ip-desconhecido";
}

/** Chave combinando rota + quem está pedindo (sessão quando logado, senão IP). */
export function rateLimitKey(route: string, request: Request, identityId?: string | null) {
  return `${route}:${identityId || requestIp(request)}`;
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return Response.json(
    { error: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." },
    { status: 429, headers: { "retry-after": String(retryAfterSeconds) } },
  );
}
