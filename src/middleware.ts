import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Este middleware atualmente não executa nenhuma lógica de bloqueio.
// Todo o tráfego é permitido.
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  /*
   * Corresponde a todas as rotas de requisição, exceto as que começam com:
   * - api (rotas de API)
   * - _next/static (arquivos estáticos)
   * - _next/image (otimização de imagem)
   * - favicon.ico (ícone de favoritos)
   */
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};
