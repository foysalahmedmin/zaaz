import { Aggregate } from 'mongoose';

/**
 * `pre('aggregate')` hook that hides soft-deleted documents, unless the
 * pipeline filters on `is_deleted` itself, as the recycle bin does.
 */
export const excludeDeleted = function (this: Aggregate<unknown>) {
  const pipeline = this.pipeline();
  const isExplicit = pipeline.some(
    (stage) => '$match' in stage && 'is_deleted' in stage.$match,
  );
  if (!isExplicit) pipeline.unshift({ $match: { is_deleted: { $ne: true } } });
};
