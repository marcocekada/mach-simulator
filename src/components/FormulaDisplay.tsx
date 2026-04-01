'use client';

import { FormulaStep } from '@/lib/types';

interface Props {
  steps: FormulaStep[];
  interceptionSteps: { name: string; formula: string; result: string; description: string }[];
}

export default function FormulaDisplay({ steps, interceptionSteps }: Props) {
  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-4">
        Mathematical Computations
      </h3>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div
            key={i}
            className="p-3 bg-gray-800/60 rounded border border-gray-700/40"
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="text-xs font-semibold text-cyan-300">
                {i + 1}. {step.name}
              </h4>
              <span className="text-xs font-mono text-yellow-400 bg-yellow-900/20 px-2 py-0.5 rounded">
                {step.result} {step.unit}
              </span>
            </div>

            <div className="bg-black/40 rounded px-3 py-2 mb-2 font-mono text-xs text-green-300 overflow-x-auto">
              {step.formula}
            </div>

            <div className="flex flex-wrap gap-2 mb-1">
              {Object.entries(step.variables).map(([key, val]) => (
                <span
                  key={key}
                  className="text-[10px] font-mono bg-gray-900/50 px-2 py-0.5 rounded"
                >
                  <span className="text-purple-400">{key}</span>
                  <span className="text-gray-600"> = </span>
                  <span className="text-white">{val}</span>
                </span>
              ))}
            </div>

            <div className="text-[10px] text-gray-500 mt-1">{step.description}</div>
          </div>
        ))}

        {interceptionSteps.length > 0 && (
          <>
            <div className="border-t border-cyan-900/30 pt-3 mt-3">
              <h4 className="text-green-400 text-xs font-mono uppercase tracking-wider mb-3">
                Interception Analysis
              </h4>
            </div>
            {interceptionSteps.map((step, i) => (
              <div
                key={`int-${i}`}
                className="p-3 bg-gray-800/60 rounded border border-green-900/30"
              >
                <div className="flex items-start justify-between mb-1">
                  <h4 className="text-xs font-semibold text-green-300">
                    {step.name}
                  </h4>
                  <span className="text-xs font-mono text-green-400 bg-green-900/20 px-2 py-0.5 rounded">
                    {step.result}
                  </span>
                </div>
                <div className="bg-black/40 rounded px-3 py-2 mb-1 font-mono text-xs text-green-300 overflow-x-auto">
                  {step.formula}
                </div>
                <div className="text-[10px] text-gray-500">{step.description}</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
