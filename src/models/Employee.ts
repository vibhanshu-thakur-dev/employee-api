import mongoose, { Document, Schema } from 'mongoose';
import crypto from 'crypto';

export interface IAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postcode: string;
  country: string;
}

export interface IEmployee extends Document {
  _id: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  hireDate: Date;
  jobTitle: string;
  departmentId?: mongoose.Types.ObjectId;
  managerId?: mongoose.Types.ObjectId;
  salary: number;
  skills: string[];
  tags: string[];
  address: IAddress;
  nationalIdHash?: string;
  status: 'active' | 'on_leave' | 'terminated';
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
  deletedBy?: string;
}

const addressSchema = new Schema<IAddress>(
  {
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    postcode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const employeeSchema = new Schema<IEmployee>(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number in E.164 format'],
    },
    dateOfBirth: {
      type: Date,
      validate: {
        validator: function (this: IEmployee, value: Date) {
          if (!value) return true;
          const today = new Date();
          const age = today.getFullYear() - value.getFullYear();
          return age >= 16 && age <= 100;
        },
        message: 'Employee must be between 16 and 100 years old',
      },
    },
    hireDate: {
      type: Date,
      required: [true, 'Hire date is required'],
      default: Date.now,
      validate: {
        validator: function (this: IEmployee, value: Date) {
          const today = new Date();
          return value <= today;
        },
        message: 'Hire date cannot be in the future',
      },
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters'],
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: false,
      index: true,
    },
    managerId: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      index: true,
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary cannot be negative'],
      max: [10000000, 'Salary cannot exceed 10,000,000'],
    },
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: function (this: IEmployee, value: string[]) {
          return value.length <= 20;
        },
        message: 'Cannot have more than 20 skills',
      },
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (this: IEmployee, value: string[]) {
          return value.length <= 10;
        },
        message: 'Cannot have more than 10 tags',
      },
    },
    address: {
      type: addressSchema,
      required: [true, 'Address is required'],
    },
    nationalIdHash: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'on_leave', 'terminated'],
      default: 'active',
      index: true,
    },
    createdBy: {
      type: String,
      trim: true,
    },
    updatedBy: {
      type: String,
      trim: true,
    },
    deletedAt: {
      type: Date,
    },
    deletedBy: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
employeeSchema.index({ email: 1 }, { unique: true });
employeeSchema.index({ departmentId: 1 });
employeeSchema.index({ managerId: 1 });
employeeSchema.index({ status: 1 });
employeeSchema.index({ lastName: 1, firstName: 1 });
employeeSchema.index({ deletedAt: 1 });

// Text search index
employeeSchema.index({
  firstName: 'text',
  lastName: 'text',
  jobTitle: 'text',
  skills: 'text',
  tags: 'text',
});

// Virtual for full name
employeeSchema.virtual('fullName').get(function (this: IEmployee) {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for department
employeeSchema.virtual('department', {
  ref: 'Department',
  localField: 'departmentId',
  foreignField: '_id',
  justOne: true,
});

// Virtual for manager
employeeSchema.virtual('manager', {
  ref: 'Employee',
  localField: 'managerId',
  foreignField: '_id',
  justOne: true,
});

// Virtual for direct reports
employeeSchema.virtual('directReports', {
  ref: 'Employee',
  localField: '_id',
  foreignField: 'managerId',
});

// Pre-save middleware
employeeSchema.pre('save', function (next) {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase().trim();
  }
  
  if (this.isModified('nationalIdHash') && this.nationalIdHash) {
    // Hash the national ID if provided
    this.nationalIdHash = crypto.createHash('sha256').update(this.nationalIdHash).digest('hex');
  }
  
  next();
});

// Static method to find non-deleted employees
employeeSchema.statics.findActive = function (this: any, filter = {}) {
  return this.find({ ...filter, deletedAt: { $exists: false } });
};

// Static method to find deleted employees
employeeSchema.statics.findDeleted = function (this: any, filter = {}) {
  return this.find({ ...filter, deletedAt: { $exists: true } });
};

// Static method for soft delete
employeeSchema.statics.softDelete = function (this: any, id: string, deletedBy?: string) {
  return this.findByIdAndUpdate(
    id,
    { deletedAt: new Date(), deletedBy },
    { new: true }
  );
};

// Static method for restore
employeeSchema.statics.restore = function (this: any, id: string) {
  return this.findByIdAndUpdate(
    id,
    { $unset: { deletedAt: 1, deletedBy: 1 } },
    { new: true }
  );
};

export const Employee = mongoose.model<IEmployee>('Employee', employeeSchema);
