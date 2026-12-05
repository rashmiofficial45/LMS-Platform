import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Header from "@/components/Header";
import { SanityLive } from "@/sanity/lib/live";

export const metadata: Metadata = {
  title: "WeHub",
  description: "Online courses for creators, educators, and learners.",
};

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  const signedIn = !!userId;
  const content = (
    <>
      <div className="flex min-h-screen flex-col">
        <Header signedIn={signedIn} />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      </div>
      <SanityLive />
    </>
  );

  return signedIn ? <ClerkProvider>{content}</ClerkProvider> : content;
}
