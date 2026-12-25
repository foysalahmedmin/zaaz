import { MongoServerError } from 'mongodb';
import handleDuplicateError from '../handle-duplicate-error';

const messagesOf = (keyValue: Record<string, unknown>) =>
  handleDuplicateError({ keyValue } as unknown as MongoServerError).sources.map(
    ({ message }) => message,
  );

describe('handleDuplicateError', () => {
  it('names the text values and leaves out flags and ids', () => {
    expect(messagesOf({ value: 'stripe', is_test: false })).toEqual([
      'stripe already exists',
    ]);
    expect(messagesOf({ feature: { _id: 1 } })).toEqual([
      'This already exists',
    ]);
  });
});
