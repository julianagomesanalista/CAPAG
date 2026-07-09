"use client";

import { useState, useEffect } from 'react';
import { SidePanel } from "@/components/ui/side-panel";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { cn } from "@/lib/utils";
const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG",
  "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

export default function CapagPage() {
  const [uf, setUf] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [municipiosList, setMunicipiosList] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMun, setLoadingMun] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);

  // Fetch municipalities when UF changes
  useEffect(() => {
    setMunicipio('');
    setMunicipiosList([]);
    
    if (!uf) return;

    const fetchMunicipios = async () => {
      setLoadingMun(true);
      try {
        const res = await fetch(`/api/municipios?uf=${uf}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setMunicipiosList(data);
      } catch (err) {
        console.error("Erro ao carregar municípios");
      } finally {
        setLoadingMun(false);
      }
    };

    fetchMunicipios();
  }, [uf]);

  const handleSearch = async () => {
    if (!uf) {
      setError('Por favor, selecione uma Unidade Federativa.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let url = `/api/capag?uf=${uf}`;
      if (municipio) {
        url += `&municipio=${encodeURIComponent(municipio)}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao buscar os dados.');
      }

      setResult(data);
      setPanelOpen(false); // Reset panel state on new search
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePanelOpen = () => setPanelOpen(!panelOpen);
  const renderOpenButton = (handleToggle: () => void) => (
    <div
      className={cn(
        "relative flex flex-row items-center w-full justify-center py-6 min-h-[120px]",
        panelOpen ? "" : ""
      )}
    >
      <div className="flex flex-col items-center justify-center text-inherit">
        <span className="text-xs uppercase font-extrabold tracking-[0.2em] opacity-80 mb-1">Nota CAPAG</span>
        <span className="text-[5rem] md:text-[6rem] font-black leading-none drop-shadow-sm">{result?.nota}</span>
      </div>
      <Button
        className="absolute right-6 rounded-full h-[60px] w-[60px] p-0 flex items-center justify-center bg-white/20 hover:bg-white/30 text-inherit shadow-md transition-transform active:scale-95 border border-black/10"
        onClick={handleToggle}
      >
        {panelOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-maximize-icon lucide-maximize"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
        )}
      </Button>
    </div>
  );
  const isNDA = (valor?: string, pct?: string) => {
    const combined = `${valor || ''} ${pct || ''}`.toUpperCase();
    return combined.includes('N/A') || combined.includes('N.D') || combined.includes('N.I.');
  };

  const getGradeClass = (grade: string, isOuter: boolean = false) => {
    if (!grade) return isOuter ? 'bg-black text-white' : 'bg-[#001f3f] text-white';
    const upper = grade.toUpperCase();
    if (upper === 'N/A' || upper.includes('N.D') || upper.includes('N.I.')) {
      return isOuter ? 'bg-[#ffc107] text-[#001f3f]' : 'bg-black text-white';
    }
    if (upper === 'A' || upper === 'A+' || upper === 'A-' || upper === 'B' || upper === 'B+' || upper === 'B-') return 'bg-[#2ecc71] text-white';
    return isOuter ? 'bg-black text-white' : 'bg-[#001f3f] text-white';
  };

  return (
    <main className="relative">
      <div className="hero flex flex-col items-center">
        <div className="flex justify-center mt-2 mb-1">
          <img 
            src="/logo.png" 
            alt="Logo" 
            className="h-[60px] w-auto"
            style={{ filter: 'brightness(0) invert(1)', transform: 'scale(2.5)', transformOrigin: 'center' }}
          />
        </div>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold">Capacidade de Pagamento (CAPAG)</h1>
        <p className="mt-1 text-sm md:text-base opacity-80">Consulte a situação fiscal de Estados e Municípios com base nos dados oficiais do Tesouro Nacional.</p>
      </div>

      <div className="w-full flex justify-center px-4">
        <div className="w-full max-w-6xl mt-8 mb-12 flex flex-col items-center">
          <div className="w-full flex flex-col md:flex-row items-end gap-4 md:gap-6 mb-8 justify-center px-4 sm:px-12 max-w-[1000px] mx-auto">
            
            <div className="w-full md:w-[220px] relative group shrink-0">
              <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">
                Estado
              </label>
              <CustomSelect 
                options={[{ value: '', label: 'Qualquer UF' }, ...UFS.map(st => ({ value: st, label: st }))]}
                value={uf}
                onChange={(val) => setUf(val)}
                placeholder="UF"
                searchable={true}
              />
            </div>

            <div className="flex-1 relative w-full group">
              <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2 ml-1">
                Município <span className="opacity-60 font-medium normal-case tracking-normal text-xs">(Opcional)</span>
              </label>
              <CustomSelect 
                options={[{ value: '', label: 'Qualquer Município' }, ...municipiosList.map(mun => ({ value: mun, label: mun }))]}
                value={municipio}
                onChange={(val) => setMunicipio(val)}
                placeholder={!uf ? 'Aguardando UF...' : loadingMun ? 'Carregando cidades...' : 'Qualquer Município'}
                disabled={!uf || loadingMun}
                searchable={true}
              />
            </div>

            <div className="w-full md:w-auto shrink-0 mt-4 md:mt-0">
              <button 
                onClick={handleSearch}
                disabled={loading}
                className="h-[64px] rounded-[20px] bg-[#001f3f] text-white text-base font-bold uppercase tracking-wide shadow-[0_4px_12px_rgba(0,31,63,0.2)] hover:shadow-[0_6px_16px_rgba(0,31,63,0.3)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none w-full md:w-auto whitespace-nowrap"
                style={{ padding: '0 2.5rem' }}
              >
                {loading ? 'Consultando...' : 'Consultar CAPAG'}
              </button>
            </div>
          </div>

        {error && (
          <div className="w-full p-4 mb-6 rounded-xl bg-red-100 border border-red-200 text-red-700 text-center font-medium shadow-sm max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {result && !loading && (
          <div className="w-full flex justify-center min-h-[400px]" style={{ marginTop: '6rem' }}>
            <SidePanel
              panelOpen={panelOpen}
              handlePanelOpen={handlePanelOpen}
              renderButton={renderOpenButton}
              className={`w-[300px] md:w-[380px] transition-all duration-500 shadow-2xl ${getGradeClass(result.nota, true)}`}
            >
                <div className="flex flex-col gap-5 bg-black/10 backdrop-blur-md mt-2 rounded-[36px] border border-white/20 mx-3 mb-6 shadow-inner" style={{ padding: '2rem' }}>
                  <div className={`rounded-xl flex flex-col sm:flex-row justify-between items-center gap-2 shadow-sm ${isNDA(result.nota, '') ? 'bg-black text-white' : (getGradeClass(result.nota, true).includes('bg-black') ? 'bg-[#001f3f] text-white' : getGradeClass(result.ind1_valor))} `} style={{ padding: '1.5rem 2.5rem' }}>
                    <span className="font-semibold text-inherit">✓ {result.ind1_nome}</span>
                    <span className={`font-bold text-lg ${isNDA(result.ind1_valor, result.ind1_pct) ? 'text-[#ffc107]' : 'text-inherit'}`}>{result.ind1_valor} {result.ind1_pct ? `(${result.ind1_pct})` : ''}</span>
                  </div>

                  <div className={`rounded-xl flex flex-col sm:flex-row justify-between items-center gap-2 shadow-sm ${isNDA(result.nota, '') ? 'bg-black text-white' : (getGradeClass(result.nota, true).includes('bg-black') ? 'bg-[#001f3f] text-white' : getGradeClass(result.ind2_valor))} `} style={{ padding: '1.5rem 2.5rem' }}>
                    <span className="font-semibold text-inherit">✓ {result.ind2_nome}</span>
                    <span className={`font-bold text-lg ${isNDA(result.ind2_valor, result.ind2_pct) ? 'text-[#ffc107]' : 'text-inherit'}`}>{result.ind2_valor} {result.ind2_pct ? `(${result.ind2_pct})` : ''}</span>
                  </div>

                  <div className={`rounded-xl flex flex-col sm:flex-row justify-between items-center gap-2 shadow-sm ${isNDA(result.nota, '') ? 'bg-black text-white' : (getGradeClass(result.nota, true).includes('bg-black') ? 'bg-[#001f3f] text-white' : getGradeClass(result.ind3_valor))} `} style={{ padding: '1.5rem 2.5rem' }}>
                    <span className="font-semibold text-inherit">✓ {result.ind3_nome}</span>
                    <span className={`font-bold text-lg ${isNDA(result.ind3_valor, result.ind3_pct) ? 'text-[#ffc107]' : 'text-inherit'}`}>{result.ind3_valor} {result.ind3_pct ? `(${result.ind3_pct})` : ''}</span>
                  </div>

                  <div className={`rounded-xl flex flex-col sm:flex-row justify-between items-center gap-2 shadow-sm mt-2 ${isNDA(result.nota, '') ? 'bg-black text-white' : (getGradeClass(result.nota, true).includes('bg-black') ? 'bg-[#001f3f] text-white' : 'bg-[#001f3f] text-white')} `} style={{ padding: '1.5rem 2.5rem' }}>
                    <span className="font-semibold text-white">✓ Ranking da Qualidade Fiscal</span>
                    <span className={`font-bold text-lg ${isNDA(result.icf, '') ? 'text-[#ffc107]' : 'text-white'}`}>{result.icf}</span>
                  </div>
                  
                  {result.observacao && (
                    <div className="text-sm text-white/90 bg-black/20 rounded-xl" style={{ padding: '1.5rem', marginTop: '1rem' }}>
                      <strong>Observação:</strong> {result.observacao}
                    </div>
                  )}
                </div>
              </SidePanel>
          </div>
        )}
      </div>
      </div>
      <div style={{ height: '100px', width: '100%' }}></div>
    </main>
  );
}
