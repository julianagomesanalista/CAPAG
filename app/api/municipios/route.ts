import { NextResponse } from 'next/server';
import { getCapagData } from '@/lib/tesouroApi';

// Helper to find a key in an object case-insensitively and ignoring accents
function findKey(obj: any, search: string, exclude: string = 'codigo') {
  const normalizedSearch = search.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  for (const key of Object.keys(obj)) {
    const normalizedKey = key.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (normalizedKey.includes(normalizedSearch) && !normalizedKey.includes(exclude)) {
      return key;
    }
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ufParam = searchParams.get('uf');

    if (!ufParam) {
      return NextResponse.json({ error: 'Parâmetro UF é obrigatório' }, { status: 400 });
    }

    const { municipios } = await getCapagData();
    const normUf = ufParam.toUpperCase();

    // Extract all municipalities for this UF
    const munList = new Set<string>();

    for (const m of municipios) {
      const ufKey = findKey(m, 'uf') || 'UF';
      const munKey = findKey(m, 'municipio') || 'Município';
      
      if (!m[ufKey] || !m[munKey]) continue;

      if (String(m[ufKey]).toUpperCase() === normUf) {
        munList.add(String(m[munKey]));
      }
    }

    // Sort alphabetically
    const sortedMunicipios = Array.from(munList).sort((a, b) => a.localeCompare(b));

    return NextResponse.json(sortedMunicipios);

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: 'Erro ao buscar municípios' }, { status: 500 });
  }
}
