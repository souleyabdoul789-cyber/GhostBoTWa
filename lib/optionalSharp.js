let sharpPromise;

export async function getSharpFactory() {
  if (!sharpPromise) {
    sharpPromise = import('sharp')
      .then(module => module.default || module)
      .catch(() => null);
  }
  return sharpPromise;
}
