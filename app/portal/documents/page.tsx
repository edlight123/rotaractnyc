'use client';

/**
 * Documents — a Drive-first launcher.
 *
 * The club's single source of truth for documents is the RotaractNYC shared
 * Google Drive. Rather than maintain a parallel file store, this page is a
 * curated set of shortcuts into the real Drive folders, with an optional
 * in-page preview. Board-only areas (governance, finance, fundraising,
 * marketing) are gated by role.
 */

import { useState } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import PageHeader from '@/components/portal/PageHeader';
import {
  ExternalLink,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

type Access = 'all' | 'board' | 'treasurer';

type DriveFolder = {
  name: string;
  description: string;
  folderId: string;
  access: Access;
};

// Folder IDs are the real RotaractNYC shared-drive folders.
const FOLDERS: DriveFolder[] = [
  {
    name: 'Start Here',
    description: 'Club handbook, annual calendar, onboarding, and key links.',
    folderId: '15m8gxL5AoSNK93MPNBeYiZiP6ZEZPYSA',
    access: 'all',
  },
  {
    name: 'Member Resources',
    description: 'Committee guides and resources for active members.',
    folderId: '1rsVEs_SW6h95hgS7_sDESrdJqp0qDuTv',
    access: 'all',
  },
  {
    name: 'Committee Leadership',
    description: 'Playbooks, charters, and chair resources.',
    folderId: '1YPBzgysC2YnCJkQ6PSpshH4y3fcHYWFr',
    access: 'all',
  },
  {
    name: 'Brand Assets',
    description: 'Logos, letterheads, and branded templates.',
    folderId: '1TVAplu88cSKTFlQZHipvQ043RwnRRhHh',
    access: 'all',
  },
  {
    name: 'Governance & Admin',
    description: 'Bylaws, board minutes, policies, and legal records.',
    folderId: '1X91MqPQxr-L8A0Qxa_mthvc2cdoaZ0qL',
    access: 'board',
  },
  {
    name: 'Finance',
    description: 'Budgets, treasurer reports, and payment records.',
    folderId: '1C1qlZB-SpoOLzp8sPxRVqiF1zzMNWP44',
    access: 'treasurer',
  },
  {
    name: 'Fundraising & Sponsorships',
    description: 'Grants, partnership proposals, and donor records.',
    folderId: '1wE1Rzoy-rCNEsUHzJJkkZTeU51AlxjgI',
    access: 'board',
  },
  {
    name: 'Marketing & Communications',
    description: 'Social media, newsletters, press, and photos.',
    folderId: '1m_U34c_TiO7WVw44T1znsOo4kj6hDLN0',
    access: 'board',
  },
];

const folderUrl = (id: string) => `https://drive.google.com/drive/folders/${id}`;
const embedUrl = (id: string) => `https://drive.google.com/embeddedfolderview?id=${id}#grid`;

export default function DocumentsPage() {
  const { member } = useAuth();
  const [preview, setPreview] = useState<string | null>(null);

  const isBoard = member?.role === 'board' || member?.role === 'president' || member?.role === 'treasurer';
  const isTreasurer = member?.role === 'treasurer' || member?.role === 'president';

  const canSee = (a: Access) => a === 'all' || (a === 'board' && isBoard) || (a === 'treasurer' && isTreasurer);
  const visible = FOLDERS.filter((f) => canSee(f.access));

  return (
    <div className="max-w-5xl mx-auto space-y-6 page-enter">
      <PageHeader
        eyebrow="Resources"
        title="Documents"
        subtitle="The club keeps its files in one shared Google Drive. Open a folder, or look inside it here."
        actions={
          <a
            href={folderUrl('0ADWZPQOHjpGhUk9PVA')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sm btn-secondary"
          >
            Open the whole Drive
            <ExternalLink className="w-4 h-4" />
          </a>
        }
      />

      <div className="grid sm:grid-cols-2 gap-4">
        {visible.map((f) => {
          const open = preview === f.folderId;
          return (
            <div key={f.folderId} className="p-card p-6">
              <div>
                <div>
                  <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white leading-tight">{f.name}</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{f.description}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <a
                      href={folderUrl(f.folderId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-cranberry hover:text-cranberry-800 dark:text-cranberry-400 transition-colors"
                    >
                      Open in Drive <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => setPreview(open ? null : f.folderId)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                      aria-expanded={open}
                    >
                      {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      {open ? 'Hide' : 'Look inside'}
                    </button>
                  </div>
                </div>
              </div>

              {open && (
                <div className="mt-4 rounded-tile overflow-hidden">
                  <iframe
                    src={embedUrl(f.folderId)}
                    className="w-full h-[320px] bg-white"
                    title={`${f.name}, Google Drive`}
                    loading="lazy"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isBoard && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          To add or move files, use Google Drive. Changes show up here on their own.
        </p>
      )}
    </div>
  );
}
