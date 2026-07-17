import { NextRequest, NextResponse } from "next/server";
import { stripe, PLAN_CREDITS, PLAN_STORAGE_BYTES } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook signature verification failed: ${err.message}` }, { status: 400 });
  }

  const supabase = createServiceClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan ?? "creator";
      if (userId) {
        await supabase
          .from("profiles")
          .update({
            subscription_tier: plan,
            ai_credits_remaining: PLAN_CREDITS[plan] ?? 20,
            ai_credits_total: PLAN_CREDITS[plan] ?? 20,
            storage_limit_bytes: PLAN_STORAGE_BYTES[plan] ?? PLAN_STORAGE_BYTES.free,
          })
          .eq("id", userId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      if (userId) {
        await supabase
          .from("profiles")
          .update({
            subscription_tier: "free",
            ai_credits_total: PLAN_CREDITS.free,
            storage_limit_bytes: PLAN_STORAGE_BYTES.free,
          })
          .eq("id", userId);
      }
      break;
    }

    case "invoice.payment_succeeded": {
      // Monthly credit refresh: look up the customer's plan and reset ai_credits_remaining
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, subscription_tier")
        .eq("stripe_customer_id", customerId)
        .single();
      if (profile) {
        await supabase
          .from("profiles")
          .update({ ai_credits_remaining: PLAN_CREDITS[profile.subscription_tier] ?? 20 })
          .eq("id", profile.id);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
