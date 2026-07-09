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
    const municipioParam = searchParams.get('municipio');

    if (!ufParam) {
      return NextResponse.json({ error: 'Parâmetro UF é obrigatório' }, { status: 400 });
    }

    const { estados, municipios } = await getCapagData();

    let result = null;

    if (municipioParam) {
      // Find municipality
      const normUf = ufParam.toUpperCase();
      const normMun = municipioParam.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

      result = municipios.find((m: any) => {
        const ufKey = findKey(m, 'uf') || 'UF';
        const munKey = findKey(m, 'municipio') || 'Município';
        
        if (!m[ufKey] || !m[munKey]) return false;

        const mUf = String(m[ufKey]).toUpperCase();
        const mMun = String(m[munKey]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

        return mUf === normUf && mMun === normMun;
      });

    } else {
      // Find state
      const normUf = ufParam.toUpperCase();
      result = estados.find((e: any) => {
        const ufKey = findKey(e, 'uf') || 'UF';
        if (!e[ufKey]) return false;
        return String(e[ufKey]).toUpperCase() === normUf;
      });
    }

    if (!result) {
      return NextResponse.json({ error: 'Entidade não encontrada' }, { status: 404 });
    }

    // Extract standardized data
    const data = {
      nota: result[findKey(result, 'classificacao') || 'Classificação da CAPAG'] || 'N/A',
      ind1_nome: 'Indicador I - Endividamento',
      ind1_valor: result[findKey(result, 'nota 1') || 'Nota 1'] || 'N/A',
      ind1_pct: result[findKey(result, 'indicador 1') || 'Indicador 1'] || '',
      ind2_nome: 'Indicador II - Poupança Corrente',
      ind2_valor: result[findKey(result, 'nota 2') || 'Nota 2'] || 'N/A',
      ind2_pct: result[findKey(result, 'indicador 2') || 'Indicador 2'] || '',
      ind3_nome: 'Indicador III - Liquidez Relativa',
      ind3_valor: result[findKey(result, 'nota 3') || 'Nota 3'] || 'N/A',
      ind3_pct: result[findKey(result, 'indicador 3') || 'Indicador 3'] || '',
      icf: result[findKey(result, 'qualidade') || 'Qualidade da informação contábil e fiscal'] || 'N/A',
      observacao: result[findKey(result, 'observacao') || 'Observação'] || ''
    };

    return NextResponse.json(data);

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: 'Erro ao buscar dados da CAPAG' }, { status: 500 });
  }
}
