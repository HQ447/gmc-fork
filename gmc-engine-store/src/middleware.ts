import { NextRequest, NextResponse } from "next/server";

// Windows and several deployment filesystems cannot store case-only filename
// aliases. Rewrite the pack's uppercase URL aliases to their identical lowercase
// public files while keeping each requested URL available without a redirect.
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const alias = pathname === "/AI.txt" ? "/ai.txt" : pathname === "/LLM.txt" ? "/llm.txt" : null;
  if (!alias) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = alias;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/AI.txt", "/LLM.txt"] };
