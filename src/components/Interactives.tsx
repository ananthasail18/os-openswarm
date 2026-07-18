/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Play, PlayCircle, SkipForward, ArrowRight, RefreshCw, AlertTriangle, Cpu, HardDrive, BrainCircuit } from "lucide-react";
import { TopicId } from "../types";

interface InteractivesProps {
  topicId: TopicId;
}

export default function Interactives({ topicId }: InteractivesProps) {
  // Generic states for simulators
  const [resetKey, setResetKey] = useState<number>(0);

  useEffect(() => {
    // Reset internal simulation states when topic selection changes
    setResetKey((prev) => prev + 1);
  }, [topicId]);

  return (
    <div key={resetKey} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mt-6 select-none shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Hands-on visual simulation
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            Manipulate parameters dynamically to visualize memory management behaviors in real-time.
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-xs min-h-[350px] flex flex-col justify-between">
        {/* Render specific simulation based on Topic ID */}
        {topicId === "paging" && <PagingSimulator />}
        {topicId === "page_tables" && <PageTablesSimulator />}
        {topicId === "address_translation" && <AddressTranslationSimulator />}
        {topicId === "segmentation" && <SegmentationSimulator />}
        {topicId === "fragmentation" && <FragmentationSimulator />}
        {topicId === "first_fit" && <FitSimulator type="first" />}
        {topicId === "best_fit" && <FitSimulator type="best" />}
        {topicId === "worst_fit" && <FitSimulator type="worst" />}
        {topicId === "demand_paging" && <DemandPagingSimulator />}
        {topicId === "page_fault_handling" && <PageFaultHandlingSimulator />}
        {topicId === "fifo" && <ReplacementSimulator type="fifo" />}
        {topicId === "lru" && <ReplacementSimulator type="lru" />}
        {topicId === "optimal_replacement" && <ReplacementSimulator type="opt" />}
        {topicId === "thrashing" && <ThrashingSimulator />}
        {topicId === "tlb_access" && <TlbSimulator />}
        {![
          "paging", "page_tables", "address_translation", "segmentation", "fragmentation",
          "first_fit", "best_fit", "worst_fit", "demand_paging", "page_fault_handling",
          "fifo", "lru", "optimal_replacement", "thrashing", "tlb_access"
        ].includes(topicId) && (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-slate-400">
             <div className="bg-slate-100 p-4 rounded-full mb-4">
                <BrainCircuit className="h-10 w-10 text-slate-400" />
             </div>
             <p className="text-sm font-bold text-slate-600">Custom Simulation Unavailable</p>
             <p className="text-xs mt-2 max-w-sm text-center font-medium leading-relaxed">
               Interactive visual simulations are handcrafted for core OS topics. For this dynamically generated session, please explore the <span className="font-bold text-indigo-500">Syllabus Slides</span> or <span className="font-bold text-indigo-500">Briefing Cards</span> instead.
             </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 1. Paging Simulator
// ==========================================
function PagingSimulator() {
  const [selectedPage, setSelectedPage] = useState<number>(0);
  const pageMap: Record<number, number> = {
    0: 2,
    1: 5,
    2: 1,
    3: 7,
    4: 0,
    5: 3,
    6: 6,
    7: 4,
  };
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetFrame, setTargetFrame] = useState<number | null>(null);

  const triggerTranslation = () => {
    setIsTranslating(true);
    setTargetFrame(null);
    setTimeout(() => {
      setTargetFrame(pageMap[selectedPage]);
      setIsTranslating(false);
    }, 800);
  };

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-3 gap-6">
        {/* Logical Pages */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
            Logical Pages
          </h4>
          <div className="space-y-1.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedPage(idx)}
                className={`w-full py-2 px-3 text-xs font-semibold rounded-lg border text-left flex justify-between items-center transition-all ${
                  selectedPage === idx
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <span>Page {idx}</span>
                <span className="text-[10px] opacity-70">Logical</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Page Table Lookups */}
        <div className="space-y-2 flex flex-col justify-start">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
            Page Table Map
          </h4>
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                  <th className="py-2 px-1">Page</th>
                  <th className="py-2 px-1">Frame No.</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(pageMap).map(([p, f]) => {
                  const isActive = Number(p) === selectedPage;
                  return (
                    <tr
                      key={p}
                      className={`border-b border-slate-150 transition-colors ${
                        isActive
                          ? "bg-slate-900/10 font-bold text-slate-900 border-indigo-500"
                          : "text-slate-600"
                      }`}
                    >
                      <td className="py-2 font-mono">P{p}</td>
                      <td className="py-2 font-mono text-indigo-650">F{f}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Physical RAM Frames */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
            Physical RAM
          </h4>
          <div className="space-y-1.5">
            {Array.from({ length: 8 }).map((_, fIdx) => {
              const matchesSelected = targetFrame === fIdx;
              return (
                <div
                  key={fIdx}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border flex justify-between items-center transition-all duration-350 ${
                    matchesSelected
                      ? "bg-emerald-600 text-white border-emerald-600 scale-102 shadow animate-pulse"
                      : "bg-slate-50 border-slate-200 text-slate-400"
                  }`}
                >
                  <span>Frame {fIdx}</span>
                  <span className="text-[9px] uppercase tracking-wider">
                    {matchesSelected ? "PAGE LOADED" : "VACANT"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-150 flex items-center justify-between">
        <div className="text-xs text-slate-500 font-medium">
          Logical page <strong className="text-slate-800 font-bold">Page {selectedPage}</strong> maps to Physical frame <strong className="text-indigo-600 font-extrabold">Frame {pageMap[selectedPage]}</strong>.
        </div>
        <button
          onClick={triggerTranslation}
          disabled={isTranslating}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
        >
          {isTranslating ? (
            <>
              <RefreshCw className="h-4.5 w-4.5 animate-spin" />
              <span>MMU Lookup...</span>
            </>
          ) : (
            <>
              <SkipForward className="h-4.5 w-4.5" />
              <span>Translate Address</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 2. Page Tables Simulator
// ==========================================
function PageTablesSimulator() {
  const [activeLevel, setActiveLevel] = useState<"single" | "hierarchical">("hierarchical");
  const [selectedVirtualPage, setSelectedVirtualPage] = useState<number>(45);

  const getOuterIndex = (page: number) => Math.floor(page / 10);
  const getInnerIndex = (page: number) => page % 10;
  const outerIndex = getOuterIndex(selectedVirtualPage);
  const innerIndex = getInnerIndex(selectedVirtualPage);
  const frameValue = 100 + selectedVirtualPage * 3;

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="flex gap-2">
        <button
          onClick={() => setActiveLevel("single")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeLevel === "single" ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600"
          }`}
        >
          Single-Level Page Table
        </button>
        <button
          onClick={() => setActiveLevel("hierarchical")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeLevel === "hierarchical" ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600"
          }`}
        >
          Hierarchical Two-Level Page Table
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Left Control Input Panel */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Virtual Page Index Selector
            </label>
            <input
              type="range"
              min={0}
              max={99}
              value={selectedVirtualPage}
              onChange={(e) => setSelectedVirtualPage(Number(e.target.value))}
              className="w-full accent-slate-950"
            />
            <div className="flex justify-between text-xs text-slate-400 font-bold">
              <span>0</span>
              <span className="text-slate-900 font-extrabold">Virtual Page: {selectedVirtualPage}</span>
              <span>99</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-4 border border-slate-150 rounded-xl">
            {activeLevel === "hierarchical" ? (
              <span>
                To locate <strong>Page {selectedVirtualPage}</strong> without stocking a 100-entry array in RAM, the index is split: Outer Directory index <strong className="text-slate-800 font-extrabold">{outerIndex}</strong> mapping to page-table directory, then Inner index <strong className="text-slate-800 font-extrabold">{innerIndex}</strong> retrieving frame reference from that subgroup table.
              </span>
            ) : (
              <span>
                A single-level page table requires keeping a massive linear array of 100 items persistently resident in main memory, which grows inefficient for giant address spaces.
              </span>
            )}
          </p>
        </div>

        {/* Right Mapping Visualization */}
        <div className="border border-slate-200 p-5 rounded-xl bg-slate-50 flex flex-col justify-center gap-4 text-xs">
          <h5 className="font-bold uppercase tracking-wider text-[10px] text-slate-500 border-b border-slate-200 pb-2">
            Dynamic hardware lookup path
          </h5>

          {activeLevel === "hierarchical" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border border-slate-200 rounded-lg bg-white p-3 shadow-xs">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">1. CPU Virtual Address</div>
                  <div className="font-mono text-slate-900 font-bold">Page Index: {selectedVirtualPage}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 border border-slate-200 rounded-lg bg-indigo-50 p-3">
                  <div className="text-[9px] uppercase tracking-wider text-indigo-500 font-bold">2. Outer table Dir index</div>
                  <div className="font-mono font-bold text-indigo-950">Index: {outerIndex}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
                <div className="flex-1 border border-slate-200 rounded-lg bg-emerald-50 p-3">
                  <div className="text-[9px] uppercase tracking-wider text-emerald-500 font-bold">3. Inner page index</div>
                  <div className="font-mono font-bold text-emerald-950">Index: {innerIndex}</div>
                </div>
              </div>

              <div className="border border-emerald-600 rounded-lg bg-emerald-600 text-white p-3.5 text-center font-bold">
                <div className="text-[9px] uppercase tracking-wider text-emerald-250 font-bold">4. Resolved Physical RAM address</div>
                <div className="font-mono text-sm leading-none mt-1">Frame Base: F{frameValue}</div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-lg bg-white p-3 shadow-xs">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">1. Virtual Page input</div>
                <div className="font-mono text-slate-900 font-bold">Linear Index: {selectedVirtualPage}</div>
              </div>
              <div className="border border-indigo-200 rounded-lg bg-indigo-50/50 p-4 border-dashed text-center">
                <div className="text-[9px] uppercase tracking-wider text-indigo-500 font-bold">Page Table Linear Map Arrays</div>
                <div className="font-mono font-bold text-indigo-950 mt-1">PageTable [{selectedVirtualPage}] → Frame Base {frameValue}</div>
              </div>
              <div className="border border-emerald-600 rounded-lg bg-emerald-600 text-white p-3 text-center font-bold">
                <div className="font-mono">Physical Address: Frame {frameValue}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. Address Translation Simulator
// ==========================================
function AddressTranslationSimulator() {
  const [logicalAddress, setLogicalAddress] = useState<number>(14500);
  const [pageSize, setPageSize] = useState<number>(4096); // in bytes
  const [physicalMemory, setPhysicalMemory] = useState<number>(65536); // 64 KB default
  
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchSimulation = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/simulate/address-translation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logicalAddress, pageSize, physicalMemory })
        });
        const json = await res.json();
        if (json.success) setResult(json.data);
      } catch (err) {
        console.error("Failed to run backend simulation:", err);
      } finally {
        setLoading(false);
      }
    };
    
    // Add a slight debounce visually for typing fast
    const timeoutId = setTimeout(() => fetchSimulation(), 300);
    return () => clearTimeout(timeoutId);
  }, [logicalAddress, pageSize, physicalMemory]);

  const { pageNum = 0, offset = 0, mappedFrame = 0, physicalAddress = 0 } = result || {};

  return (
    <div className={`space-y-4 flex-1 flex flex-col justify-between transition-opacity ${loading ? 'opacity-50' : 'opacity-100'}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Inputs block */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
              Set CPU Virtual Address (Bytes)
            </label>
            <input
              type="number"
              value={logicalAddress}
              onChange={(e) => setLogicalAddress(Math.max(0, Number(e.target.value)))}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Configure Page Size
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1024, 2048, 4096].map((size) => (
                <button
                  key={size}
                  onClick={() => setPageSize(size)}
                  className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${
                    pageSize === size ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  {size / 1024} KB
                </button>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Physical Memory Size (Bytes)
            </label>
            <input
              type="number"
              value={physicalMemory}
              onChange={(e) => setPhysicalMemory(Math.max(pageSize, Number(e.target.value)))}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Right Mathematics panel */}
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-150 space-y-4 text-xs font-medium">
          <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-500 border-b border-slate-200 pb-2">
            Mathematical step analysis
          </h4>

          <div className="space-y-1.5 font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Page Size (S):</span>
              <span className="text-slate-800 font-bold">{pageSize} Bytes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Virtual (V):</span>
              <span className="text-slate-800 font-bold">{logicalAddress}</span>
            </div>
            <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-bold">
              <span>Page Index (p):</span>
              <span className="text-indigo-650">
                {logicalAddress} / {pageSize} = <strong className="text-sm underline">{pageNum}</strong>
              </span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Offset (d):</span>
              <span className="text-amber-600">
                {logicalAddress} % {pageSize} = <strong className="text-sm underline">{offset}</strong>
              </span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Table map frame F({pageNum}):</span>
              <span className="text-slate-800 underline">F{mappedFrame}</span>
            </div>
            <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-extrabold text-xs text-slate-905">
              <span>Physical Address:</span>
              <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                F({mappedFrame}) * {pageSize} + {offset} = {physicalAddress} B
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual logic decomposition */}
      <div className="bg-slate-900 text-white p-5 rounded-xl text-center space-y-2">
        <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
          Binary Address Subdivision Scheme (Virtual Offset division)
        </div>
        <div className="flex h-10 border border-slate-800 rounded-lg overflow-hidden font-mono text-xs">
          <div className="flex-1 bg-indigo-900 border-r border-slate-800 flex items-center justify-center font-bold flex-col pt-1">
            <span className="text-[9px] uppercase font-bold text-indigo-300">Page bits (p)</span>
            <span className="text-lg leading-none mt-0.5">{pageNum}</span>
          </div>
          <div className="w-40 bg-amber-900 flex items-center justify-center font-bold flex-col pt-1">
            <span className="text-[9px] uppercase font-bold text-amber-300">Offset bits (d)</span>
            <span className="text-lg leading-none mt-0.5">{offset}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. Segmentation Simulator
// ==========================================
function SegmentationSimulator() {
  const [segIndex, setSegIndex] = useState<number>(1);
  const [offsetValue, setOffsetValue] = useState<number>(300);

  const segments: Record<number, { name: string; base: number; limit: number }> = {
    0: { name: "Code", base: 1400, limit: 1000 },
    1: { name: "Heap", base: 6300, limit: 500 },
    2: { name: "Stack", base: 4300, limit: 400 },
  };

  const selectedSeg = segments[segIndex];
  const isValid = offsetValue < selectedSeg.limit;
  const physicalAddr = isValid ? selectedSeg.base + offsetValue : 0;

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Memory selectors */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Select Logic Segment
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(segments).map(([id, info]) => (
                <button
                  key={id}
                  onClick={() => setSegIndex(Number(id))}
                  className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${
                    segIndex === Number(id)
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  {info.name} (S{id})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Set Segment Offset input
            </label>
            <input
              type="number"
              value={offsetValue}
              onChange={(e) => setOffsetValue(Number(e.target.value))}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 text-sm font-semibold text-slate-900"
            />
            <div className="flex justify-between text-[11px] text-indigo-700 font-bold">
              <span>Segment Limit Guard: {selectedSeg.limit} B</span>
              <span>Selected Offset: {offsetValue} B</span>
            </div>
          </div>
        </div>

        {/* Visual output mapping card */}
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-150 space-y-4">
          <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-500 border-b border-slate-200 pb-2">
            Segment lookup status
          </h4>

          {isValid ? (
            <div className="space-y-3 text-xs font-medium font-mono text-slate-800">
              <div className="flex justify-between">
                <span>Segment Name:</span>
                <span className="font-bold text-slate-950">{selectedSeg.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Base address (B):</span>
                <span className="font-bold">{selectedSeg.base}</span>
              </div>
              <div className="flex justify-between">
                <span>Verification check:</span>
                <span className="text-emerald-700 font-bold">Offset {offsetValue} &lt; Limit {selectedSeg.limit} (Success)</span>
              </div>
              <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-extrabold text-sm text-slate-900">
                <span>Physical Address:</span>
                <span className="text-emerald-650 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-150">
                  {selectedSeg.base} + {offsetValue} = {physicalAddr}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-red-50 border border-red-200 text-red-900 rounded-xl space-y-2.5 animate-flash">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertTriangle className="h-5 w-5 text-red-650 shrink-0" />
                <span>SEGMENTATION FAULT DETECTED</span>
              </div>
              <p className="text-[11px] text-red-700 leading-relaxed font-mono">
                Memory protection trap exception: Offset index <strong>{offsetValue} B</strong> exceeds memory protection boundary of limit <strong>{selectedSeg.limit} B</strong> allocated space for Segment <strong>{selectedSeg.name}</strong>. Logical addresses larger than segments limits are prohibited.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. Fragmentation Simulator
// ==========================================
function FragmentationSimulator() {
  const [allocationBlocks, setAllocationBlocks] = useState<number[]>([120, 200, 150, 80, 250]);
  const [processRequest, setProcessRequest] = useState<number>(100);

  const runStaticPartitionAllocation = () => {
    // Standard static blocks size = 200 each
    const staticLimit = 200;
    const internalFrag = staticLimit - processRequest;
    return {
      blockPool: "Static partitions (200 B ea.)",
      internal: internalFrag > 0 ? internalFrag : 0,
      external: 0,
    };
  };

  const staticCalc = runStaticPartitionAllocation();

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Partition custom controls */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Modify Process Request (Bytes)
            </label>
            <input
              type="range"
              min={10}
              max={199}
              value={processRequest}
              onChange={(e) => setProcessRequest(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
            <div className="flex justify-between text-xs text-slate-500 font-bold">
              <span>10 B</span>
              <span className="text-slate-900 font-extrabold">Request Size: {processRequest} B</span>
              <span>199 B</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-600 leading-relaxed space-y-1">
            <p className="font-bold text-slate-800">Visualizing Wasted Memory</p>
            <p>
              In **Static Partitioning**, physical memory is segmented into blocks of size <strong className="text-slate-700">200 B</strong>. Creating allocations smaller than this frame causes internal leftovers that are lost to other processes.
            </p>
          </div>
        </div>

        {/* Right visualization frame */}
        <div className="border border-slate-200 p-5 rounded-xl bg-slate-50 space-y-4">
          <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-500 border-b border-slate-200 pb-2">
            Static partition wastage analyzer
          </h4>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-slate-700">Physical Partition Frame Allocation map</div>

            {/* Visual RAM frame representation block */}
            <div className="h-20 border border-slate-300 rounded-xl overflow-hidden flex font-mono text-[11px] font-bold">
              <div
                className="bg-indigo-600 text-white flex items-center justify-center flex-col shadow-inner"
                style={{ width: `${(processRequest / 200) * 100}%` }}
              >
                <span>Process block</span>
                <span>{processRequest} B</span>
              </div>
              <div
                className="bg-amber-100 text-amber-800 flex items-center justify-center flex-col text-[10px] border-l border-dashed border-amber-300"
                style={{ width: `${(staticCalc.internal / 200) * 100}%` }}
              >
                <span>Internal Wasted Frag</span>
                <span>{staticCalc.internal} B</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center text-xs text-slate-600 font-medium">
              <span>Partition Frame size: <strong>200 B</strong></span>
              <span className="text-amber-750 font-bold bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                Wasted inside blocks: {staticCalc.internal} B
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6-8. Contiguous Fit Simulator (First, Best, Worst)
// ==========================================
interface FitSimulatorProps {
  type: "first" | "best" | "worst";
}
function FitSimulator({ type }: FitSimulatorProps) {
  const [partitions, setPartitions] = useState<number[]>([100, 500, 200, 300, 600]);
  const [requestSize, setRequestSize] = useState<number>(150);
  const [allocatedIndex, setAllocatedIndex] = useState<number | null>(null);

  const calculateAllocation = () => {
    let chosenIdx: number | null = null;

    if (type === "first") {
      for (let i = 0; i < partitions.length; i++) {
        if (partitions[i] >= requestSize) {
          chosenIdx = i;
          break;
        }
      }
    } else if (type === "best") {
      let minHole = Infinity;
      for (let i = 0; i < partitions.length; i++) {
        if (partitions[i] >= requestSize && partitions[i] < minHole) {
          minHole = partitions[i];
          chosenIdx = i;
        }
      }
    } else if (type === "worst") {
      let maxHole = -1;
      for (let i = 0; i < partitions.length; i++) {
        if (partitions[i] >= requestSize && partitions[i] > maxHole) {
          maxHole = partitions[i];
          chosenIdx = i;
        }
      }
    }

    setAllocatedIndex(chosenIdx);
  };

  useEffect(() => {
    calculateAllocation();
  }, [partitions, requestSize, type]);

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left selector */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Set Process Request Size (KB)
            </label>
            <input
              type="number"
              value={requestSize}
              onChange={(e) => setRequestSize(Math.max(1, Number(e.target.value)))}
              className="w-full border border-slate-200 rounded-xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-600 leading-relaxed font-mono">
            <strong className="text-slate-900 block font-sans text-xs uppercase font-bold tracking-wider mb-1">
              {type === "first" && "First Fit logic"}
              {type === "best" && "Best Fit logic"}
              {type === "worst" && "Worst Fit logic"}
            </strong>
            {type === "first" && "Scans directories sequentially and fills the first hole found that is >= Process size."}
            {type === "best" && "Scans all compartments and selects the absolute smallest hole large enough, leaving minimal remainder."}
            {type === "worst" && "Scans all zones and selects the absolute largest hole available, keeping left-over blocks functional."}
          </div>
        </div>

        {/* Right Memory Blocks map */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Memory segment partitions
          </h4>
          <div className="space-y-2">
            {partitions.map((size, idx) => {
              const isAllocated = allocatedIndex === idx;
              const remainder = size - requestSize;
              return (
                <div
                  key={idx}
                  className={`border rounded-xl p-3 flex justify-between items-center transition-all ${
                    isAllocated
                      ? "bg-slate-900 border-slate-900 text-white scale-102 shadow-sm font-bold"
                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-xs">Partition #{idx + 1} ({size} KB)</span>
                    {isAllocated && (
                      <span className="text-[10px] text-slate-400 font-semibold mt-0.5 font-mono">
                        Remainder segment: {remainder} KB free
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                      isAllocated
                        ? "bg-emerald-600 text-white border border-emerald-500 animate-pulse"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isAllocated ? "SUCCESSFULLY ALLOCATED" : `${size >= requestSize ? "CAPABLE" : "TOO SMALL"}`}
                  </span>
                </div>
              );
            })}
          </div>

          {allocatedIndex === null && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-900 flex items-center gap-2.5 rounded-xl font-bold text-xs">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-red-650" />
              <span>OUT OF MEMORY: No capable block found!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 9. Demand Paging Simulator
// ==========================================
function DemandPagingSimulator() {
  const [sequence, setSequence] = useState<number[]>([1, 2, 0, 3, 2]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [loadedPages, setLoadedPages] = useState<Set<number>>(new Set());
  const [logs, setLogs] = useState<string[]>(["Lazy loader online. No pages loaded in RAM."]);

  const stepNext = () => {
    if (currentStep >= sequence.length) return;
    const nextPage = sequence[currentStep];
    const isFault = !loadedPages.has(nextPage);

    if (isFault) {
      setLoadedPages((prev) => {
        const next = new Set(prev);
        next.add(nextPage);
        return next;
      });
      setLogs((prev) => [
        ...prev,
        `Step ${currentStep + 1}: CPU referenced Page ${nextPage} → PAGE FAULT. Lazy loader fetching from swap disk. Mapped to RAM.`,
      ]);
    } else {
      setLogs((prev) => [...prev, `Step ${currentStep + 1}: CPU referenced Page ${nextPage} → CACHE HIT. Immediate read.`]);
    }

    setCurrentStep((prev) => prev + 1);
  };

  const handlesReset = () => {
    setCurrentStep(0);
    setLoadedPages(new Set());
    setLogs(["Lazy loader online. No pages loaded in RAM."]);
  };

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left steps controls */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-wider">
            <span>Reference stream</span>
            <button onClick={handlesReset} className="text-indigo-650 flex items-center gap-1 hover:underline font-bold cursor-pointer">
              <RefreshCw className="h-3.5 w-3.5" />
              Reset Study
            </button>
          </div>

          <div className="flex gap-1.5 font-mono text-xs font-bold">
            {sequence.map((page, idx) => {
              const matchesStep = currentStep === idx;
              const passed = idx < currentStep;
              return (
                <div
                  key={idx}
                  className={`flex-1 py-3 border text-center rounded-xl transition-all ${
                    matchesStep
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm font-extrabold scale-102"
                      : passed
                      ? "bg-slate-100 border-slate-200 text-slate-400"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <div>P{page}</div>
                  <div className="text-[8px] opacity-70 mt-0.5">
                    {matchesStep ? "NEXT" : passed ? "DONE" : `Step ${idx + 1}`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={stepNext}
              disabled={currentStep >= sequence.length}
              className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-40"
            >
              <SkipForward className="h-4 w-4" />
              <span>Step Reference Access</span>
            </button>
          </div>
        </div>

        {/* Right log viewer */}
        <div className="bg-slate-900 text-emerald-400 p-5 rounded-xl font-mono text-[11px] leading-relaxed flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2 border-b border-slate-800 pb-1 flex items-center gap-1.5">
              <HardDrive className="h-4 w-4 text-emerald-450" />
              <span>Lazy Swapper Execution Logs</span>
            </div>
            <div className="space-y-1 max-h-[160px] overflow-y-auto">
              {logs.map((log, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-slate-600">&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800 text-slate-500 text-[10px] uppercase flex justify-between font-bold mt-3">
            <span>RAM Loaded Set: [{Array.from(loadedPages).join(", ")}]</span>
            <span>Ref Pointer: {currentStep} / {sequence.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 10. Page Fault Handling Simulator
// ==========================================
function PageFaultHandlingSimulator() {
  const [activeHandlingStep, setActiveHandlingStep] = useState<number>(0);
  const [isHandling, setIsHandling] = useState<boolean>(false);

  const resolutionSteps = [
    { title: "MMU Trap Interrupt", desc: "CPU generates target virtual search. Valid-Invalid bit is zero → Exception trap throws interrupt control to OS Kernel." },
    { title: "Disk Search Lookup", desc: "The operating system intercepts the trap, verifies address authenticity, and accesses secondary disk swap space to locate the missing sector." },
    { title: "Vacant Frame Check", desc: "OS surveys physical RAM memory layout frame directories to select a free destination slot. (If filled, replacement eviction algorithms trigger)." },
    { title: "Auxiliary Storage read", desc: "A slow disk hardware read queue is scheduled to translate bytes from flash/drive cylinders, loading the target page block physical frame." },
    { title: "Toggle Table validity", desc: "The MMU toggles the target page table index bit from Invalid to Valid (V) and registers the newly occupied Frame Index." },
    { title: "Resume CPU scheduler", desc: "Context vectors restore process registers, context returns to user-space, and the exact initial machine command executes cleanly without page lag." }
  ];

  const triggerFlow = () => {
    setIsHandling(true);
    setActiveHandlingStep(1);
    let current = 1;
    const interval = setInterval(() => {
      current += 1;
      if (current > 6) {
        clearInterval(interval);
        setIsHandling(false);
        setActiveHandlingStep(0);
      } else {
        setActiveHandlingStep(current);
      }
    }, 1800);
  };

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step checklist */}
        <div className="space-y-1.5 pt-1">
          {resolutionSteps.map((step, idx) => {
            const num = idx + 1;
            const isCurrent = activeHandlingStep === num;
            const isCompleted = activeHandlingStep > num || activeHandlingStep === 0 && isHandling;
            return (
              <div
                key={idx}
                className={`flex gap-3.5 p-2 rounded-xl transition-all border ${
                  isCurrent
                    ? "bg-slate-900 text-white border-slate-900 scale-102 font-bold shadow-sm"
                    : isCompleted
                    ? "bg-emerald-50 border-emerald-150 text-emerald-900 text-xs font-semibold"
                    : "bg-slate-50 border-slate-200 text-slate-500 text-xs text-slate-400"
                }`}
              >
                <div className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-extrabold shadow-inner ${
                  isCurrent ? "bg-slate-800 text-white" : isCompleted ? "bg-emerald-250 text-emerald-950" : "bg-slate-200 text-slate-600"
                }`}>
                  {num}
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold mb-0.5">{step.title}</div>
                  {isCurrent && <p className="text-[10px] text-slate-300 font-medium leading-relaxed">{step.desc}</p>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Dynamic visual representation block */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 flex flex-col justify-between min-h-[250px]">
          <div>
            <h5 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 pb-1.5 mb-3 flex items-center gap-1.5">
              <Cpu className="h-4 w-4" />
              <span>Virtual Memory State Diagram</span>
            </h5>

            {activeHandlingStep === 0 ? (
              <div className="text-center py-12 px-4 space-y-4">
                <PlayCircle className="h-10 w-10 text-slate-400 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs text-slate-705 font-bold">Simulator Standby</p>
                  <p className="text-[10px] text-slate-500 px-6">Click trigger trace fault below to observe the hardware-trap sequence to secondary storage disk cylinders.</p>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4 py-4">
                <div className="inline-flex gap-4 items-center justify-center">
                  <div className={`h-12 w-12 rounded-xl border border-dashed flex items-center justify-center font-bold text-xs ${activeHandlingStep === 1 || activeHandlingStep === 6 ? "bg-indigo-600 text-white animate-pulse font-extrabold" : "bg-white text-slate-400"}`}>CPU</div>
                  <div className="text-slate-350">←</div>
                  <div className={`h-12 w-12 rounded-xl border flex items-center justify-center font-bold text-[10px] px-0.5 text-center leading-tight ${activeHandlingStep === 5 ? "bg-lime-600 text-white animate-pulse" : "bg-white text-slate-500 border-slate-200"}`}>Page Table</div>
                  <div className="text-slate-350">→</div>
                  <div className={`h-12 w-12 rounded-xl border flex items-center justify-center font-bold text-xs ${activeHandlingStep === 2 || activeHandlingStep === 4 ? "bg-amber-600 text-white animate-pulse" : "bg-white text-slate-400 border-slate-200"}`}>DISK</div>
                </div>

                <div className="bg-white rounded-lg border border-slate-150 p-4 text-xs font-semibold text-slate-800 shadow-inner">
                  Step {activeHandlingStep}: {resolutionSteps[activeHandlingStep - 1].title}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={triggerFlow}
            disabled={isHandling}
            className="w-full mt-3 py-3 px-4 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            <span>{isHandling ? "Tracing handling sequence..." : "Trigger Trace Fault"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 11-13. Replacement Algorithms Simulator (FIFO, LRU, Optimal)
// ==========================================
interface ReplacementSimulatorProps {
  type: "fifo" | "lru" | "opt";
}
function ReplacementSimulator({ type }: ReplacementSimulatorProps) {
  const [referenceStringStr, setReferenceStringStr] = useState<string>("7, 0, 1, 2, 0, 3, 0, 4, 2, 3");
  const referenceString = referenceStringStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
  
  const [framesCount, setFramesCount] = useState<number>(3);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [frames, setFrames] = useState<(number | null)[]>([]);
  const [history, setHistory] = useState<{ step: number; val: number; frames: (number | null)[]; fault: boolean }[]>([]);
  const [cumulativeFaults, setCumulativeFaults] = useState<number>(0);

  const [backendHistory, setBackendHistory] = useState<any[]>([]);

  useEffect(() => {
    handlesReset();
    fetchBackendSimulation();
  }, [framesCount, type, referenceStringStr]);

  const fetchBackendSimulation = async () => {
    try {
      const res = await fetch("/api/simulate/replacement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, referenceString, framesCount })
      });
      const json = await res.json();
      if (json.success) {
        setBackendHistory(json.data.history);
      }
    } catch (err) {
      console.error("Failed to run backend simulation:", err);
    }
  };

  const handlesReset = () => {
    setCurrentIndex(0);
    setFrames(Array(framesCount).fill(null));
    setHistory([]);
    setCumulativeFaults(0);
  };

  const executeNextStep = () => {
    if (currentIndex >= referenceString.length || currentIndex >= backendHistory.length) return;
    
    const currentStepLog = backendHistory[currentIndex];
    
    setFrames(currentStepLog.frames);
    if (currentStepLog.fault) setCumulativeFaults((p) => p + 1);

    setHistory((prev) => [...prev, currentStepLog]);
    setCurrentIndex((p) => p + 1);
  };

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Replacement controller */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-wider">
            <span>Reference Sequence:</span>
            <button onClick={handlesReset} className="text-indigo-650 flex items-center gap-1 hover:underline font-bold cursor-pointer text-[10px]">
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
          
          <input
            type="text"
            value={referenceStringStr}
            onChange={(e) => setReferenceStringStr(e.target.value)}
            className="w-full border border-slate-200 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-900"
            placeholder="e.g. 7, 0, 1, 2, 0, 3, 0, 4, 2, 3"
          />

          <div className="flex gap-1.5 font-mono text-xs font-bold overflow-x-auto pb-2">
            {referenceString.map((num, idx) => {
              const isCurrent = currentIndex === idx;
              const completed = idx < currentIndex;
              return (
                <div
                  key={idx}
                  className={`flex-1 py-2.5 border text-center rounded-lg transition-all ${
                    isCurrent
                      ? "bg-slate-900 text-white border-slate-900 font-bold"
                      : completed
                      ? "bg-slate-100 border-slate-200 text-slate-400"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  P{num}
                </div>
              );
            })}
          </div>

          {/* Frame count customize */}
          <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
            <span>RAM Frame Slots:</span>
            <div className="flex gap-2">
              {[3, 4].map((count) => (
                <button
                  key={count}
                  onClick={() => setFramesCount(count)}
                  className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
                    framesCount === count ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  {count} Slots
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={executeNextStep}
            disabled={currentIndex >= referenceString.length}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-inner disabled:opacity-45"
          >
            <SkipForward className="h-4 w-4" />
            <span>Step Page Access</span>
          </button>
        </div>

        {/* Historial Table tracker */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs font-medium space-y-3">
          <div className="flex justify-between items-center text-[10px] text-slate-500 font-extrabold uppercase tracking-wider border-b border-slate-200 pb-1.5">
            <span>History Trace Grid</span>
            <span className="text-indigo-650 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider text-[9px]">
              {type === "fifo" && "FIFO Queue"}
              {type === "lru" && "LRU Age map"}
              {type === "opt" && "Optimal predict"}
            </span>
          </div>

          <div className="space-y-1.5 max-h-[160px] overflow-y-auto">
            {history.map((h, index) => (
              <div key={index} className="flex justify-between items-center border-b border-slate-150 pb-1 text-[11px] font-mono leading-none">
                <span>Step {h.step}: Access <strong>P{h.val}</strong></span>
                <div className="flex gap-3">
                  <span>RAM: [{h.frames.filter((p) => p !== null).join(", ")}]</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${h.fault ? "bg-amber-100 text-amber-80 * border border-amber-20" : "bg-emerald-50 text-emerald-80 border border-emerald-25"}`}>
                    {h.fault ? "FAULT (Evict)" : "HIT"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-between items-center font-bold text-slate-750">
            <span>Cumulative Fault Log: <strong className="text-red-700">{cumulativeFaults}</strong></span>
            <span>Efficiency Rate: <strong className="text-indigo-750">{currentIndex > 0 ? `${Math.round(((currentIndex - cumulativeFaults) / currentIndex) * 100)}%` : "N/A"}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 14. Thrashing Simulator
// ==========================================
function ThrashingSimulator() {
  const [multiprogramming, setMultiprogramming] = useState<number>(3); // 1-10 scale
  const pageFaultRate = Math.min(100, Math.round(Math.pow(multiprogramming, 2.5) / 3));
  const cpuUtilization = multiprogramming <= 5 
    ? Math.round(15 + multiprogramming * 15) 
    : Math.max(5, Math.round(92 - (multiprogramming - 5) * 22));

  const isThrashing = multiprogramming >= 7;

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sliders */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-505 uppercase tracking-widest block">
              Set Degree of Multiprogramming
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={multiprogramming}
              onChange={(e) => setMultiprogramming(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
            <div className="flex justify-between text-xs text-slate-400 font-extrabold pb-1">
              <span>1 Process</span>
              <span className="text-slate-900">Current degree: {multiprogramming} processes</span>
              <span>10 Processes</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-650 leading-relaxed font-mono">
            <p className="font-bold text-slate-800">Dynamic Thrashing Curve</p>
            <p>
              As the operating system schedules more concurrent processes, CPU throughput initially increases. However, if the active working sets exceed physical memory limits, page faults cascade, CPU efficiency drops to zero, and the system spends all its cycles on swap disk wait times.
            </p>
          </div>
        </div>

        {/* Live analytics curves */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4 text-xs font-semibold">
          <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 pb-2 flex items-center justify-between">
            <span>Operating System Throughput</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${isThrashing ? "bg-red-100 text-red-900 border border-red-300 animate-pulse" : "bg-emerald-50 text-emerald-800 border border-emerald-250"}`}>
              {isThrashing ? "THRASHING DETECTED" : "HEALTHY SCHEDULATION"}
            </span>
          </h4>

          <div className="space-y-3 font-mono">
            <div>
              <div className="flex justify-between text-[11px] mb-1 font-bold">
                <span>CPU Utilization:</span>
                <span className={isThrashing ? "text-red-750 font-bold" : "text-emerald-750 font-bold"}>{cpuUtilization}%</span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${isThrashing ? "bg-red-600" : "bg-emerald-600"}`}
                  style={{ width: `${cpuUtilization}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1 font-bold">
                <span>Page Fault Frequency:</span>
                <span className={isThrashing ? "text-red-750 font-bold" : "text-indigo-650 font-bold"}>{pageFaultRate}%</span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-indigo-600 transition-all duration-300`}
                  style={{ width: `${pageFaultRate}%` }}
                />
              </div>
            </div>

            {isThrashing && (
              <div className="p-3 bg-red-100 border border-red-300 text-red-950 font-sans rounded-xl text-center leading-normal animate-flash">
                <p className="font-bold text-[11px] mb-0.5">⚠️ OS Swapping Collapsation Event</p>
                <p className="text-[10px] text-red-800">Physical frames fully saturated. Suspend background processes or add more RAM to resolve the thrashing crash.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 15. TLB and Effective Access Time (EAT)
// ==========================================
function TlbSimulator() {
  const [hitRatio, setHitRatio] = useState<number>(85); // %
  const tlbSearchSpeed = 15; // ns
  const memoryAccessSpeed = 100; // ns

  const hr = hitRatio / 100;
  const eatVal = Math.round(
    hr * (tlbSearchSpeed + memoryAccessSpeed) + (1 - hr) * (tlbSearchSpeed + 2 * memoryAccessSpeed)
  );

  return (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Slider Controls */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">
              Set TLB Hit Ratio (Cache coverage)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={hitRatio}
              onChange={(e) => setHitRatio(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
            <div className="flex justify-between text-xs text-slate-400 font-extrabold pb-1">
              <span>0% Hits</span>
              <span className="text-slate-900">Current cache hit: {hitRatio}%</span>
              <span>100% Hits</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-650 leading-relaxed font-mono">
            <p className="font-bold text-slate-800">Effective Access Time (EAT)</p>
            <p>
              Let H = Hit ratio. c = TLB lookup ({tlbSearchSpeed}ns). m = Memory lookup ({memoryAccessSpeed}ns). On a miss, EAT adds a 2x memory penalty to look up the page table first.
            </p>
          </div>
        </div>

        {/* Mathematics computation */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 flex flex-col justify-between text-xs font-semibold">
          <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 pb-2">
            EAT Speed mathematical projection
          </h4>

          <div className="space-y-2 font-mono text-[11px] leading-relaxed">
            <div className="flex justify-between text-slate-500">
              <span>TLB cache check time (c):</span>
              <span>{tlbSearchSpeed} ns</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>RAM address fetch time (m):</span>
              <span>{memoryAccessSpeed} ns</span>
            </div>
            <div className="border-t border-slate-200 my-2 pt-2 text-indigo-650 font-bold">
              <div>TLB Hit lookup path ({hitRatio}% usage):</div>
              <div className="text-[10px] text-slate-500 font-normal">c + m = {tlbSearchSpeed} ns + {memoryAccessSpeed} ns = {tlbSearchSpeed + memoryAccessSpeed} ns</div>
            </div>
            <div className="text-amber-700 font-bold">
              <div>TLB Miss lookup path ({100 - hitRatio}% usage):</div>
              <div className="text-[10px] text-slate-500 font-normal">c + 2m = {tlbSearchSpeed} ns + {2 * memoryAccessSpeed} ns = {tlbSearchSpeed + 2 * memoryAccessSpeed} ns</div>
            </div>
            <div className="border-t border-slate-200 pt-2 text-sm text-slate-950 flex justify-between font-extrabold">
              <span>EAT Target:</span>
              <span className="text-emerald-700 bg-emerald-50 px-3 py-1 border border-emerald-250 rounded-xl shadow-xs leading-none">
                {eatVal} ns
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
