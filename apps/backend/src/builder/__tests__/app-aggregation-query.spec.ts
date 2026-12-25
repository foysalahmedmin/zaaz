import mongoose, { Schema, Types } from 'mongoose';
import AppAggregationQuery from '../app-aggregation-query';

mongoose.model(
  'QueryAuthor',
  new Schema({
    name: String,
    password: { type: String, select: false },
  }),
);
const Post = mongoose.model(
  'QueryPost',
  new Schema({
    title: String,
    status: String,
    is_active: Boolean,
    author: { type: Schema.Types.ObjectId, ref: 'QueryAuthor' },
    secret: { type: String, select: false },
    is_deleted: { type: Boolean, select: false },
  }),
);

describe('AppAggregationQuery', () => {
  let aggregate: jest.SpyInstance;
  const listPipeline = () => aggregate.mock.calls.at(-1)[0] as any[];

  beforeEach(() => {
    aggregate = jest
      .spyOn(Post, 'aggregate')
      .mockResolvedValue([{ total: 3 }] as any);
  });
  afterEach(() => aggregate.mockRestore());

  it('turns URL strings into the type of the field', async () => {
    const author = new Types.ObjectId().toString();
    await new AppAggregationQuery(Post, {
      author,
      title: '2024',
      is_active: 'true',
      status: '',
    })
      .filter()
      .execute();

    const { $match } = listPipeline()[0];
    expect($match.author).toEqual(new Types.ObjectId(author));
    expect($match).toMatchObject({ title: '2024', is_active: true });
    expect($match).not.toHaveProperty('status');
  });

  it('limits a list to its creation dates, the last day included', async () => {
    await new AppAggregationQuery(Post, {
      gte: '2026-01-01',
      lte: '2026-01-31',
    })
      .filter(['title'])
      .execute();

    expect(listPipeline()[0].$match).toEqual({
      created_at: {
        $gte: new Date('2026-01-01'),
        $lt: new Date('2026-02-01'),
      },
    });
  });

  it('ignores a date that is not a date', async () => {
    await new AppAggregationQuery(Post, { gte: 'x', lte: '' })
      .filter()
      .execute();

    expect(listPipeline()).toEqual([]);
  });

  it('never returns or filters on hidden fields, populated ones included', async () => {
    await new AppAggregationQuery(Post, {
      secret: 'guess',
      fields: 'title,secret',
    })
      .populate('author')
      .filter()
      .fields()
      .execute();

    const pipeline = listPipeline();
    expect(pipeline.some((stage) => '$match' in stage)).toBe(false);
    expect(pipeline.at(-1)).toEqual({ $project: { title: 1 } });
    expect(pipeline[0].$lookup.pipeline).toEqual([{ $unset: ['password'] }]);
    expect(pipeline[1]).toHaveProperty('$unwind'); // one author, not a list

    await new AppAggregationQuery(Post, {}).fields().execute();
    expect(listPipeline()).toEqual([{ $project: { __v: 0, secret: 0 } }]);
  });

  it('cannot widen what the caller matched already', async () => {
    const mine = new Types.ObjectId();
    await new AppAggregationQuery(Post, {
      author: new Types.ObjectId().toString(),
    })
      .pipeline([{ $match: { author: mine } }])
      .filter()
      .execute();

    expect(listPipeline()).toContainEqual({ $match: { author: mine } });
  });

  it('searches for the text itself, not for a pattern', async () => {
    await new AppAggregationQuery<{ title: string }>(Post, { search: 'a.*(' })
      .search(['title'])
      .execute();

    expect(listPipeline()[0].$match.$or[0].title.$regex).toBe('a\\.\\*\\(');
  });

  it('counts a statistic without the filter on the same field', async () => {
    const result = await new AppAggregationQuery(Post, {
      status: 'draft',
      is_active: 'true',
    })
      .filter()
      .execute([{ key: 'published', filter: { status: 'published' } }]);

    expect(aggregate).toHaveBeenCalledWith([
      { $match: { status: 'published' } },
      { $match: { is_active: true } },
      { $count: 'total' },
    ]);
    expect(result.meta).toMatchObject({
      total: 3,
      statistics: { published: 3 },
    });
  });
});
