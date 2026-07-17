import "server-only";
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-06-20",
});

export const PLAN_PRICE_IDS = {
  creator: { monthly: process.env.STRIPE_PRICE_ID_PRO_MONTHLY, yearly: process.env.STRIPE_PRICE_ID_PRO_YEARLY },
  pro: { monthly: process.env.STRIPE_PRICE_ID_PRO_MONTHLY, yearly: process.env.STRIPE_PRICE_ID_PRO_YEARLY },
  studio: { monthly: process.env.STRIPE_PRICE_ID_STUDIO_MONTHLY, yearly: process.env.STRIPE_PRICE_ID_STUDIO_MONTHLY },
} as const;

export const PLAN_CREDITS: Record<string, number> = {
  free: 20,
  creator: 150,
  pro: 500,
  studio: 999999,
};

export const PLAN_STORAGE_BYTES: Record<string, number> = {
  free: 2 * 1024 ** 3,
  creator: 25 * 1024 ** 3,
  pro: 100 * 1024 ** 3,
  studio: 500 * 1024 ** 3,
};
