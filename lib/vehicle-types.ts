export const VEHICLE_TYPE_LABELS: Record<string, string> = {
  VanCon: "バンコン",
  CabCon: "キャブコン",
  BusCon: "バスコン",
  Trailer: "トレーラー",
  KeiVan: "軽バン",
  Other: "その他",
}

export const getVehicleTypeLabel = (type: string) => {
  return VEHICLE_TYPE_LABELS[type] ?? type
}
