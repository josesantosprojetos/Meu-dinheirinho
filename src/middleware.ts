
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// As rotas que devem permanecer públicas
const PUBLIC_ROUTES = ['/login', '/signup', '/access-denied'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permite o acesso a rotas públicas
  if (PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Permite o acesso a arquivos estáticos e de imagem
  if (pathname.startsWith('/_next/') || pathname.includes('.')) {
    return NextResponse.next();
  }
  
  // Verifica a presença de um cabeçalho customizado para requisições internas da WebView
  // Este cabeçalho deve ser adicionado pelo seu app nativo.
  const internalHeader = request.headers.get('X-Internal-Request');

  if (internalHeader === 'your-secret-value') { // O valor 'your-secret-value' deve ser trocado por um segredo real
    return NextResponse.next();
  }

  // Se não for uma rota pública e não tiver o cabeçalho, redireciona para acesso negado
  const url = request.nextUrl.clone();
  url.pathname = '/access-denied';
  return NextResponse.redirect(url);
}

// Configuração para definir quais rotas o middleware deve observar
export const config = {
  matcher: [
    /*
     * Corresponde a todas as rotas de requisição, exceto as que começam com:
     * - api (rotas de API)
     * - _next/static (arquivos estáticos)
     * - _next/image (otimização de imagem)
     * - favicon.ico (ícone de favoritos)
     * Não inclua o /login e /signup aqui, pois queremos que o middleware os veja
     * para depois excluí-los programaticamente.
     */
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|icon-).*)',
  ],
};
