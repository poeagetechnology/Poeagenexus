let pending;
// Land dots: Int16 pairs of longitude and latitude in 1/100 degree (see scripts/build-globe-data.js).
export function loadLandData() {
  pending ??= fetch('/globe/land.bin')
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('Globe data missing'))))
    .then((buffer) => new Int16Array(buffer))
    .catch((err) => {
      pending = undefined;
      throw err;
    });
  return pending;
}
