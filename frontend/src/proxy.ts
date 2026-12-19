import { NextRequest, NextResponse } from "next/server";

/**
 * Case-sensitive 301 redirect from legacy /Neepank-toolbox to canonical /neepank-toolbox.
 * Using strict pathname equality avoids Next.js config redirect case-insensitivity loops.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/Neepank-toolbox") {
    const url = request.nextUrl.clone();
    url.pathname = "/neepank-toolbox";
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/Neepank-toolbox"],
};
