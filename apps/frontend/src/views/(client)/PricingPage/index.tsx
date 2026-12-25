import PackageList from "@/components/(client)/pricing-page/PackageList";
import type { TPackagesResponse } from "@/types/package.type";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

const questions = [
  {
    question: "What does a run cost?",
    answer:
      "It depends on the AI model behind the tool and on how much it reads and writes. Your profile shows the credits each run took.",
  },
  {
    question: "Does a package renew by itself?",
    answer:
      "No. You pay once for the period you choose. When you need more credits, you buy a package again.",
  },
  {
    question: "What happens when the period ends?",
    answer:
      "The credits you have left stay in your wallet. You can spend them on the tools of the free package, or on more tools once you buy a package again.",
  },
  {
    question: "Can I buy another package before the period ends?",
    answer:
      "Yes. The new credits are added to the ones you have, and the new package starts right away.",
  },
  {
    question: "How can I pay?",
    answer:
      "In dollars or in taka. The checkout lists the payment methods and the currency of each one.",
  },
];

const PricingPage = ({ packages }: { packages?: TPackagesResponse }) => (
  <>
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 lg:px-6 lg:py-16">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="text-muted-foreground text-lg text-balance">
          Every package adds credits to your wallet. Use them on any tool in the
          package.
        </p>
      </div>
      <PackageList initialData={packages} />
    </div>

    <section className="mx-auto max-w-3xl px-4 pt-4 pb-16 lg:px-6 lg:pb-24">
      <h2 className="text-2xl font-bold tracking-tight">Questions</h2>
      <div className="mt-6 divide-y border-y">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="text-muted-foreground pb-5 text-pretty">{answer}</p>
          </details>
        ))}
      </div>
      <p className="text-muted-foreground mt-6 text-sm">
        Something else?{" "}
        <Link
          href="/contact"
          className="text-foreground font-medium underline underline-offset-4"
        >
          Write to us
        </Link>
      </p>
    </section>
  </>
);

export default PricingPage;
