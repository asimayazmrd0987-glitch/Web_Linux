// ============================================================
// ContextMenu — Dynamic right-click menu with edge detection
// ============================================================

import { useLayoutEffect, useEffect, useRef, memo } from 'react';
import { useOS } from '@/hooks/useOSStore';
import * as Icons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const DynamicIcon = ({ name, ...props }: { name: string } & LucideProps) => {
  const IconComp = (Icons as unknown as Record<string, React.ComponentType<LucideProps>>)[name];
  return IconComp ? <IconComp {...props} /> : null;
};

const ContextMenu = memo(function ContextMenu() {
  const { state, dispatch } = useOS();
  const menuRef = useRef<HTMLDivElement>(null);
  const { contextMenu } = state;

  useEffect(() => {
    if (!contextMenu.visible) return;
    const handleClick = () => dispatch({ type: 'HIDE_CONTEXT_MENU' });
    const timer = setTimeout(() => {
      window.addEventListener('click', handleClick, { once: true });
    }, 50);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('click', handleClick);
    };
  }, [contextMenu.visible, dispatch]);

  const {x,y} = contextMenu;
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const place = () => {
      el.style.left = Math.max(8, Math.min(x, window.innerWidth - el.offsetWidth - 8)) + 'px';
      el.style.top = Math.max(8, Math.min(y, window.innerHeight - el.offsetHeight - 8)) + 'px';
    };
    place();
    window.addEventListener('resize',place);
    return () => window.removeEventListener('resize',place);
  }, [x,y,contextMenu]);

  if (!contextMenu.visible) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-[4000] py-1.5 select-none"
      style={{
        left: x,
        top: y,
        minWidth: 180,
        maxWidth: 280,
        background: 'var(--bg-context-menu)',
        borderRadius: 8,
        border: '1px solid var(--border-default)',
        boxShadow: 'var(--shadow-lg)',
        animation: 'ctxAppear 120ms cubic-bezier(0, 0, 0.2, 1)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {contextMenu.items.map((item) => {
        if (item.divider) {
          return (
            <div
              key={item.id}
              className="my-1 mx-2"
              style={{ height: 1, background: 'var(--border-subtle)' }}
            />
          );
        }
        return (
          <button
            key={item.id}
            className="w-full flex items-center gap-2.5 px-3 h-8 text-sm transition-colors"
            style={{
              color: item.disabled ? 'var(--text-disabled)' : 'var(--text-primary)',
              borderRadius: 4,
              margin: '0 4px',
              width: 'calc(100% - 8px)',
              cursor: item.disabled ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!item.disabled) e.currentTarget.style.background = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
            onClick={() => {
              if (item.disabled) return;
              dispatch({ type: 'HIDE_CONTEXT_MENU' });
              // Action dispatch handled by parent based on action string
              handleMenuAction(item.action, state, dispatch);
            }}
          >
            {item.icon && (
              <DynamicIcon name={item.icon} size={16} className="shrink-0" />
            )}
            <span className="flex-1 text-left truncate">{item.label}</span>
            {item.shortcut && (
              <span className="text-[10px] text-[var(--text-disabled)] ml-2">{item.shortcut}</span>
            )}
          </button>
        );
      })}

      <style>{`
        @keyframes ctxAppear {
          from { opacity: 0; transform: scale(0.95) translateY(-4px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
});

function handleMenuAction(action: string, state: unknown, dispatch: React.Dispatch<import('@/types').OSAction>) {
  const osState = state as import('@/types').OSState;
  const [cmd, ...args] = action.split(':');
  switch (cmd) {
    case 'OPEN_APP': {
      if (args[0]) dispatch({ type: 'OPEN_WINDOW', appId: args[0] });
      break;
    }
    case 'NEW_FOLDER': {
      const folderName = prompt('Enter folder name:', 'New Folder');
      if (folderName) {
        dispatch({
          type: 'ADD_DESKTOP_ICON',
          icon: {
            name: folderName,
            icon: 'Folder',
            appId: undefined,
            position: { x: 16, y: 16 },
            isSelected: false,
          },
        });
      }
      break;
    }
    case 'NEW_DOCUMENT': {
      const docName = prompt('Enter document name:', 'New Document.txt');
      if (docName) {
        dispatch({
          type: 'ADD_DESKTOP_ICON',
          icon: {
            name: docName,
            icon: 'FileText',
            appId: 'texteditor',
            position: { x: 96, y: 16 },
            isSelected: false,
          },
        });
      }
      break;
    }
    case 'OPEN_TERMINAL': {
      dispatch({ type: 'OPEN_WINDOW', appId: 'terminal' });
      break;
    }
    case 'CHANGE_BG':
    case 'SHOW_SETTINGS': {
      dispatch({ type: 'OPEN_WINDOW', appId: 'settings' });
      break;
    }
    case 'ARRANGE_ICONS': {
      dispatch({ type: 'ARRANGE_DESKTOP_ICONS' });
      break;
    }
    case 'PIN_DOCK': {
      if (args[0]) dispatch({ type: 'PIN_TO_DOCK', appId: args[0] });
      break;
    }
    case 'UNPIN_DOCK': {
      if (args[0]) dispatch({ type: 'UNPIN_FROM_DOCK', appId: args[0] });
      break;
    }
    case 'QUIT_APP': {
      if (args[0]) dispatch({ type: 'CLOSE_WINDOW', windowId: { appId: args[0] } });
      break;
    }
    case 'MINIMIZE_ALL': {
      dispatch({ type: 'MINIMIZE_ALL' });
      break;
    }
    case 'CUT': {
      if (osState && 'contextMenu' in osState && osState.contextMenu.contextData?.iconId) {
        const iconId = osState.contextMenu.contextData.iconId as string;
        dispatch({ type: 'CUT_FILE', id: iconId });
      }
      break;
    }
    case 'COPY': {
      if (osState && 'contextMenu' in osState && osState.contextMenu.contextData?.iconId) {
        const iconId = osState.contextMenu.contextData.iconId as string;
        dispatch({ type: 'COPY_FILE', id: iconId });
      }
      break;
    }
    case 'RENAME': {
      if (osState && 'contextMenu' in osState && osState.contextMenu.contextData?.iconId) {
        const iconId = osState.contextMenu.contextData.iconId as string;
        const icon = osState.desktopIcons.find((i: import('@/types').DesktopIcon) => i.id === iconId);
        if (icon) {
          const newName = prompt('Rename:', icon.name);
          if (newName) {
            dispatch({ type: 'RENAME_DESKTOP_ICON', id: icon.id, name: newName });
          }
        }
      }
      break;
    }
    case 'TRASH': {
      if (osState && 'contextMenu' in osState && osState.contextMenu.contextData?.iconId) {
        const iconId = osState.contextMenu.contextData.iconId as string;
        dispatch({ type: 'REMOVE_DESKTOP_ICON', id: iconId });
      }
      break;
    }
    default:
      break;
  }
}

export default ContextMenu;
