import type Stripe from "stripe";

export function getStripeCheckoutUrl(session: Pick<Stripe.Checkout.Session, "id" | "livemode" | "url">) {
  const { id, livemode, url } = session;
  if (!url || livemode || !id.startsWith("cs_test_") || !URL.canParse(url)) return url;

  const checkout = new URL(url);
  if (
    checkout.origin !== "https://checkout.stripe.com" ||
    checkout.username ||
    checkout.password ||
    checkout.pathname !== `/g/pay/${id}`
  ) {
    return url;
  }

  // Stripe's /g/pay/ page loaded without payment fields for this Sandbox.
  // The /c/pay/ page renders the same session with the original signed fragment.
  checkout.pathname = `/c/pay/${id}`;
  return checkout.href;
}
