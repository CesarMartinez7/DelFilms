const key = "df:continue";
export function historyItems() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data.filter(item =>
      /^(movie\/\d+|tv\/\d+\/\d+\/\d+)$/.test(item?.mediaKey) &&
      typeof item.title === "string" && typeof item.host === "string"
    ) : [];
  } catch {
    return [];
  }
}

export function updateHistory(mediaKey, entry) {
  const id = mediaKey.split("/").slice(0, 2).join("/") + "/";
  const items = historyItems().filter(item => entry
    ? !(item.mediaKey + "/").startsWith(id)
    : item.mediaKey !== mediaKey);
  if (entry) items.unshift({ ...entry, mediaKey });
  try {
    localStorage.setItem(key, JSON.stringify(items.slice(0, 20)));
  } catch {
    // La reproducción sigue disponible sin almacenamiento local.
  }
  return items;
}
