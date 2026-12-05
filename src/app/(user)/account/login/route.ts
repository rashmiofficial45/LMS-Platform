import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { userId, redirectToSignIn } = await auth();
  const origin = request.nextUrl.origin;
  const referrerHeader = request.headers.get("referer");
  const referrer = referrerHeader && URL.canParse(referrerHeader) ? new URL(referrerHeader) : null;
  const destination = referrer?.origin === origin && referrer.pathname !== request.nextUrl.pathname
    ? referrer
    : new URL("/", origin);

  destination.username = "";
  destination.password = "";

  if (userId) {
    redirect(destination.toString());
  }

  return redirectToSignIn({ returnBackUrl: destination.toString() });
}
