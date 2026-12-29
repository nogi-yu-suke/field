import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Organization } from '@/lib/workspaces';

type WorkspaceSwitcherProps = {
  organizations: Organization[] | undefined;
  selectedId: string | null;
  isLoading: boolean;
  error: unknown;
  onSelect: (organizationId: string) => void;
};

function WorkspaceSwitcher({ organizations, selectedId, isLoading, error, onSelect }: WorkspaceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = organizations?.find((organization) => organization.id === selectedId);
  const hasOptions = Boolean(organizations && organizations.length > 0);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  let name = selected?.name ?? '';
  if (isLoading) name = '読み込み中…';
  else if (error) name = '取得に失敗しました';
  else if (!hasOptions) name = '所属する組織がありません';

  return (
    <div className="workspace-root" ref={rootRef}>
      <button
        className="workspace-switcher"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={!hasOptions}
        onClick={() => setOpen((value) => !value)}
      >
        <div className="workspace-symbol">{selected ? selected.name.charAt(0) : '–'}</div>
        <div className="workspace-copy">
          <span>ワークスペース</span>
          <strong>{name}</strong>
        </div>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && organizations ? (
        <ul className="workspace-menu" id={listId} role="listbox" aria-label="ワークスペースを切り替え">
          {organizations.map((organization) => {
            const isSelected = organization.id === selectedId;
            return (
              <li key={organization.id} role="option" aria-selected={isSelected}>
                <button
                  className="workspace-option"
                  type="button"
                  onClick={() => {
                    onSelect(organization.id);
                    setOpen(false);
                  }}
                >
                  <span className="workspace-option-symbol">{organization.name.charAt(0)}</span>
                  <span className="workspace-option-name">{organization.name}</span>
                  {isSelected ? <Check size={15} aria-hidden="true" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export default WorkspaceSwitcher;
