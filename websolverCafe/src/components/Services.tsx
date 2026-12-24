import React from 'react';
import { Globe, Smartphone, Code2, Bot, Cpu, Layers, ArrowUpRight } from 'lucide-react';
import { useData } from '../context/DataContext';

interface ServicesProps {
  onStartService?: (serviceTitle: string) => void;
}

const getServiceIcon = (iconName: string) => {
  switch (iconName) {
    case 'Globe':
      return Globe;
    case 'Smartphone':
    case 'Apple':
      return Smartphone;
    case 'Bot':
      return Bot;
    case 'Cpu':
      return Cpu;
    case 'Code2':
      return Code2;
    default:
      return Layers;
  }
};

export const Services: React.FC<ServicesProps> = ({ onStartService }) => {
  const { services } = useData();

  return (
    <section id="services" className="scroll-mt-16 py-16 sm:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 reveal">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Services
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
              How I Can Help Your Business
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            End-to-end engineering tailored for reliability, speed, and commercial growth.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => {
            const Icon = getServiceIcon(service.iconName);
            const num = String(idx + 1).padStart(2, '0');
            return (
              <div
                key={service.id}
                className="surface-card rounded-2xl p-6 flex flex-col justify-between reveal"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-600">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {num}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {service.shortDesc}
                  </p>

                  {service.techTags && service.techTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {service.techTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <a
                  href="#contact"
                  onClick={() => onStartService?.(service.title)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 pt-3 border-t border-slate-100"
                >
                  <span>Discuss this service</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
