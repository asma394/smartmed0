import mongoose, { Schema, Document, Types } from "mongoose";

export interface IDoctorSchedule extends Document {
  doctor: Types.ObjectId;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
  maxPatientsPerDay: number;
}

const DoctorScheduleSchema = new Schema<IDoctorSchedule>(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
    },

    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },
    maxPatientsPerDay: {
  type: Number,
  default: 5,
  min: 1,
  required: true,
},
    slotDuration: {
      type: Number,
      default: 30,
      min: 10,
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

DoctorScheduleSchema.index({
  doctor: 1,
  dayOfWeek: 1,
});

const DoctorSchedule =
  mongoose.models.DoctorSchedule ||
  mongoose.model<IDoctorSchedule>(
    "DoctorSchedule",
    DoctorScheduleSchema
  );

export default DoctorSchedule;