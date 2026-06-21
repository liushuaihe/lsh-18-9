import { useState } from 'react';
import { TopBar } from '@/components/TopBar/TopBar';
import { DevicePanel } from '@/components/DevicePanel/DeviceGroup';
import { TempMonitor } from '@/components/TempMonitor/TempMonitor';
import { AlertPanel } from '@/components/AlertPanel/AlertPanel';
import { FuseBanner } from '@/components/AlertPanel/FuseBanner';
import { DependencyView } from '@/components/DependencyTree/DependencyView';
import { RecipePanel } from '@/components/RecipePanel/RecipePanel';
import { useTemperatureSimulation } from '@/hooks/useTemperatureSimulation';
import { useMonitorStore } from '@/store/useMonitorStore';
import { DEVICE_GROUPS } from '@/data/mockData';
import { Settings2, BookOpen } from 'lucide-react';

type LeftTab = 'devices' | 'recipes';

export default function Home() {
  useTemperatureSimulation();
  const { alerts, visualFlash, currentRecipeId } = useMonitorStore();
  const [leftTab, setLeftTab] = useState<LeftTab>('devices');

  return (
    <div className={`w-screen h-screen flex flex-col bg-cyber-bg overflow-hidden relative
      ${visualFlash === 'fault' ? 'flash-fault' : ''}
      ${visualFlash === 'fuse' ? 'flash-fuse' : ''}
    `}>
      <div className="absolute inset-0 pointer-events-none cyber-grid opacity-30" />
      <div className="absolute inset-0 pointer-events-none bg-noise" />

      <TopBar />

      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* LEFT PANEL */}
        <div className="w-[42%] xl:w-[44%] h-full border-r border-cyber-line/70 p-4 flex flex-col gap-4 bg-cyber-bg/60">
          <div className="flex items-center gap-1 bg-cyber-panel/50 rounded-lg p-1 border border-cyber-line/50">
            <button
              onClick={() => setLeftTab('devices')}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-mono transition-all ${
                leftTab === 'devices'
                  ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/40 shadow-neon-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-cyber-line/30'
              }`}
            >
              <Settings2 size={14} />
              设备控制
            </button>
            <button
              onClick={() => setLeftTab('recipes')}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-mono transition-all ${
                leftTab === 'recipes'
                  ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/40 shadow-neon-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-cyber-line/30'
              }`}
            >
              <BookOpen size={14} />
              配方管理
              {currentRecipeId && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(0,255,136,0.7)]" />
              )}
            </button>
          </div>

          <div className="flex-1 min-h-0">
            {leftTab === 'devices' ? (
              <DevicePanel groups={DEVICE_GROUPS} />
            ) : (
              <RecipePanel />
            )}
          </div>
          <div className="flex-shrink-0">
            <DependencyView />
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex-1 h-full flex flex-col gap-4 p-4 bg-cyber-bg/50">
          <FuseBanner />

          <div className="flex-1 grid grid-rows-[auto_1fr] gap-4 min-h-0">
            <div className="flex-1 min-h-0 overflow-hidden">
              <TempMonitor />
            </div>
            <AlertPanel alerts={alerts} />
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyber-cyan/50 to-transparent pointer-events-none" />
      <div className="absolute top-14 left-0 w-0.5 bottom-0 bg-gradient-to-b from-cyber-cyan/40 via-transparent to-cyber-cyan/40 pointer-events-none" style={{ left: '42%' }} />
    </div>
  );
}
