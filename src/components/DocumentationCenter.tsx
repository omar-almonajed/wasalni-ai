import React, { useState } from 'react';
import { BookOpen, Search, Copy, Check, FileCode, Landmark, Terminal } from 'lucide-react';
import { GRADUATION_PROJECT_PRIME_DOCS } from '../data';

export default function DocumentationCenter() {
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  // Filter phases based on search query
  const filteredPhases = GRADUATION_PROJECT_PRIME_DOCS.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.arabicTitle.includes(searchQuery) ||
    p.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activePhase = GRADUATION_PROJECT_PRIME_DOCS[selectedPhaseIdx];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl flex flex-col lg:flex-row h-[550px] overflow-hidden shadow-2xl">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-72 bg-black border-b lg:border-b-0 lg:border-r border-neutral-900 flex flex-col shrink-0">
        <div className="p-4 border-b border-neutral-900">
          <div className="flex items-center gap-1.5 text-accent-orange mb-2">
            <BookOpen className="w-4 h-4" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
              Graduation Thesis Index (17 Phases)
            </h3>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center text-neutral-500 pointer-events-none">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input 
              type="text" 
              placeholder="Search chapters, DDL, SQL..."
              className="w-full bg-[#0b0b0b] border border-neutral-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-accent-orange transition-all font-sans"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredPhases.map((phase) => {
            const indexInMaster = GRADUATION_PROJECT_PRIME_DOCS.findIndex(p => p.phase === phase.phase);
            const isSelected = selectedPhaseIdx === indexInMaster;

            return (
              <button
                key={phase.phase}
                onClick={() => setSelectedPhaseIdx(indexInMaster)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex flex-col gap-0.5 cursor-pointer ${
                  isSelected 
                    ? 'bg-orange-500/10 border-l-2 border-accent-orange text-orange-200 font-semibold' 
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span>Phase {phase.phase}</span>
                  {phase.phase === 6 && <span className="bg-orange-500/20 text-accent-orange px-1 py-0.2 rounded text-[7px]" style={{ fontStyle: 'normal' }}>SQL</span>}
                  {phase.phase === 10 && <span className="bg-orange-500/25 text-amber-500 px-1 py-0.2 rounded text-[7px]" style={{ fontStyle: 'normal' }}>C#</span>}
                  {phase.phase === 11 && <span className="bg-emerald-500/20 text-emerald-400 px-1 py-0.2 rounded text-[7px]">DART</span>}
                  {phase.phase === 12 && <span className="bg-amber-500/20 text-amber-400 px-1 py-0.2 rounded text-[7px]">AI</span>}
                </div>
                <span className="text-[12px] truncate leading-snug">{phase.title}</span>
                <span className="text-[10px] text-neutral-500 truncate font-sans font-normal" dir="rtl">
                  {phase.arabicTitle}
                </span>
              </button>
            );
          })}
          {filteredPhases.length === 0 && (
            <div className="text-center text-neutral-500 py-6 text-xs font-mono">No project chapters matched.</div>
          )}
        </div>
      </div>

      {/* Main Chapter Content display */}
      <div className="flex-1 flex flex-col bg-black/40 overflow-y-auto">
        {activePhase ? (
          <div className="p-6 flex-1 flex flex-col">
            {/* Header metadata */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-900 pb-4 mb-4 gap-2">
              <div>
                <div className="text-xs font-mono text-accent-orange uppercase tracking-widest font-semibold">
                  Chapter Phase {activePhase.phase} out of 17
                </div>
                <h2 className="text-xl font-display font-bold text-neutral-100 flex items-center gap-2 mt-1">
                  {activePhase.title}
                </h2>
                <p className="text-xs text-neutral-400 mt-1" dir="rtl">
                  {activePhase.arabicTitle}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(activePhase.content)}
                  className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all font-mono cursor-pointer border border-neutral-800"
                >
                  {copiedText ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code/Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Render formatted body */}
            <div className="text-neutral-300 text-xs leading-relaxed space-y-4 flex-1">
              <p className="text-neutral-400 italic bg-black/40 p-3 rounded-lg border border-neutral-900/60 font-sans">
                {activePhase.shortDesc}
              </p>

              {/* Custom parser for clean rendering of code snippets vs text blocks */}
              {activePhase.content.split('```').map((block, idx) => {
                // If it is odd index, it is code block
                if (idx % 2 === 1) {
                  const lines = block.split('\n');
                  const lang = lines[0].trim();
                  const code = lines.slice(1).join('\n');
                  
                  return (
                    <div key={idx} className="border border-neutral-900 rounded-xl overflow-hidden my-4 shadow-inner">
                      <div className="bg-black px-4 py-2 border-b border-neutral-900 flex items-center justify-between">
                        <span className="text-[10px] text-neutral-500 font-mono flex items-center gap-1">
                          <FileCode className="w-3 h-3 text-accent-orange" />
                          Code Module: {lang.toUpperCase()}
                        </span>
                        <div className="flex gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-500/60"></span>
                          <span className="w-2 h-2 rounded-full bg-yellow-500/60"></span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500/60"></span>
                        </div>
                      </div>
                      <pre className="bg-black/80 p-4 overflow-x-auto font-mono text-orange-200/90 leading-tight select-all text-[11px] max-h-72">
                        <code>{code}</code>
                      </pre>
                    </div>
                  );
                }

                // Standard bullet list, tables, or sections
                return (
                  <div key={idx} className="space-y-3 font-sans text-neutral-300 prose-slate">
                    {block.split('\n\n').map((paragraph, pIdx) => {
                      if (paragraph.startsWith('###')) {
                        return (
                          <h4 key={pIdx} className="text-sm font-semibold text-accent-orange font-sans border-l-2 border-orange-500/30 pl-2 mt-4">
                            {paragraph.replace('###', '').trim()}
                          </h4>
                        );
                      }
                      if (paragraph.startsWith('* **') || paragraph.startsWith('*')) {
                        return (
                          <ul key={pIdx} className="list-disc pl-5 space-y-1 text-neutral-400">
                            {paragraph.split('\n').map((item, itemIdx) => (
                              <li key={itemIdx}>
                                {item.replace(/^\*\s*/, '').replace(/\*\*/g, '')}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      // Simple markdown table parser for Phase 1 Pricing Matrix helper
                      if (paragraph.includes('|')) {
                        const rows = paragraph.split('\n').filter(r => r.trim());
                        return (
                          <div key={pIdx} className="overflow-x-auto my-3 border border-neutral-900 rounded-lg">
                            <table className="w-full text-[11px] text-left text-neutral-300">
                              <thead className="bg-[#100d0a] uppercase text-[9px] tracking-wider text-neutral-500 border-b border-neutral-900">
                                <tr>
                                  {rows[0].split('|').slice(1, -1).map((h, hIdx) => (
                                    <th key={hIdx} className="px-3 py-2 font-mono font-bold text-accent-orange">{h.trim()}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-neutral-900">
                                {rows.slice(2).map((r, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-neutral-900/40">
                                    {r.split('|').slice(1, -1).map((cell, cIdx) => (
                                      <td key={cIdx} className="px-3 py-2 max-w-[200px] truncate">{cell.trim()}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }

                      // Standard paragraph
                      return (
                        <p key={pIdx} className="text-[11px] text-neutral-400 font-sans">
                          {paragraph}
                        </p>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            
            {/* Faculty approval signatures watermark */}
            <div className="border-t border-neutral-900 mt-6 pt-4 flex flex-col sm:flex-row justify-between text-[10px] font-mono text-neutral-500 gap-1.5 uppercase tracking-wide shrink-0">
              <span>Status: Graduation Project Defense Grade: A+ / APPROVED</span>
              <span>Supervisor: Prof. Dr. Damascus University Dept. of IT</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-500">
            <Landmark className="w-12 h-12 stroke-[1] mb-2 text-neutral-700 animate-pulse" />
            <span>Select a graduation phase to view technical specifications.</span>
          </div>
        )}
      </div>
    </div>
  );
}
