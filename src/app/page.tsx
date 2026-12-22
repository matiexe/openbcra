import type { Metadata } from 'next';
import Link from 'next/link';
import { getPlazosFijos } from '@/services/bcraApi';
import { PlazoFijo } from '@/types/bcra';
import { Landmark, ShieldCheck, Activity, TrendingUp } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import PlazosFijosClient, { PlazosFijosByCategory, PlazoFijoSummary, PFTipo } from '@/components/PlazosFijosClient';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

function buildPlazosFijosSummary(plazosFijos: PlazoFijo[]): PlazosFijosByCategory {
  const categories: PFTipo[] = ['PESOS', 'UVA', 'OTROS'];
  const result = {} as PlazosFijosByCategory;

  for (const category of categories) {
    const bankMap = new Map<number, PlazoFijoSummary>();

    for (const pf of plazosFijos) {
      if ((pf.montoMinimoInvertir ?? 0) > 1000000) continue;

      const desc = (pf.nombreCompleto || pf.nombreCorto || '').toUpperCase();
      const denom = (pf.denominacion || '').toUpperCase();

      const matches =
        category === 'PESOS'
          ? !desc.includes('UVA') && !denom.includes('DOLAR') && !denom.includes('USD')
          : category === 'UVA'
            ? desc.includes('UVA')
            : denom.includes('DOLAR') || denom.includes('USD');

      if (!matches) continue;

      const tea = pf.tasaEfectivaAnualMinima ?? 0;
      const current = bankMap.get(pf.codigoEntidad);
      if (!current || tea > current.tasaEfectivaAnualMinima) {
        bankMap.set(pf.codigoEntidad, {
          codigoEntidad: pf.codigoEntidad,
          descripcionEntidad: pf.descripcionEntidad,
          nombreCorto: pf.nombreCorto,
          tasaEfectivaAnualMinima: tea,
        });
      }
    }

    result[category] = Array.from(bankMap.values())
      .sort((a, b) => b.tasaEfectivaAnualMinima - a.tasaEfectivaAnualMinima)
      .slice(0, 16);
  }

  return result;
}

export default async function Home() {
  const plazosFijos: PlazoFijo[] = await getPlazosFijos();

  const entidadesMap = new Map<number, string>();
  for (const pf of plazosFijos) {
    if (!entidadesMap.has(pf.codigoEntidad)) {
      entidadesMap.set(pf.codigoEntidad, pf.descripcionEntidad);
    }
  }
  const entidades = Array.from(entidadesMap.entries()).map(([codigo, nombre]) => ({ codigo, nombre }));
  const plazosFijosByCategory = buildPlazosFijosSummary(plazosFijos);

  return (
    <div className="space-y-12 animate-fadeIn">
      <header className="space-y-6 w-full">
        <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight text-slate-900 leading-tight">
          Régimen de Transparencia
        </h1>
        <p className="text-lg text-slate-500 font-medium max-w-3xl leading-relaxed">
          Portal OPEN BCRA: accedé al informe consolidado de productos financieros, comisiones y tasas de interés reportadas oficialmente por las entidades reguladas por el Banco Central de la República Argentina.
        </p>
        
        <div className="pt-4 w-full">
          <SearchBar entidades={entidades} />
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-blue-600 text-white p-8 rounded-ux shadow-xl shadow-blue-500/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform text-white">
               <Landmark size={80} fill="currentColor" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Entidades Habilitadas</p>
            <h3 className="text-4xl font-display font-black tracking-tighter">{entidades.length}</h3>
            <p className="text-xs font-medium mt-2 opacity-80 italic">Normativa BCRA vigente</p>
         </div>
         <div className="bg-white border border-slate-200 p-8 rounded-ux shadow-sm group hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
               <Activity size={24} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Última Actualización</p>
            <h3 className="text-xl font-display font-bold text-slate-900">{new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</h3>
         </div>
         <div className="bg-white border border-slate-200 p-8 rounded-ux shadow-sm group hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
               <ShieldCheck size={24} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Datos Verificados</p>
            <h3 className="text-xl font-display font-bold text-slate-900">100% Oficial</h3>
         </div>
      </div>

      <section className="space-y-8 pt-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
           <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-3">
              <TrendingUp className="text-blue-600" size={20} /> Comparativa de Plazos Fijos (TEA)
           </h2>
        </div>

        <PlazosFijosClient initialData={plazosFijosByCategory} />
      </section>

      <section className="bg-white border border-slate-200 rounded-ux p-8 space-y-4 shadow-sm">
        <h2 className="text-xl font-display font-bold text-slate-900">
          Herramientas de Datos Abiertos del Sistema Financiero
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          OPEN BCRA reúne información pública provista por las APIs oficiales del Banco Central para facilitar la comparación transparente de bancos y entidades financieras en Argentina. Además del ranking de plazos fijos en pesos, UVA y dólares, podés utilizar el{' '}
          <Link href="/comparar" className="text-blue-600 font-semibold hover:underline">
            comparador de tasas y comisiones
          </Link>{' '}
          para contrastar préstamos, tarjetas de crédito, cajas de ahorro y paquetes de productos entre entidades, verificar tu situación en la{' '}
          <Link href="/consulta" className="text-blue-600 font-semibold hover:underline">
            Central de Deudores y cheques rechazados
          </Link>
          , y consultar{' '}
          <Link href="/cambiarias" className="text-blue-600 font-semibold hover:underline">
            estadísticas cambiarias
          </Link>{' '}
          y{' '}
          <Link href="/monetarias" className="text-blue-600 font-semibold hover:underline">
            variables monetarias
          </Link>{' '}
          actualizadas.
        </p>
      </section>
    </div>
  );
}
