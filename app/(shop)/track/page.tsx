import type { Metadata } from "next";
import TrackForm from "@/components/TrackForm";

export const metadata: Metadata = { title: "Track your order", robots: { index: false, follow: true } };

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-md px-5 pt-12 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Track your order</h1>
      <p className="mt-3 text-ink/75">Enter your order number and the phone number you used at checkout.</p>
      <div className="mt-8 rounded-md border border-ink/10 bg-white p-6">
        <TrackForm />
      </div>
    </div>
  );
}
