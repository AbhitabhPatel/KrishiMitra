
import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Search,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchGovernmentSchemes,
  type GovernmentScheme,
} from '../services/api';

export const GovernmentSchemesPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [selectedScheme, setSelectedScheme] =
    useState<GovernmentScheme | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadSchemes = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await fetchGovernmentSchemes();

        if (isMounted) {
          setSchemes(data);
          setSelectedScheme(data[0] ?? null);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load government schemes.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSchemes();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredSchemes = schemes.filter((scheme) => {
    const q = searchQuery.toLowerCase().trim();

    return (
      scheme.name.toLowerCase().includes(q) ||
      (scheme.shortName ?? '').toLowerCase().includes(q) ||
      scheme.benefits.toLowerCase().includes(q)
    );
  });

  const requiredDocuments =
    selectedScheme?.documentsRequired ??
    selectedScheme?.requiredDocuments ??
    [];

  const officialUrl =
    selectedScheme?.officialUrl ??
    selectedScheme?.officialLink;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-900 to-emerald-900 text-white shadow-xl">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-purple-100">
            Direct Benefit Transfer &amp; Subsidies Portal
          </span>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
            {t('gov_schemes')} (सरकारी योजनाएं एवं सब्सिडी)
          </h1>

          <p className="text-xs sm:text-sm text-purple-100 max-w-xl">
            Explore agricultural support programmes, review eligibility
            conditions, and check required application documents.
          </p>
        </div>
      </div>

      {/* Loading and error states */}
      {loading && (
        <div className="p-6 text-center text-sm text-stone-500">
          Loading government schemes...
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
          <button
            onClick={() => {
              setLoading(true);
              setError('');
              fetchGovernmentSchemes()
                .then((data) => {
                  setSchemes(data);
                  setSelectedScheme(data[0] ?? null);
                })
                .catch((err: unknown) => {
                  setError(
                    err instanceof Error
                      ? err.message
                      : 'Failed to load schemes.'
                  );
                })
                .finally(() => setLoading(false));
            }}
            className="ml-2 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && schemes.length === 0 && (
        <div className="p-6 text-center rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <p className="font-semibold text-stone-700 dark:text-stone-200">
            No government schemes found.
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Add scheme records to the database and try again.
          </p>
        </div>
      )}

      {!loading && !error && schemes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scheme directory */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scheme name (PM-KISAN, KCC, Solar...)"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-3">
              {filteredSchemes.map((scheme) => {
                const isSelected = selectedScheme?.id === scheme.id;

                return (
                  <button
                    key={scheme.id}
                    type="button"
                    onClick={() => setSelectedScheme(scheme)}
                    className={`w-full text-left p-5 rounded-3xl border transition-all ${
                      isSelected
                        ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 shadow-md'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300">
                            {scheme.shortName || scheme.category}
                          </span>

                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            Government Scheme
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                          {scheme.name}
                        </h3>

                        <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed line-clamp-2">
                          {scheme.benefits}
                        </p>
                      </div>

                      <ChevronRight className="w-5 h-5 text-stone-400 shrink-0 self-center" />
                    </div>
                  </button>
                );
              })}

              {filteredSchemes.length === 0 && (
                <p className="text-sm text-center text-stone-500 p-5">
                  No matching schemes found.
                </p>
              )}
            </div>
          </div>

          {/* Selected scheme details */}
          <div className="lg:col-span-5 space-y-4">
            {selectedScheme ? (
              <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-5 text-xs">
                <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                      {selectedScheme.shortName || selectedScheme.category}
                    </span>

                    <span className="text-[11px] text-stone-400 font-semibold">
                      Scheme Details
                    </span>
                  </div>

                  <h2 className="text-lg font-black text-stone-900 dark:text-stone-100">
                    {selectedScheme.name}
                  </h2>
                </div>

                {/* Benefits */}
                <div className="space-y-1.5">
                  <span className="font-bold text-stone-500 uppercase tracking-wider text-[10px] block">
                    Direct Benefits &amp; Assistance
                  </span>

                  <p className="text-stone-800 dark:text-stone-200 leading-relaxed font-semibold">
                    {selectedScheme.benefits}
                  </p>
                </div>

                {/* Eligibility */}
                <div className="space-y-1.5">
                  <span className="font-bold text-stone-500 uppercase tracking-wider text-[10px] block">
                    Eligibility Conditions
                  </span>

                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                    {selectedScheme.eligibility?.length
                      ? selectedScheme.eligibility.join(' • ')
                      : 'Eligibility information is not available.'}
                  </p>
                </div>

                {/* Documents */}
                <div className="space-y-2">
                  <span className="font-bold text-stone-500 uppercase tracking-wider text-[10px] block">
                    Mandatory Application Documents
                  </span>

                  <div className="space-y-1.5">
                    {requiredDocuments.length > 0 ? (
                      requiredDocuments.map((doc, idx) => (
                        <div
                          key={`${doc}-${idx}`}
                          className="flex items-center gap-2 text-stone-700 dark:text-stone-300"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span>{doc}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-stone-500">
                        Document information is not available.
                      </p>
                    )}
                  </div>
                </div>

                {/* Farmer profile */}
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-emerald-900 dark:text-emerald-300 text-[11px]">
                      Farmer Profile
                    </span>
                  </div>

                  <p className="text-[11px] text-stone-600 dark:text-stone-300">
                    {farmerProfile?.fullName || 'Farmer'}
                    {' • '}
                    {farmerProfile?.landArea ?? '—'} Acres
                    {' • '}
                    {farmerProfile?.state || 'State not specified'}
                  </p>

                  <p className="text-[10px] text-stone-500 dark:text-stone-400">
                    Review the listed eligibility conditions. This profile
                    summary does not confirm eligibility for the scheme.
                  </p>
                </div>

                {/* Official link */}
                {officialUrl && (
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    <span>Visit Official Application Portal</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ) : (
              <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm text-stone-500">
                Select a scheme to view its details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
