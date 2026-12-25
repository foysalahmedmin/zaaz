import { MongoServerError } from 'mongodb';
import { TErrorResponse, TErrorSources } from '../../types/error-response.type';

const handleDuplicateError = (err: MongoServerError): TErrorResponse => {
  const entries = Object.entries(err.keyValue ?? {});
  // The ids and flags of a compound index mean nothing to a reader
  const readable = entries.filter(([, value]) => typeof value === 'string');

  const sources: TErrorSources = readable.length
    ? readable.map(([key, value]) => ({
        path: key,
        message: `${value} already exists`,
      }))
    : [{ path: entries[0]?.[0] ?? '', message: 'This already exists' }];

  return {
    status: 400,
    message: 'Duplicate key error',
    sources,
  };
};

export default handleDuplicateError;
