import React from 'react';
import {
  Code,
  GitBranch,
  Heart,
  Mail,
  MessageSquare,
  Palette,
  Shield,
} from 'lucide-react';
import { PageRoute } from '../types';

interface FooterProps {
  focusMode: boolean;
  showKeyTips: boolean;
  themeName: string;
  onOpenThemePicker: () => void;
  onOpenModal: (modal: 'contact' | 'support' | 'version') => void;
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({
  focusMode,
  showKeyTips,
  themeName,
  onOpenThemePicker,
  onOpenModal,
  onNavigate,
}) => {
  return (
    <footer className={`mt-footer ${focusMode ? 'focus-hidden' : ''}`}>
      {showKeyTips && (
        <div className="key-tips">
          <span>
            <span className="key-badge">tab</span> +{' '}
            <span className="key-badge">enter</span> - restart test
          </span>
          <span>
            <span className="key-badge">esc</span> or{' '}
            <span className="key-badge">ctrl</span> +{' '}
            <span className="key-badge">shift</span> +{' '}
            <span className="key-badge">p</span> - command line
          </span>
        </div>
      )}

      <div className="footer-links-row">
        <div className="footer-left-links">
          <button
            className="footer-link"
            onClick={() => onOpenModal('contact')}
          >
            <Mail size={14} /> contact
          </button>
          <button
            className="footer-link"
            onClick={() => onOpenModal('support')}
          >
            <Heart size={14} /> support
          </button>
          <a
            className="footer-link"
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
          >
            <Code size={14} /> github
          </a>
          <a
            className="footer-link"
            href="https://discord.com"
            target="_blank"
            rel="noreferrer"
          >
            <MessageSquare size={14} /> discord
          </a>
          <button
            className="footer-link"
            onClick={() => onNavigate('/about')}
          >
            <Shield size={14} /> terms & privacy
          </button>
        </div>

        <div className="footer-right-links">
          <button className="footer-link" onClick={onOpenThemePicker}>
            <Palette size={14} /> {themeName}
          </button>
          <button
            className="footer-link"
            onClick={() => onOpenModal('version')}
          >
            <GitBranch size={14} /> v26.43.0-clone
          </button>
        </div>
      </div>
    </footer>
  );
};
