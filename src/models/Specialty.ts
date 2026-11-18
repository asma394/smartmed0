import mongoose, { Schema, Document } from "mongoose";

export interface ISpecialty extends Document {
  name: string;
  description?: string;
  isActive: boolean;
}

const SpecialtySchema = new Schema<ISpecialty>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Specialty =
  mongoose.models.Specialty ||
  mongoose.model<ISpecialty>("Specialty", SpecialtySchema);

export default Specialty;