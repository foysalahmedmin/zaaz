import mongoose, { Query, Schema } from 'mongoose';
import { TPackage, TPackageDocument, TPackageModel } from './package.type';
import { excludeDeleted } from '../../utils/exclude-deleted';

const packageSchema = new Schema<TPackageDocument>(
  {
    value: {
      type: String,
      required: [true, 'Value is required'],
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    content: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['credits', 'subscription'],
      default: 'credits',
    },
    badge: {
      type: String,
      trim: true,
    },
    points: [
      {
        type: String,
        trim: true,
      },
    ],
    sequence: {
      type: Number,
      default: 0,
      min: [0, 'Sequence must be 0 or greater'],
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    is_initial: {
      type: Boolean,
      default: false,
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    is_deleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Indexes
// Unique among the records that are not deleted
packageSchema.index(
  { value: 1 },
  {
    unique: true,
    partialFilterExpression: { is_deleted: false },
    name: 'value_unique',
  },
);

packageSchema.index({ created_at: -1 });
packageSchema.index({ is_active: 1 });
packageSchema.index({ is_deleted: 1 });
packageSchema.index({ is_initial: 1, is_active: 1, is_deleted: 1 });

// toJSON override to remove sensitive fields from output
packageSchema.methods.toJSON = function () {
  const packageDoc = this.toObject();
  delete packageDoc.is_deleted;
  return packageDoc;
};

packageSchema.pre(/^find/, function (next) {
  const query = this as unknown as Query<TPackage, TPackage>;
  const opts = query.getOptions();

  if (!opts?.bypassDeleted && query.getQuery().is_deleted === undefined) {
    query.setQuery({
      ...query.getQuery(),
      is_deleted: { $ne: true },
    });
  }

  next();
});

// Aggregation pipeline
packageSchema.pre('aggregate', excludeDeleted);

// Static methods
packageSchema.statics.isPackageExist = async function (_id: string) {
  return await this.findById(_id);
};

// Instance methods
packageSchema.methods.softDelete = async function () {
  this.is_deleted = true;
  return await this.save();
};

export const Package = mongoose.model<TPackageDocument, TPackageModel>(
  'Package',
  packageSchema,
);
