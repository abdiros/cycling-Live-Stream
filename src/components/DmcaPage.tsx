import React from "react";
import { ArrowLeft, ShieldAlert, Mail } from "lucide-react";

interface DmcaPageProps {
  onBack: () => void;
  onNavigateContact: () => void;
}

export default function DmcaPage({ onBack, onNavigateContact }: DmcaPageProps) {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-lg p-5 md:p-8 flex flex-col gap-6 text-slate-700 dark:text-neutral-300 shadow-sm dark:shadow-xl transition-colors">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-neutral-800 pb-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-neutral-400 hover:text-red-600 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to live stream
        </button>
        <span className="text-[11px] font-mono text-red-600 dark:text-red-500 uppercase tracking-wider font-bold">
          DMCA &amp; Copyright
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-red-50 dark:bg-red-600/10 border border-red-200 dark:border-red-600/30 rounded-lg text-red-600 dark:text-red-500">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white uppercase tracking-tight">
            DMCA &amp; Copyright Policy
          </h1>
          <p className="text-slate-600 dark:text-neutral-400 text-xs">
            Copyright protection and external stream review notices on cyclinglivestream.com
          </p>
        </div>
      </div>

      <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-neutral-300">
        <p>
          <strong className="text-slate-900 dark:text-white">Cycling Live Stream</strong> respects intellectual property rights and operates solely as an informational sports directory and embedded video interface referencing publicly available streams and official broadcasters. We do not host, upload, store, or re-transmit video files on our own servers.
        </p>

        <section className="bg-slate-50 dark:bg-neutral-950 p-4 rounded border border-slate-200 dark:border-neutral-800">
          <h2 className="text-slate-900 dark:text-white font-display font-bold uppercase text-sm mb-2">
            Submitting a Copyright / Takedown Notice
          </h2>
          <p className="text-slate-600 dark:text-neutral-400 text-xs leading-relaxed">
            If you are a copyright owner or authorized agent and believe an external stream reference or link on this website should be reviewed or removed, please provide:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-xs text-slate-600 dark:text-neutral-400">
            <li>Your full name, organization, and official contact email address.</li>
            <li>Identification of the copyrighted broadcast work claimed to be infringed.</li>
            <li>The exact URL(s) on cyclinglivestream.com where the reference appears.</li>
            <li>A good-faith statement confirming authorization on behalf of the rights holder.</li>
          </ul>
        </section>

        <div className="pt-2">
          <button
            type="button"
            onClick={onNavigateContact}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-5 py-2.5 rounded shadow transition-all cursor-pointer"
          >
            <Mail className="h-4 w-4" />
            <span>Submit Notice via Contact Page</span>
          </button>
        </div>
      </div>
    </div>
  );
}
