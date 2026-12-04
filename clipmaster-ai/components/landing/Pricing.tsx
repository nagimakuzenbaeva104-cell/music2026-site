"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    monthly: 0,
    description: "Try the workflow on a few videos.",
    features: ["3 uploads per month", "720p exports", "Basic subtitle styles", "Watermark on exports"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Creator",
    monthly: 19,
    description: "For creators posting every week.",
    features: ["30 uploads per month", "1080p exports", "All subtitle styles", "No watermark", "All aspect ratios"],
    cta: "Choose Creator",
    highlighted: true,
  },
  {
    name: "Studio",
    monthly: 49,
    description: "For editors and small teams.",
    features: ["Unlimited uploads", "4K exports", "Brand kits", "3 team seats", "Priority support"],
    cta: "Choose Studio",
    highlighted: false,
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Simple pricing</h2>
        <p className="mt-4 text-zinc-400">Planned prices for launch. Billing is not active in this preview.</p>
        <div className="mt-6 inline-flex rounded-full border border-ink-700 bg-ink-900 p-1 text-sm" role="group" aria-label="Billing period">
          {["Monthly", "Yearly"].map((label) => {
            const active = (label === "Yearly") === yearly;
            return (
              <button
                key={label}
                onClick={() => setYearly(label === "Yearly")}
                aria-pressed={active}
                className={cn("rounded-full px-4 py-1.5 transition", active ? "bg-ink-700 text-white" : "text-zinc-400 hover:text-white")}
              >
                {label}
                {label === "Yearly" && <span className="ml-1.5 text-xs text-brand-400">−20%</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => {
          const price = yearly ? Math.round(plan.monthly * 0.8) : plan.monthly;
          return (
            <div
              key={plan.name}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6",
                plan.highlighted ? "border-brand-500/60 bg-gradient-to-b from-brand-600/10 to-ink-900" : "border-ink-700 bg-ink-900/60",
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-brand-600 to-accent-500 px-3 py-0.5 text-xs font-medium text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-sm text-zinc-400">{plan.description}</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-white">${price}</span>
                <span className="text-zinc-500"> / month</span>
              </p>
              <p className="h-5 text-xs text-zinc-500">{yearly && plan.monthly > 0 ? `Billed $${price * 12} yearly` : ""}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-zinc-300">
                    <Check className="h-4 w-4 text-brand-400" /> {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/dashboard" variant={plan.highlighted ? "primary" : "secondary"} className="mt-8 w-full">
                {plan.cta}
              </ButtonLink>
            </div>
          );
        })}
      </div>
    </section>
  );
}
