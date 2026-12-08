import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";
import { supabaseCookieOptions } from "@/lib/supabase/cookie-options";

const PUBLIC_PATHS = ["/login", "/esqueci-senha", "/confirmar-redefinicao"];

// Sites da Vitrine montados de verdade (sem iframe do UberDesigner), servidos
// nesse subdominio da propria agencia. Mesmo projeto Next.js, so troca a
// pasta internamente pra nao colidir com as rotas do portal (admin/financeiro
// etc), que continuam normais em portalwecare.com.br.
const VITRINE_SITES_HOST = "sites.agenciawecare.com.br";

// Paginas publicas por prefixo, abertas mesmo sem sessao, mas que NAO
// redirecionam quem ja esta logado (diferente de PUBLIC_PATHS acima) — ex:
// a vendedora pode abrir o proprio link de demonstracao enquanto logada, pra
// conferir antes de mandar pro cliente.
const PUBLIC_PREFIXES = ["/demo/", "/vitrine-sites/"];

// /redefinir-senha nao entra em PUBLIC_PATHS de proposito: ela so funciona
// com a sessao de recuperacao criada pelo clique em /confirmar-redefinicao
// (ver confirmar-redefinicao/actions.ts). Como PUBLIC_PATHS redireciona
// qualquer usuario JA autenticado (inclusive com sessao de recuperacao) para
// "/", colocar essa rota na lista faz o proprio clique de confirmacao cair
// direto na pagina principal em vez de abrir o formulario de nova senha.

// Checagem otimista de sessao (so le o cookie, sem consultar profiles/role
// no banco) e responsavel por renovar o token do Supabase a cada request.
// A checagem de PAPEL (employee vs admin) fica na Data Access Layer, perto
// dos dados — ver src/lib/data/auth.ts.
export async function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (host === VITRINE_SITES_HOST || host.startsWith(`${VITRINE_SITES_HOST}:`)) {
    const url = request.nextUrl.clone();
    url.pathname = `/vitrine-sites${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPublicPath = PUBLIC_PATHS.includes(pathname);
  const isPublicPrefix = PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));

  if (!user && !isPublicPath && !isPublicPrefix) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isPublicPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // calculadora.html = pagina estatica (assets/ + fonts/) sem auth, de proposito
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|calculadora\\.html|assets/|fonts/|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|pdf)$).*)",
  ],
};
