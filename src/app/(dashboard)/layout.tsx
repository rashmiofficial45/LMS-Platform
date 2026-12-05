import type { Metadata } from "next";
import { SanityLive } from "@/sanity/lib/live";

export const metadata: Metadata = {
    title: "Classroom | WeHub",
    description: "Continue your courses and track your lesson progress on WeHub.",
};

export default function UserLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            {children}
            <SanityLive />
        </>
    );
}
