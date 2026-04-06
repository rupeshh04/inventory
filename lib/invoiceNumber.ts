import { connectDB } from './db';
import mongoose from 'mongoose';

async function getNextSequence(counterName: string): Promise<number> {
  const Counter = mongoose.models.Counter ||
    mongoose.model('Counter', new mongoose.Schema({
      _id: String,
      seq: { type: Number, default: 0 },
    }));
  const counter = await Counter.findByIdAndUpdate(
    counterName,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
}

export async function generateInvoiceNumber(): Promise<string> {
  await connectDB();
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`invoice-${year}`);
  return `INV-${year}-${String(seq).padStart(4, '0')}`;
}

export async function generatePurchaseNumber(): Promise<string> {
  await connectDB();
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`purchase-${year}`);
  return `PUR-${year}-${String(seq).padStart(4, '0')}`;
}
