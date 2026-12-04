
import mongoose from "mongoose";

const dispatchSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
    },

    carrierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Carrier",
      required: true,
    },

    status: {
      type: String,
      enum: ["SUCCESS"],
      default: "SUCCESS",
      required: true,
    },

    requestDetails: {
      shipmentNumber: {
        type: String,
        required: true,
      },
    },

    responseDetails: {
      message: {
        type: String,
        required: true,
      },
    },

    errorMessage: {
      type: String,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

dispatchSchema.index({ shipmentId: 1, createdAt: -1 });

const Dispatch = mongoose.model("Dispatch", dispatchSchema);

export default Dispatch;
