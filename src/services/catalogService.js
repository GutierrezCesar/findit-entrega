export function consultaCatalogo(client) {
  return client.rpc('findit_catalog').order('incident_date', { ascending: false }).order('id')
}
