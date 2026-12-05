export function getCoursePriceInCents(price: number | null | undefined): number | null {
    if (typeof price !== "number") return null;

    const cents = Math.round(price * 100);
    return Number.isSafeInteger(cents) && (price === 0 || cents > 0) ? cents : null;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCoursePrice(cents: number): string {
    return cents === 0 ? "Free" : usd.format(cents / 100);
}
