import React, { useState } from 'react';
import { Recipe, RecipeValidationResult } from '../../types';
import { useMonitorStore } from '../../store/useMonitorStore';
import { COOLING_DEVICE_IDS } from '../../data/mockData';
import {
  BookOpen, CheckCircle2, XCircle, AlertTriangle,
  Thermometer, Cpu, Snowflake, ChevronDown, ChevronRight,
  Play, RotateCcw, Zap,
} from 'lucide-react';

export const RecipePanel: React.FC = () => {
  const {
    recipes,
    devices,
    sensors,
    currentRecipeId,
    recipeValidation,
    validateRecipe,
    loadRecipe,
    clearCurrentRecipe,
    globalFuseActive,
  } = useMonitorStore();

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);
  const [lastLoadResult, setLastLoadResult] = useState<{ success: boolean; message: string } | null>(null);

  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId);
  const currentRecipe = recipes.find(r => r.id === currentRecipeId);

  const handleSelectRecipe = (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    setLastLoadResult(null);
    validateRecipe(recipeId);
  };

  const handleLoadRecipe = () => {
    if (!selectedRecipeId) return;
    const result = loadRecipe(selectedRecipeId);
    setLastLoadResult({ success: result.success, message: result.message });
    if (result.success) {
      setTimeout(() => setLastLoadResult(null), 3000);
    }
  };

  const handleToggleExpand = (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedRecipeId(expandedRecipeId === recipeId ? null : recipeId);
  };

  const renderValidationStatus = (validation: RecipeValidationResult | null, recipe: Recipe) => {
    if (!validation) return null;

    if (validation.valid) {
      return (
        <div className="flex items-center gap-1.5 text-emerald-400">
          <CheckCircle2 size={14} />
          <span className="text-[10px] font-mono">验证通过</span>
        </div>
      );
    }

    if (validation.missingCooling) {
      return (
        <div className="flex items-center gap-1.5 text-sky-400">
          <Snowflake size={14} />
          <span className="text-[10px] font-mono">缺少冷却</span>
        </div>
      );
    }

    if (validation.missingDependencies.length > 0 || validation.conflictingDevices.length > 0) {
      return (
        <div className="flex items-center gap-1.5 text-amber-400">
          <AlertTriangle size={14} />
          <span className="text-[10px] font-mono">依赖不足</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1.5 text-rose-400">
        <XCircle size={14} />
        <span className="text-[10px] font-mono">无法加载</span>
      </div>
    );
  };

  const renderValidationDetails = (validation: RecipeValidationResult | null) => {
    if (!validation) return null;

    if (validation.valid) {
      return (
        <div className="mt-2 p-2 rounded bg-emerald-900/20 border border-emerald-500/30">
          <div className="flex items-center gap-2 text-emerald-400 text-[11px]">
            <CheckCircle2 size={12} />
            <span className="font-mono">{validation.message}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-2 p-2 rounded bg-rose-900/20 border border-rose-500/30 space-y-1.5">
        <div className="flex items-center gap-2 text-rose-400 text-[11px]">
          <XCircle size={12} />
          <span className="font-mono">{validation.message}</span>
        </div>
        {validation.missingCooling && (
          <div className="flex items-center gap-2 text-sky-400 text-[10px] ml-4">
            <Snowflake size={11} />
            <span>需要冷却设备: {validation.missingDependencies.map(id => devices[id]?.name || id).join('、')}</span>
          </div>
        )}
        {validation.missingDependencies.length > 0 && !validation.missingCooling && (
          <div className="flex items-center gap-2 text-amber-400 text-[10px] ml-4">
            <Cpu size={11} />
            <span>缺少设备: {validation.missingDependencies.map(id => devices[id]?.name || id).join('、')}</span>
          </div>
        )}
        {validation.conflictingDevices.length > 0 && (
          <div className="flex items-center gap-2 text-rose-400 text-[10px] ml-4">
            <AlertTriangle size={11} />
            <span>故障设备: {validation.conflictingDevices.map(id => devices[id]?.name || id).join('、')}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto pr-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="font-orbitron text-sm tracking-[0.2em] text-cyber-cyan neon-text-cyan flex items-center gap-2">
          <BookOpen size={16} />
          生产配方管理
        </h2>
        {currentRecipe && (
          <div className="flex items-center gap-2 text-[10px] font-mono px-2 py-1 rounded bg-emerald-900/30 text-emerald-400 border border-emerald-500/40">
            <Zap size={10} />
            当前: {currentRecipe.name}
          </div>
        )}
      </div>

      {globalFuseActive && (
        <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/60">
          <div className="flex items-center gap-2 text-rose-400 text-[11px] font-mono">
            <AlertTriangle size={14} />
            全局熔断激活，无法加载任何配方
          </div>
        </div>
      )}

      {lastLoadResult && (
        <div className={`p-3 rounded-lg border ${
          lastLoadResult.success
            ? 'bg-emerald-950/40 border-emerald-500/60'
            : 'bg-rose-950/40 border-rose-500/60'
        }`}>
          <div className={`flex items-center gap-2 text-[11px] font-mono ${
            lastLoadResult.success ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {lastLoadResult.success ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {lastLoadResult.message}
          </div>
        </div>
      )}

      {selectedRecipe && (
        <div className="p-3 rounded-lg bg-cyber-panel/60 border border-cyber-cyan/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="font-orbitron text-xs tracking-[0.1em] text-cyber-cyan">
                {selectedRecipe.name}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {selectedRecipe.description}
              </div>
            </div>
            {renderValidationStatus(recipeValidation, selectedRecipe)}
          </div>

          <div className="flex items-center gap-4 text-[10px] text-slate-400 mb-2">
            <div className="flex items-center gap-1">
              <Cpu size={10} />
              <span>{selectedRecipe.requiredDeviceIds.length} 台设备</span>
            </div>
            <div className="flex items-center gap-1">
              <Thermometer size={10} />
              <span>{Object.keys(selectedRecipe.targetTemperatures).length} 个温度参数</span>
            </div>
            <div className="flex items-center gap-1">
              <Snowflake size={10} className={selectedRecipe.requiresCooling ? 'text-sky-400' : 'text-slate-600'} />
              <span className={selectedRecipe.requiresCooling ? 'text-sky-400' : 'text-slate-600'}>
                {selectedRecipe.requiresCooling ? '需冷却' : '无冷却'}
              </span>
            </div>
          </div>

          {renderValidationDetails(recipeValidation)}

          <div className="flex gap-2 mt-3">
            <button
              onClick={handleLoadRecipe}
              disabled={!recipeValidation?.valid || globalFuseActive}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded text-xs font-mono transition-all ${
                recipeValidation?.valid && !globalFuseActive
                  ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/50 hover:bg-cyber-cyan/30 hover:shadow-neon-cyan'
                  : 'bg-slate-800/50 text-slate-500 border border-slate-700/50 cursor-not-allowed'
              }`}
            >
              <Play size={12} />
              加载配方
            </button>
            <button
              onClick={clearCurrentRecipe}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded text-xs font-mono bg-slate-800/50 text-slate-400 border border-slate-600/50 hover:bg-slate-700/50 hover:text-slate-300 transition-all"
            >
              <RotateCcw size={12} />
              重置
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="text-[10px] font-mono text-slate-500 px-1 tracking-wider">
          可用配方列表
        </div>
        {recipes.map(recipe => {
          const isSelected = selectedRecipeId === recipe.id;
          const isCurrent = currentRecipeId === recipe.id;
          const isExpanded = expandedRecipeId === recipe.id;
          const needsCooling = recipe.requiresCooling;
          const hasCooling = COOLING_DEVICE_IDS.every(id => {
            const d = devices[id];
            return d && (d.status === 'on' || d.status === 'standby');
          });

          return (
            <div
              key={recipe.id}
              onClick={() => handleSelectRecipe(recipe.id)}
              className={`rounded-lg border bg-cyber-panel/40 backdrop-blur-sm cursor-pointer transition-all overflow-hidden ${
                isSelected
                  ? 'border-cyber-cyan/60 bg-cyber-cyan/10'
                  : isCurrent
                  ? 'border-emerald-500/50 bg-emerald-900/10'
                  : 'border-cyber-line hover:border-cyber-cyan/40 hover:bg-cyber-line/20'
              }`}
            >
              <div className="flex items-center justify-between px-3 py-2.5">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <button
                    onClick={(e) => handleToggleExpand(recipe.id, e)}
                    className="flex-shrink-0 text-cyber-cyan"
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-orbitron text-xs tracking-[0.1em] ${
                        isCurrent ? 'text-emerald-400' : 'text-slate-200'
                      }`}>
                        {recipe.name}
                      </span>
                      {isCurrent && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-400 border border-emerald-500/40 font-mono">
                          运行中
                        </span>
                      )}
                      {needsCooling && (
                        <span
                          className={hasCooling ? 'text-sky-400' : 'text-rose-400'}
                          title={hasCooling ? '冷却就绪' : '冷却不足'}
                        >
                          <Snowflake size={10} />
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">
                      {recipe.description}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[9px] font-mono text-slate-500 flex-shrink-0">
                  <span className="flex items-center gap-1">
                    <Cpu size={9} />
                    {recipe.requiredDeviceIds.length}
                  </span>
                  <span className="flex items-center gap-1">
                    <Thermometer size={9} />
                    {Object.keys(recipe.targetTemperatures).length}
                  </span>
                </div>
              </div>

              {isExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-cyber-line/50">
                  <div className="space-y-2">
                    <div>
                      <div className="text-[9px] font-mono text-slate-500 mb-1 tracking-wider">
                        设备清单
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {recipe.requiredDeviceIds.map(devId => {
                          const dev = devices[devId];
                          if (!dev) return null;
                          const isOn = dev.status === 'on' || dev.status === 'standby' || dev.status === 'warning';
                          return (
                            <span
                              key={devId}
                              className={`text-[9px] px-2 py-0.5 rounded font-mono border ${
                                isOn
                                  ? 'bg-emerald-900/20 text-emerald-400 border-emerald-500/30'
                                  : 'bg-slate-800/50 text-slate-500 border-slate-600/50'
                              }`}
                            >
                              {dev.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-[9px] font-mono text-slate-500 mb-1 tracking-wider">
                        目标温度
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {Object.entries(recipe.targetTemperatures).map(([sensorId, temp]) => {
                          const sensor = sensors[sensorId];
                          const dev = sensor ? devices[sensor.deviceId] : null;
                          return (
                            <div
                              key={sensorId}
                              className="flex items-center justify-between px-2 py-1 rounded bg-slate-800/30 text-[9px] font-mono"
                            >
                              <span className="text-slate-400">{dev?.name || sensorId}</span>
                              <span className="text-amber-400">{temp}°C</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
