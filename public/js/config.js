export const config = {
  // List of organisations: key -> { name, source: 'json' | 'sheet', directory | sheetId }.
  organisationsFile: '../data/organisations.json',
  // Folder of the JSON files, relative to js/, resolved with the directory of an organisation.
  dataDirectory: '../data/',
};
