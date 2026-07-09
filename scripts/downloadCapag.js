const axios = require('axios');
const xlsx = require('xlsx');
const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

async function downloadEstados() {
  console.log('Downloading Estados data...');
  const pkgRes = await axios.get('https://www.tesourotransparente.gov.br/ckan/api/3/action/package_show?id=capag-estados');
  const resources = pkgRes.data.result.resources;
  const latestResource = resources[resources.length - 1];
  
  const csvRes = await axios.get(latestResource.url, { responseType: 'text' });
  const parsed = Papa.parse(csvRes.data, {
    header: true,
    skipEmptyLines: true,
  });
  
  fs.writeFileSync(path.join(dataDir, 'estados.json'), JSON.stringify(parsed.data, null, 2));
  console.log('Estados data saved.');
}

async function downloadMunicipios() {
  console.log('Downloading Municipios data (XLSX)...');
  const pkgRes = await axios.get('https://www.tesourotransparente.gov.br/ckan/api/3/action/package_show?id=capag-municipios');
  const resources = pkgRes.data.result.resources;
  const latestResource = resources[resources.length - 1];
  
  const xlsxRes = await axios.get(latestResource.url, { responseType: 'arraybuffer' });
  const workbook = xlsx.read(xlsxRes.data, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  const jsonData = xlsx.utils.sheet_to_json(worksheet, { defval: "", range: 2 });
  
  fs.writeFileSync(path.join(dataDir, 'municipios.json'), JSON.stringify(jsonData, null, 2));
  console.log('Municipios data saved.');
}

async function run() {
  try {
    await downloadEstados();
    await downloadMunicipios();
    console.log('Scraping complete!');
  } catch (err) {
    console.error('Error during scraping:', err.message);
  }
}

run();
