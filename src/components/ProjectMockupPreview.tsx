import { Compass, FileSpreadsheet, Globe, ShieldCheck, Terminal, Ticket } from 'lucide-react';
import type { ProjectId } from '../types/portfolio';

interface ProjectMockupPreviewProps {
  projectId: ProjectId;
}

export function ProjectMockupPreview({ projectId }: ProjectMockupPreviewProps) {
  switch (projectId) {
    case 'qskill-platform':
      return (
        <div className="w-full h-full bg-[#ECEAE4] p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#171717]/15 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#3457E8] inline-block" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#171717]">qskill.in</span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">E-Learning Platform</span>
          </div>

          <div className="my-6 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-8 bg-[#F5F3EE] border border-[#171717]/15 p-4 sm:p-5">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#3457E8] mb-2">Structured Learning</div>
              <div className="font-display text-lg sm:text-xl font-bold text-[#171717] leading-tight">
                Course Catalog &amp; Guided Tracks
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {['React.js', 'Node.js', 'Supabase'].map((t) => (
                  <span key={t} className="text-[10px] font-mono px-2 py-0.5 border border-[#171717]/20 text-[#171717]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="col-span-4 bg-[#171717] text-[#F5F3EE] p-4 flex flex-col justify-between h-full">
              <ShieldCheck className="w-5 h-5 text-[#F36B3F] mb-3" />
              <div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-[#F5F3EE]/60">Verified</div>
                <div className="text-xs font-medium mt-0.5">Certificate Check</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#777777] border-t border-[#171717]/15 pt-3">
            <span>REST APIs / PostgreSQL</span>
            <span className="text-[#3457E8]">Active Verification →</span>
          </div>
        </div>
      );

    case 'qskill-lms':
      return (
        <div className="w-full h-full bg-[#1E1E1E] text-[#F5F3EE] p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#F5F3EE]/15 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#F36B3F] rounded-full" />
              <span className="font-mono text-[11px] uppercase tracking-widest">student.qskill.in</span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#F5F3EE]/50">LMS + Helpdesk</span>
          </div>

          <div className="my-6 grid grid-cols-2 gap-3">
            <div className="border border-[#F5F3EE]/15 p-4 bg-[#151515]">
              <Terminal className="w-4 h-4 text-[#3457E8] mb-3" />
              <div className="text-xs font-medium">Flask Backend</div>
              <div className="text-[11px] text-[#F5F3EE]/60 mt-1">Auth, profiles &amp; course tracking</div>
            </div>
            <div className="border border-[#F5F3EE]/15 p-4 bg-[#151515]">
              <Ticket className="w-4 h-4 text-[#F36B3F] mb-3" />
              <div className="text-xs font-medium">Support Tickets</div>
              <div className="text-[11px] text-[#F5F3EE]/60 mt-1">Firebase real-time sync</div>
            </div>
          </div>

          <div className="border border-[#F5F3EE]/15 p-3 flex items-center justify-between bg-[#151515]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#F5F3EE]/60">helpdesk.qskill.in</span>
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-[#F36B3F]">
              <span className="w-1.5 h-1.5 bg-[#F36B3F] rounded-full animate-pulse" />
              Live Student-Admin Updates
            </span>
          </div>
        </div>
      );

    case 'sundarban-safari':
      return (
        <div className="w-full h-full bg-[#F5F3EE] border border-[#171717]/15 p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#171717]/15 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#3457E8]" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#171717]">sundarbandeltasafari.com</span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#F36B3F]">Client Project</span>
          </div>

          <div className="my-6 space-y-3">
            <div className="bg-[#171717] text-[#F5F3EE] p-4 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#F5F3EE]/60">Tourism Storefront</div>
                <div className="font-display text-lg font-semibold mt-0.5">Tour Packages &amp; Itineraries</div>
              </div>
              <Globe className="w-6 h-6 text-[#F36B3F]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-[#171717]/20 p-3">
                <div className="font-mono text-[10px] text-[#777777]">DATABASE</div>
                <div className="text-xs font-semibold text-[#171717] mt-0.5">MongoDB Dynamic Pricing</div>
              </div>
              <div className="border border-[#171717]/20 p-3">
                <div className="font-mono text-[10px] text-[#777777]">MEDIA</div>
                <div className="text-xs font-semibold text-[#171717] mt-0.5">Cloudinary Storage</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#777777] border-t border-[#171717]/15 pt-3">
            <span>Custom Admin Panel Included</span>
            <span className="text-[#171717]">React + Node.js</span>
          </div>
        </div>
      );

    case 'admin-system':
    default:
      return (
        <div className="w-full h-full bg-[#3457E8] text-[#F5F3EE] p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#F5F3EE]/25 pb-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#F5F3EE]" />
              <span className="font-mono text-[11px] uppercase tracking-widest">SR India — Internal</span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#F5F3EE]/75">Internship</span>
          </div>

          <div className="my-6 bg-[#F5F3EE] text-[#171717] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#3457E8]">Automated Sync Pipeline</span>
              <span className="w-2 h-2 bg-[#F36B3F]" />
            </div>
            <div className="space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#171717]/10 pb-1.5">
                <span>Flask Admin Panel</span>
                <span className="text-[#777777]">→ Processing</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#171717]/10 pb-1.5">
                <span>Google Sheets API</span>
                <span className="text-[#3457E8]">→ Synced</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Structured Records</span>
                <span className="text-[#F36B3F]">→ Validated</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#F5F3EE]/80 border-t border-[#F5F3EE]/25 pt-3">
            <span>Python / Flask</span>
            <span>Workflow Automation</span>
          </div>
        </div>
      );
  }
}
