const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const InvoiceSchema = new Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true, // optional, if every invoice number must be unique
    },
    invoiceDate: {
      type: Date,
      required: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

const Invoice = mongoose.model('Invoice', InvoiceSchema);
module.exports = Invoice;
