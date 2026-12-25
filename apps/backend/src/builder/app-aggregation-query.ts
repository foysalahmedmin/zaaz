import { Model, PipelineStage, PopulateOptions, Schema } from 'mongoose';

interface QueryParams {
  search?: string;
  sort?: string;
  page?: string;
  limit?: string;
  fields?: string;
  /** Created on or after this date. */
  gte?: string;
  /** Created on or before this date; without a time, the whole day counts. */
  lte?: string;
  is_count_only?: string | boolean;
  [key: string]: unknown;
}

type TPopulate = string | PopulateOptions;
type TProjection = Record<string, 0 | 1>;
type TStatisticsQuery = { key: string; filter: Record<string, any> };

const RESERVED_PARAMS = [
  'search',
  'sort',
  'limit',
  'page',
  'fields',
  'gte',
  'lte',
  'is_count_only',
];

const LIST_STAGES = ['$sort', '$skip', '$limit', '$project'];
const isListStage = (stage: PipelineStage) =>
  LIST_STAGES.some((key) => key in stage);

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const DAY = 24 * 60 * 60 * 1000;

/** The creation date range of a list, or nothing when neither end is a date. */
export const getCreatedRange = ({ gte, lte }: Record<string, unknown>) => {
  const from = new Date(String(gte ?? ''));
  const to = new Date(String(lte ?? ''));
  const isWholeDay = /^\d{4}-\d{2}-\d{2}$/.test(String(lte));

  const range: Record<string, Date> = {};
  if (!isNaN(from.getTime())) range.$gte = from;
  if (!isNaN(to.getTime())) {
    if (isWholeDay) range.$lt = new Date(to.getTime() + DAY);
    else range.$lte = to;
  }
  return Object.keys(range).length > 0 ? range : undefined;
};

const nameOf = (field: string) => field.replace(/^-/, '');

const toProjection = (fields: string[]): TProjection =>
  Object.fromEntries(
    fields.map((field) => [nameOf(field), field.startsWith('-') ? 0 : 1]),
  );

const omit = <V>(object: Record<string, V>, keys: string[]) =>
  Object.fromEntries(
    Object.entries(object).filter(([key]) => !keys.includes(key)),
  );

/**
 * Aggregations ignore `select: false`, so secrets such as password hashes and
 * gateway credentials have to be left out here.
 */
const getHiddenFields = (schema?: Schema) =>
  Object.values(schema?.paths ?? {})
    .filter((path) => path.options.select === false)
    .map((path) => path.path)
    .filter((path) => path !== 'is_deleted');

class AppQueryAggregation<T = any> {
  private model: Model<any>;
  private _pipeline: PipelineStage[] = [];
  private query_params: QueryParams;
  private hiddenFields: string[];

  private page = 1;
  private limit = 0;

  constructor(model: Model<any>, query_params: Record<string, unknown>) {
    this.model = model;
    this.query_params = query_params;
    this.hiddenFields = getHiddenFields(model.schema);
  }

  search(applicableFields: (keyof T)[]): this {
    const searchValue = String(this.query_params.search ?? '').trim();
    if (searchValue && applicableFields.length > 0) {
      const $regex = escapeRegex(searchValue);
      this._pipeline.unshift({
        $match: {
          $or: applicableFields.map((field) => ({
            [String(field)]: { $regex, $options: 'i' },
          })),
        },
      });
    }
    return this;
  }

  /** URL parameters are strings; turn them into the type of the field. */
  private castValue(key: string, value: unknown) {
    if (typeof value !== 'string') return value;
    if (this.model.schema?.path(key)) {
      return this.model.find().cast(this.model, { [key]: value })[key];
    }
    if (value === 'true') return true;
    if (value === 'false') return false;
    return isNaN(Number(value)) ? value : Number(value);
  }

  filter(applicableFields?: (keyof T)[]): this {
    const filter: Record<string, any> = {};

    Object.entries(this.query_params).forEach(([key, value]) => {
      const isAllowed =
        !RESERVED_PARAMS.includes(key) &&
        !this.hiddenFields.includes(key) &&
        (!applicableFields?.length ||
          applicableFields.includes(key as keyof T));

      // An empty parameter is a filter that the user cleared
      if (isAllowed && value !== undefined && value !== '') {
        filter[key] = this.castValue(key, value);
      }
    });

    // A stage of its own, so it can only narrow what the caller matched already
    if (Object.keys(filter).length > 0) {
      this._pipeline.unshift({ $match: filter });
    }

    const created_at = getCreatedRange(this.query_params);
    if (created_at) this._pipeline.unshift({ $match: { created_at } });

    return this;
  }

  sort(applicableFields?: (keyof T)[]): this {
    let fields = (this.query_params.sort ?? '').split(',').filter(Boolean);

    if (applicableFields?.length) {
      fields = fields.filter((field) =>
        applicableFields.includes(nameOf(field) as keyof T),
      );
    }

    // Remove existing $sort if any
    this._pipeline = this._pipeline.filter((stage) => !('$sort' in stage));

    const $sort: Record<string, 1 | -1> = {};
    (fields.length ? fields : ['-created_at']).forEach((field) => {
      $sort[nameOf(field)] = field.startsWith('-') ? -1 : 1;
    });
    // Without a unique last key, rows with equal values can repeat or go
    // missing from one page to the next
    $sort._id ??= -1;
    this._pipeline.push({ $sort });

    return this;
  }

  paginate(): this {
    const { page, limit } = this.query_params;

    if (limit && page) {
      this.page = Math.max(1, Math.floor(Number(page)) || 1);
      this.limit = Math.max(1, Math.floor(Number(limit)) || 10);
      const skip = (this.page - 1) * this.limit;
      this._pipeline.push({ $skip: skip }, { $limit: this.limit });
    }

    return this;
  }

  fields(applicableFields?: (keyof T)[]): this {
    let fields = (this.query_params.fields ?? '')
      .split(',')
      .filter((field) => field && !this.hiddenFields.includes(nameOf(field)));

    if (applicableFields?.length) {
      fields = fields.filter((field) =>
        applicableFields.includes(nameOf(field) as keyof T),
      );
      if (!fields.length) fields = applicableFields.map(String);
    }

    // Remove existing $project if any
    this._pipeline = this._pipeline.filter((stage) => !('$project' in stage));

    // Including some fields leaves the others out already
    if (fields.every((field) => field.startsWith('-'))) {
      fields.push('-__v', ...this.hiddenFields.map((field) => `-${field}`));
    }

    this._pipeline.push({ $project: toProjection(fields) });

    return this;
  }

  private lookupStages(
    model: Model<any> | undefined,
    populate: TPopulate,
  ): PipelineStage[] {
    const options: PopulateOptions =
      typeof populate === 'string' ? { path: populate } : populate;
    const { path } = options;
    const schemaPath = model?.schema?.path(path) as any;
    const virtual = (model?.schema?.virtuals as any)?.[path]?.options;

    const ref =
      options.model ??
      virtual?.ref ??
      schemaPath?.options?.ref ??
      schemaPath?.caster?.options?.ref;
    const refModel: Model<any> | undefined =
      typeof ref === 'string' ? this.model.db?.models[ref] : ref;

    const pipeline: any[] = [];
    if (options.match) pipeline.push({ $match: options.match });

    [options.populate ?? []].flat().forEach((nested) => {
      pipeline.push(...this.lookupStages(refModel, nested as TPopulate));
    });

    const hidden = getHiddenFields(refModel?.schema);
    if (options.select) {
      const projection =
        typeof options.select === 'string'
          ? toProjection(options.select.split(/\s+/).filter(Boolean))
          : (options.select as TProjection);
      pipeline.push({ $project: omit(projection, hidden) });
    } else if (hidden.length) {
      pipeline.push({ $unset: hidden });
    }

    const stages: PipelineStage[] = [
      {
        $lookup: {
          from:
            refModel?.collection?.name ??
            (path.endsWith('s') ? path : `${path}s`),
          localField: virtual?.localField ?? path,
          foreignField: virtual?.foreignField ?? '_id',
          as: path,
          ...(pipeline.length > 0 && { pipeline }),
        },
      },
    ];

    // Same rule as mongoose: one reference gives a document, not a list
    if (options.justOne ?? schemaPath?.instance === 'ObjectId') {
      stages.push({
        $unwind: { path: `$${path}`, preserveNullAndEmptyArrays: true },
      });
    }

    return stages;
  }

  populate(populateConfig: TPopulate | TPopulate[]): this {
    [populateConfig].flat().forEach((item) => {
      this._pipeline.push(...this.lookupStages(this.model, item as TPopulate));
    });
    return this;
  }

  /** Adds stages before the sorting, pagination and projection. */
  pipeline(stages: PipelineStage[]): this {
    const index = this._pipeline.findIndex(isListStage);
    this._pipeline.splice(
      index < 0 ? this._pipeline.length : index,
      0,
      ...stages,
    );
    return this;
  }

  addPipeline(stages: PipelineStage[]): this {
    return this.pipeline(stages);
  }

  private async count(statFilter: Record<string, any> = {}): Promise<number> {
    // A statistic replaces the filter on its own field: the "blocked" total
    // stays the same while the list shows only active users
    const stages = this._pipeline
      .filter((stage) => !isListStage(stage))
      .map((stage) =>
        '$match' in stage
          ? { $match: omit(stage.$match as any, Object.keys(statFilter)) }
          : stage,
      );

    const result = await this.model.aggregate([
      { $match: statFilter },
      ...stages,
      { $count: 'total' },
    ]);
    return result[0]?.total || 0;
  }

  async execute(statisticsQueries?: TStatisticsQuery[]): Promise<{
    data: T[];
    meta: {
      total: number;
      page: number;
      limit: number;
      statistics?: Record<string, number>;
    };
  }> {
    const isCountOnly = String(this.query_params.is_count_only) === 'true';

    const [total, counts, data] = await Promise.all([
      this.count(),
      Promise.all(
        (statisticsQueries ?? []).map(({ filter }) => this.count(filter)),
      ),
      isCountOnly ? [] : this.model.aggregate([...this._pipeline]),
    ]);

    return {
      data: data as T[],
      meta: {
        total,
        page: this.page,
        limit: this.limit,
        statistics:
          statisticsQueries &&
          Object.fromEntries(
            statisticsQueries.map(({ key }, index) => [key, counts[index]]),
          ),
      },
    };
  }
}

export default AppQueryAggregation;
