import { z } from 'zod';
import handleZodError from '../handle-zod-error';

it('calls a missing field "Required" and keeps the messages of a schema', () => {
  const { error } = z
    .object({
      email: z.string(),
      type: z.enum(['a', 'b']),
      price: z.number({ error: 'Price must be a number' }),
    })
    .safeParse({ price: '1' });

  expect(handleZodError(error!).sources).toEqual([
    { path: 'email', message: 'Required' },
    { path: 'type', message: 'Required' },
    { path: 'price', message: 'Price must be a number' },
  ]);
});
