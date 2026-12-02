
import mongoose from "mongoose";

// 1. Package Item Schema
const packageItemSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    weight: {
      type: Number,
      required: true,
      min: 0.01,
    },

    volume: {
      type: Number,
      required: true,
      min: 0.001,
    },
  },
  { _id: false }
);

// 2. Customer Schema
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

// 3. Address Schema
const addressSchema = new mongoose.Schema(
  {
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

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// 4. Main Shipment Schema
const shipmentSchema = new mongoose.Schema(
  {
    shipmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    customer: {
      type: customerSchema,
      required: true,
    },

    origin: {
      type: addressSchema,
      required: true,
    },

    destination: {
      type: addressSchema,
      required: true,
    },

    packageItems: {
      type: [packageItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one package item is required",
      },
    },

    carrierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Carrier",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "READY_FOR_DISPATCH",
        "DISPATCHED",
        "IN_TRANSIT",
        "DELIVERED",
        "CANCELLED",
      ],
      default: "PENDING",
      required: true,
    },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// 5. Indexes
shipmentSchema.index({ status: 1, createdAt: -1 });
shipmentSchema.index({ carrierId: 1, status: 1 });

const Shipment = mongoose.model("Shipment", shipmentSchema);

export default Shipment;
