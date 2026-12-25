"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useUser from "@/hooks/states/useUser";
import { fetchPublicFeatures } from "@/services/feature.service";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

const steps = [
  {
    title: "Create an account",
    text: "Verify your email and the free credits are in your wallet.",
  },
  {
    title: "Pick a package",
    text: "Pay by card in dollars or with bKash and SSLCommerz in taka.",
  },
  {
    title: "Use the tools",
    text: "Each run takes credits from the same balance. Your profile lists every one.",
  },
];

const HomePage = () => {
  const { user } = useUser();

  const { data } = useQuery({
    queryKey: ["public-features"],
    queryFn: () => fetchPublicFeatures({ sort: "sequence", limit: 6 }),
  });
  const features = data?.data ?? [];

  return (
    <>
      <section className="border-b">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-6 lg:py-28">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-balance lg:text-6xl">
              AI tools on one credit balance
            </h1>
            <p className="text-muted-foreground mt-6 max-w-xl text-lg text-pretty">
              Buy credits once and spend them on any tool in your package. No
              separate subscription for each one.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                {user.info ? (
                  <Link href="/profile">Go to your wallet</Link>
                ) : (
                  <Link href="/signup">Create account</Link>
                )}
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>

          {features.length > 0 && (
            <Card>
              <Card.Header className="border-b">
                <h2 className="font-semibold">What your credits run</h2>
              </Card.Header>
              <ul className="divide-y px-6">
                {features.map(({ _id, name, description }) => (
                  <li key={_id} className="py-4">
                    <h3 className="font-medium">{name}</h3>
                    {description && (
                      <p className="text-muted-foreground mt-1 text-sm">
                        {description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-24">
        <h2 className="text-2xl font-bold tracking-tight lg:text-3xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map(({ title, text }, index) => (
            <li key={title} className="border-t pt-6">
              <h3 className="font-semibold">
                {index + 1}. {title}
              </h3>
              <p className="text-muted-foreground mt-2 text-pretty">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
};

export default HomePage;
