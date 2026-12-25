import { z, ZodError } from 'zod';
import { TErrorResponse, TErrorSources } from '../../types/error-response.type';

// The admin panel turns this word into "<field> is required"
z.config({
  customError: ({ input }) => (input === undefined ? 'Required' : undefined),
});

const handleZodError = (err: ZodError): TErrorResponse => {
  const sources: TErrorSources = err.issues.map((issue) => {
    return {
      path: issue.path[issue.path.length - 1] as string | number,
      message: issue.message,
    };
  });

  const status = 400;

  return {
    status,
    message: 'Validation Error',
    sources,
  };
};

export default handleZodError;
