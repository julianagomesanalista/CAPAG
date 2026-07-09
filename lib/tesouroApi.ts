import fs from 'fs';
import path from 'path';

export async function getCapagData() {
  const dataDir = path.join(process.cwd(), 'data');
  const estadosPath = path.join(dataDir, 'estados.json');
  const municipiosPath = path.join(dataDir, 'municipios.json');
  
  if (!fs.existsSync(estadosPath) || !fs.existsSync(municipiosPath)) {
    throw new Error('Data files not found. Please run the download script first.');
  }

  const estados = JSON.parse(fs.readFileSync(estadosPath, 'utf-8'));
  const municipios = JSON.parse(fs.readFileSync(municipiosPath, 'utf-8'));
  
  return { estados, municipios };
}
