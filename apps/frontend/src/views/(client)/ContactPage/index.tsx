"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormControl } from "@/components/ui/FormControl";
import useUser from "@/hooks/states/useUser";
import { createContact } from "@/services/contact.service";
import type { TContactPayload } from "@/types/contact.type";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const ContactPage = () => {
  const { user } = useUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TContactPayload>({
    defaultValues: { name: user.info?.name, email: user.info?.email },
  });

  const mutation = useMutation({
    mutationFn: createContact,
    onSuccess: () => reset(),
    onError: (error) =>
      toast.error(getErrorMessage(error, "The message could not be sent.")),
  });

  return (
    <div className="mx-auto max-w-xl px-4 py-12 lg:py-16">
      <h1 className="text-3xl font-bold tracking-tight">Contact</h1>
      <p className="text-muted-foreground mt-2">
        Questions about a payment, your credits or a tool? Write to us and we
        answer by email.
      </p>

      <Card className="mt-8">
        <Card.Content>
          {mutation.isSuccess ? (
            <div role="status" className="space-y-4 py-6 text-center">
              <p className="text-lg font-semibold">Message sent</p>
              <p className="text-muted-foreground text-sm">
                We reply to {mutation.data.data?.email}.
              </p>
              <Button variant="outline" onClick={() => mutation.reset()}>
                Write another message
              </Button>
            </div>
          ) : (
            <form
              className="space-y-5"
              onSubmit={handleSubmit((data) => mutation.mutate(data))}
              noValidate
            >
              <div>
                <FormControl.Label htmlFor="name">Name</FormControl.Label>
                <FormControl
                  id="name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: "Enter your name",
                    minLength: {
                      value: 2,
                      message: "Use 2 or more characters",
                    },
                    maxLength: {
                      value: 100,
                      message: "Use up to 100 characters",
                    },
                  })}
                />
                {errors.name && (
                  <FormControl.Error>{errors.name.message}</FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="email">Email</FormControl.Label>
                <FormControl
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email", {
                    required: "Enter your email",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Enter a valid email",
                    },
                  })}
                />
                {errors.email && (
                  <FormControl.Error>{errors.email.message}</FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="subject">Subject</FormControl.Label>
                <FormControl
                  id="subject"
                  aria-invalid={Boolean(errors.subject)}
                  {...register("subject", {
                    required: "Enter a subject",
                    minLength: {
                      value: 3,
                      message: "Use 3 or more characters",
                    },
                    maxLength: {
                      value: 200,
                      message: "Use up to 200 characters",
                    },
                  })}
                />
                {errors.subject && (
                  <FormControl.Error>
                    {errors.subject.message}
                  </FormControl.Error>
                )}
              </div>

              <div>
                <FormControl.Label htmlFor="message">Message</FormControl.Label>
                <FormControl
                  as="textarea"
                  id="message"
                  className="h-auto min-h-36 py-2"
                  aria-invalid={Boolean(errors.message)}
                  {...register("message", {
                    required: "Write a message",
                    minLength: {
                      value: 10,
                      message: "Use 10 or more characters",
                    },
                    maxLength: {
                      value: 5000,
                      message: "Use up to 5,000 characters",
                    },
                  })}
                />
                {errors.message && (
                  <FormControl.Error>
                    {errors.message.message}
                  </FormControl.Error>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={mutation.isPending}
              >
                Send message
              </Button>
            </form>
          )}
        </Card.Content>
      </Card>
    </div>
  );
};

export default ContactPage;
