/**
 * Database seeding: `pnpm seed` (add `--demo` for a sample catalogue).
 *
 * Safe to run again: anything that already exists is left untouched.
 */
import mongoose from 'mongoose';
import { disconnectDB, initializeDB } from './config/db';
import { initializeRedis } from './config/redis';
import { AiModel } from './modules/ai-model/ai-model.model';
import { BillingSetting } from './modules/billing-setting/billing-setting.model';
import { CreditsProfit } from './modules/credits-profit/credits-profit.model';
import { FeatureEndpoint } from './modules/feature-endpoint/feature-endpoint.model';
import { Feature } from './modules/feature/feature.model';
import { Interval } from './modules/interval/interval.model';
import { Package } from './modules/package/package.model';
import { createPackage } from './modules/package/package.service';
import { PaymentMethod } from './modules/payment-method/payment-method.model';
import { User } from './modules/user/user.model';

const findOrCreate = async (
  model: mongoose.Model<any>,
  where: Record<string, unknown>,
  data: Record<string, unknown> = {},
) => {
  const existing = await model.findOne(where);
  if (existing) return existing;

  const created = await model.create({ ...where, ...data });
  console.log(`+ ${model.modelName}: ${JSON.stringify(where)}`);
  return created;
};

const seedAdmin = async () => {
  if (await User.exists({ role: 'super-admin' })) return;

  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error(
      'No super-admin exists yet. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create one.',
    );
  }

  await User.create({
    name: 'Super Admin',
    email,
    password,
    role: 'super-admin',
    is_verified: true,
  });
  console.log(`+ User: ${email} (super-admin)`);
};

const seedDefaults = async () => {
  await findOrCreate(
    BillingSetting,
    { is_initial: true },
    { credit_price: Number(process.env.DEFAULT_CREDIT_PRICE) || 0.00001 },
  );
  await findOrCreate(
    AiModel,
    { is_initial: true },
    {
      name: 'Default model',
      value: 'default',
      provider: 'default',
      input_token_price:
        Number(process.env.DEFAULT_INPUT_TOKEN_PRICE) || 0.0000003,
      output_token_price:
        Number(process.env.DEFAULT_OUTPUT_TOKEN_PRICE) || 0.0000025,
    },
  );
  await findOrCreate(CreditsProfit, { name: 'Standard' }, { percentage: 20 });
};

const seedDemo = async () => {
  const monthly = await findOrCreate(
    Interval,
    { duration: 30 },
    { name: 'Monthly', description: 'Billed every month', sequence: 1 },
  );
  const yearly = await findOrCreate(
    Interval,
    { duration: 365 },
    { name: 'Yearly', description: 'Billed once a year', sequence: 2 },
  );

  const catalogue = [
    { value: 'article-writer', name: 'Article Writer', type: 'writing' },
    { value: 'rewriter', name: 'Rewriter', type: 'writing' },
    { value: 'image-generator', name: 'Image Generator', type: 'generation' },
  ];
  const features = [];
  for (const [index, { value, ...data }] of catalogue.entries()) {
    const feature = await findOrCreate(
      Feature,
      { value },
      { ...data, path: `/${value}`, sequence: index + 1 },
    );
    await findOrCreate(
      FeatureEndpoint,
      { value: `${value}-generate` },
      {
        feature: feature._id,
        name: `${data.name} generate`,
        endpoint: `/api/${value}/generate`,
        method: 'POST',
        min_credits: 10,
      },
    );
    features.push(feature._id.toString());
  }

  const packages = [
    {
      value: 'free',
      name: 'Free',
      description: 'Try the tools before you pay',
      price: 0,
      credits: 100,
      is_initial: true,
    },
    {
      value: 'starter',
      name: 'Starter',
      description: 'For occasional use',
      price: 9,
      credits: 5000,
    },
    {
      value: 'pro',
      name: 'Pro',
      description: 'For daily use',
      price: 29,
      credits: 20000,
      badge: 'Most popular',
    },
  ];
  for (const [index, item] of packages.entries()) {
    if (await Package.exists({ value: item.value })) continue;

    const { price, credits, ...data } = item;
    await createPackage({
      ...data,
      type: 'subscription',
      sequence: index + 1,
      is_active: true,
      features,
      prices: [
        { interval: monthly._id, price, credits, is_initial: true },
        ...(price
          ? [
              {
                interval: yearly._id,
                price: price * 10,
                credits: credits * 12,
              },
            ]
          : []),
      ],
    } as unknown as Parameters<typeof createPackage>[0]);
    console.log(`+ Package: ${item.value}`);
  }

  const methods = [
    { value: 'stripe', name: 'Stripe', currencies: ['USD'] },
    { value: 'sslcommerz', name: 'SSLCommerz', currencies: ['BDT'] },
    { value: 'bkash', name: 'bKash', currencies: ['BDT'] },
  ];
  for (const [index, { value, ...data }] of methods.entries()) {
    await findOrCreate(
      PaymentMethod,
      { value },
      { ...data, is_test: true, sequence: index + 1 },
    );
  }
};

const seed = async () => {
  await initializeDB();
  await initializeRedis(); // so a running server's cached lists are cleared
  await seedAdmin();
  await seedDefaults();
  if (process.argv.includes('--demo')) await seedDemo();
  console.log('Seeding finished.');
};

seed()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
    process.exit();
  });
