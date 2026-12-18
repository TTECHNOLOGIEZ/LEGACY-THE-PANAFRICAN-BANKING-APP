// Provider adapters receive opaque case references, never documents.
export async function identityStatus(provider, reference) {
  if (!provider || !reference) return 'unavailable';
  try {
    const result = await provider.lookup(reference);
    if (result?.reference !== reference) return 'unavailable';
    return ['pending', 'review', 'declined', 'verified'].includes(result.status)
      ? result.status : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
