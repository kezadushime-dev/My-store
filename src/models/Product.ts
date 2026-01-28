import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description?: string;
  price: number;
  category: mongoose.Types.ObjectId;
  vendorId: mongoose.Types.ObjectId;
  inStock: boolean;
  stock: number;
  images: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema: Schema = new Schema(
  {
    name: { 
      type: String, 
      required: [true, "Izina ry'igicuruzwa rirakenewe"],
      trim: true,
      index: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    price: { 
      type: Number, 
      required: [true, "Igiciro kirakenewe"],
      min: [0, "Price must be a positive number"],
      index: true
    },
    category: { 
      type: Schema.Types.ObjectId, 
      ref: 'Category',
      required: [true, "Category ID irakenewe"],
      index: true
    },
    vendorId: { 
      type: Schema.Types.ObjectId, 
      ref: 'User', 
      required: [true, "Vendor ID irakenewe"],
      index: true
    },
    inStock: { 
      type: Boolean, 
      default: true 
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    images: [{
      type: String,
       default:
        "https://mmi-global.com/wp-content/uploads/2020/05/default-product-image.jpg"
      
    },]
  },
  { 
    timestamps: true 
  }
);

// Add text index for search
ProductSchema.index({ name: 'text', description: 'text' });
// Compound indexes for common queries
ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ vendorId: 1, createdAt: -1 });

export default mongoose.model<IProduct>('Product', ProductSchema);