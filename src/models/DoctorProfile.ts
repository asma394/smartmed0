import mongoose, { Schema, Document, Types } from "mongoose";

export interface IDoctorProfile extends Document {
  user: Types.ObjectId;
  specialty: Types.ObjectId;
  description?: string;
  address: string;
  city: string;
  consultationPrice?: number;
  isVerified: boolean;
}

const DoctorProfileSchema = new Schema<IDoctorProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    specialty: {
  type: Schema.Types.ObjectId,
  ref: "Specialty",
  required: true,
},

    description: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    consultationPrice: {
      type: Number,
      min: 0,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const DoctorProfile =
  mongoose.models.DoctorProfile ||
  mongoose.model<IDoctorProfile>("DoctorProfile", DoctorProfileSchema);

export default DoctorProfile;