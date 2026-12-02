import mongoose from "mongoose";

const carrierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      enum: ["DHL", "FEDEX", "UPS", "USPS", "BLUEDART","XPO",],
    },
    contactPerson: {
      type: String,
    },
    phone: {
      type: String,
    },
    email: {
      type: String,
    },
    serviceTypes: {
      type: [String],
      enum: ["FTL", "LTL", "AIR"],
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Carrier", carrierSchema);
