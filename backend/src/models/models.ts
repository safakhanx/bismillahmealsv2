import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "organizer" | "beneficiary";
export type BeneficiaryStatus = "Pending" | "Approved" | "Rejected";
export type MealType = "iftar" | "suhoor";
export type DistributionMethod = "doorstep" | "collection";
export type DistributionRecordStatus =
  | "PENDING"
  | "READY"
  | "DELIVERED"
  | "COLLECTED"
  | "ISSUE_REPORTED";

export interface IUser extends Document {
  role: UserRole;
  name: string;
  email?: string;
  phone?: string;
  passwordHash: string;
  locality: string;
  title?: string;
  beneficiaryId?: mongoose.Types.ObjectId;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    role: { type: String, enum: ["organizer", "beneficiary"], required: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    phone: { type: String, trim: true, unique: true, sparse: true },
    passwordHash: { type: String, required: true },
    locality: { type: String, default: "Koramangala" },
    title: { type: String },
    beneficiaryId: { type: Schema.Types.ObjectId, ref: "Beneficiary" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export interface IBeneficiary extends Document {
  name: string;
  initials: string;
  phone: string;
  phoneNormalized: string;
  email: string;
  gender: string;
  accommodation: string;
  stayName: string;
  stay: string;
  locality: string;
  address: string;
  meals: string[];
  iftarMethod: DistributionMethod;
  suhoorMethod: DistributionMethod;
  collectionPointName: string;
  status: BeneficiaryStatus;
  registeredDateLabel: string;
  consent: boolean;
  createdAt: Date;
  updatedAt: Date;
  deliveryAreaId?: mongoose.Types.ObjectId;
  // Temporary: areas live in data/deliveryAreas.ts until they're in the database.
  deliveryAreaName: string | null;
  addressDetails: string;
  placeId: string | null;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  areaChoser: string;
  needsReview: boolean;
  reviewReason: string | null;
}

const beneficiarySchema = new Schema<IBeneficiary>(
  {
    name: { type: String, required: true, trim: true },
    initials: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneNormalized: { type: String, required: true, index: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    gender: { type: String, required: true },
    accommodation: { type: String, required: true },
    stayName: { type: String, default: "", trim: true },
    stay: { type: String, required: true, trim: true },
    locality: { type: String, required: true, index: true },
    address: { type: String, required: true, trim: true },
    meals: { type: [String], required: true },
    iftarMethod: {
      type: String,
      enum: ["doorstep", "collection"],
      default: "doorstep",
    },
    suhoorMethod: {
      type: String,
      enum: ["doorstep", "collection"],
      default: "collection",
    },
    collectionPointName: { type: String, default: "Al-Noor Community Hall" },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
      index: true,
    },
    registeredDateLabel: { type: String, required: true },
    consent: { type: Boolean, required: true },
    deliveryAreaId: {
      type: Schema.Types.ObjectId,
      ref: "DeliveryArea",
      index: true,
    },
    deliveryAreaName: { type: String, default: null, index: true },
    // Flat / room number, floor, landmark, typed by the beneficiary.
    addressDetails: { type: String, default: "", trim: true },
    // The Ola Maps place the beneficiary picked from the suggestions.
    placeId: { type: String, default: null },
    // Ola's version of the address, used to check the location.
    formattedAddress: { type: String, default: null },
    // null means the location couldn't be found.
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    areaChoser: {
      type: String,
      enum: ["App", "Organizer"],
      default: "App",
    },
    needsReview: {
      type: Boolean,
      default: false,
      index: true,
    },
    reviewReason: { type: String, default: null },
  },
    
  
  { timestamps: true },
);

export interface IMealConfirmation extends Document {
  beneficiaryId: mongoose.Types.ObjectId;
  dateKey: string;
  mealType: MealType;
  status: "confirmed" | "not_needed";
  distributionMethod: DistributionMethod;
  volunteerId?: mongoose.Types.ObjectId;
  locality: string;
  collectionPointName: string | null;
  distributionStatus: DistributionRecordStatus;
  statusUpdatedAt: Date;
  beneficiaryConfirmedAt: Date | null;
  issueDescription: string | null;
  issueReportedAt: Date | null;
  issueResolvedAt: Date | null;
  issueResolutionNote: string | null;
  initiativeKey: string;
  createdAt: Date;
  updatedAt: Date;
  deliveryAreaId?: mongoose.Types.ObjectId;
}

const mealConfirmationSchema = new Schema<IMealConfirmation>(
  {
    beneficiaryId: {
      type: Schema.Types.ObjectId,
      ref: "Beneficiary",
      required: true,
      index: true,
    },
    dateKey: { type: String, required: true, index: true },
    mealType: { type: String, enum: ["iftar", "suhoor"], required: true },
    status: { type: String, enum: ["confirmed", "not_needed"], required: true },
    distributionMethod: {
      type: String,
      enum: ["doorstep", "collection"],
      default: "doorstep",
    },
    volunteerId: { type: Schema.Types.ObjectId, ref: "Volunteer" },
    locality: { type: String, default: "Koramangala", index: true },
    collectionPointName: { type: String, default: null },
    distributionStatus: {
      type: String,
      enum: ["PENDING", "READY", "DELIVERED", "COLLECTED", "ISSUE_REPORTED"],
      default: "PENDING",
      index: true,
    },
    statusUpdatedAt: { type: Date, default: () => new Date() },
    beneficiaryConfirmedAt: { type: Date, default: null },
    issueDescription: { type: String, default: null },
    issueReportedAt: { type: Date, default: null },
    issueResolvedAt: { type: Date, default: null },
    issueResolutionNote: { type: String, default: null },
    initiativeKey: { type: String, default: "default", index: true },
    deliveryAreaId: {
      type: Schema.Types.ObjectId,
      ref: "DeliveryArea",
      index: true,
    },
  },
  { timestamps: true },
);
mealConfirmationSchema.index(
  { beneficiaryId: 1, dateKey: 1, mealType: 1 },
  { unique: true },
);

export interface IVolunteer extends Document {
  organizerId: mongoose.Types.ObjectId;
  name: string;
  phone: string;
  active: boolean;
}

const volunteerSchema = new Schema<IVolunteer>(
  {
    organizerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
volunteerSchema.index({ organizerId: 1, phone: 1 }, { unique: true });

export interface IVolunteerTeam extends Document {
  name: string;
  locality: string;
  organizerId: mongoose.Types.ObjectId;
  volunteers: mongoose.Types.ObjectId[];
  active: boolean;
}

const volunteerTeamSchema = new Schema<IVolunteerTeam>(
  {
    name: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true, index: true },
    organizerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    volunteers: [{ type: Schema.Types.ObjectId, ref: "Volunteer" }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export interface IDeliveryArea extends Document {
  seqId: number;
  name: string;
  buildingsCount: number;
  sortOrder: number;
  latitude: number;
  longitude: number;
}

const deliveryAreaSchema = new Schema<IDeliveryArea>(
  {
    seqId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, unique: true, trim: true },
    buildingsCount: { type: Number, required: true, min: 0 },
    sortOrder: { type: Number, default: 0 },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export interface ICollectionPoint extends Document {
  seqId: number;
  name: string;
  address: string;
  locality: string;
  capacity: number;
  volunteerId?: mongoose.Types.ObjectId;
  servesIftar: boolean;
  iftarWindow: string | null;
  servesSuhoor: boolean;
  suhoorWindow: string | null;
}

const collectionPointSchema = new Schema<ICollectionPoint>(
  {
    seqId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    volunteerId: { type: Schema.Types.ObjectId, ref: "Volunteer" },
    servesIftar: { type: Boolean, default: true },
    iftarWindow: { type: String, default: null },
    servesSuhoor: { type: Boolean, default: false },
    suhoorWindow: { type: String, default: null },
  },
  { timestamps: true },
);

export interface IAppSettings extends Document {
  key: string;
  dateLabel: string;
  iftarTime: string;
  suhoorTime: string;
  iftarCutoff: string;
  suhoorCutoff: string;
  initiativeName: string;
  helpPhone: string;
}

const appSettingsSchema = new Schema<IAppSettings>(
  {
    key: { type: String, required: true, unique: true },
    dateLabel: { type: String, default: "Tue, 16 Feb" },
    iftarTime: { type: String, default: "6:31 pm" },
    suhoorTime: { type: String, default: "4:58 am" },
    iftarCutoff: { type: String, default: "2:00 pm" },
    suhoorCutoff: { type: String, default: "10:00 pm" },
    initiativeName: { type: String, default: "Koramangala Sehri Distribution" },
    helpPhone: { type: String, default: "+91 80 4123 5566" },
  },
  { timestamps: true },
);

function getOrCreateModel<T extends Document>(
  name: string,
  schema: Schema<T>,
): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const UserModel = getOrCreateModel<IUser>("User", userSchema);
export const BeneficiaryModel = getOrCreateModel<IBeneficiary>(
  "Beneficiary",
  beneficiarySchema,
);
export const MealConfirmationModel = getOrCreateModel<IMealConfirmation>(
  "MealConfirmation",
  mealConfirmationSchema,
);
export const VolunteerModel = getOrCreateModel<IVolunteer>(
  "Volunteer",
  volunteerSchema,
);
export const VolunteerTeamModel = getOrCreateModel<IVolunteerTeam>(
  "VolunteerTeam",
  volunteerTeamSchema,
);
export const DeliveryAreaModel = getOrCreateModel<IDeliveryArea>(
  "DeliveryArea",
  deliveryAreaSchema,
);
export const CollectionPointModel = getOrCreateModel<ICollectionPoint>(
  "CollectionPoint",
  collectionPointSchema,
);
export const AppSettingsModel = getOrCreateModel<IAppSettings>(
  "AppSettings",
  appSettingsSchema,
);
