/* Rutas del presskit, iguales para el artista (/api/me/…) y el admin (/api/admin/artists/:slug/…).
   find(req) devuelve el artista (documento) o null. */
import { presskitForm, applyPresskit, fillCovers, addPressPhoto, removePressPhoto, orderPressPhotos, photoView } from '../presskit.js';

export function presskitRoutes(router, base, find) {
  const load = async (req, res) => {
    const artist = await find(req);
    if (!artist) res.status(404).json({ error: 'Artista no encontrado' });
    return artist;
  };
  const photos = (artist) => ({ photos: artist.presskit.photos.map(photoView) });

  router.get(`${base}/presskit`, async (req, res) => {
    const artist = await load(req, res);
    if (artist) res.json(presskitForm(artist));
  });

  router.put(`${base}/presskit`, async (req, res) => {
    const artist = await load(req, res);
    if (!artist) return;
    applyPresskit(artist, req.body || {});
    await artist.validate(); // errores de validación antes de salir a buscar carátulas
    if (req.body?.releases !== undefined) await fillCovers(artist);
    await artist.save();
    res.json(presskitForm(artist));
  });

  // { image: "data:image/jpeg;base64,…", w, h }
  router.post(`${base}/press-photos`, async (req, res) => {
    const artist = await load(req, res);
    if (!artist) return;
    await addPressPhoto(artist, req.body || {});
    await artist.save();
    res.status(201).json(photos(artist));
  });

  // { ids: [...] } en el nuevo orden
  router.put(`${base}/press-photos`, async (req, res) => {
    const artist = await load(req, res);
    if (!artist) return;
    orderPressPhotos(artist, req.body?.ids);
    await artist.save();
    res.json(photos(artist));
  });

  router.delete(`${base}/press-photos/:id`, async (req, res) => {
    const artist = await load(req, res);
    if (!artist) return;
    await removePressPhoto(artist, req.params.id);
    await artist.save();
    res.json(photos(artist));
  });
}
