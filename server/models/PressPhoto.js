import mongoose from 'mongoose';

/* Foto de prensa de un artista (varias por artista), guardada en la base. Se sirve en /api/press-photos/:id. */
const pressPhotoSchema = new mongoose.Schema(
  {
    artist: { type: mongoose.Schema.Types.ObjectId, ref: 'Artist', required: true, index: true },
    type: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export default mongoose.model('PressPhoto', pressPhotoSchema);
