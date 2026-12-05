import React from 'react';
import {
  Code,
  FileText,
  GitBranch,
  Heart,
  Lock,
  Mail,
  MessageSquare,
  Palette,
  Shield,
  Twitter,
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
            href="https://github.com/monkeytypegame/monkeytype"
            target="_blank"
            rel="noreferrer"
          >
            <Code size={14} /> github
          </a>
          <a
            className="footer-link"
            href="https://discord.gg/monkeytype"
            target="_blank"
            rel="noreferrer"
          >
            <MessageSquare size={14} /> discord
          </a>
          <a
            className="footer-link"
            href="https://x.com/monkeytype"
            target="_blank"
            rel="noreferrer"
          >
            <Twitter size={14} /> twitter
          </a>
          <button
            className="footer-link"
            onClick={() => onNavigate('/about')}
          >
            <FileText size={14} /> terms
          </button>
          <button
            className="footer-link"
            onClick={() => onNavigate('/about')}
          >
            <Shield size={14} /> security
          </button>
          <button
            className="footer-link"
            onClick={() => onNavigate('/about')}
          >
            <Lock size={14} /> privacy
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
            <GitBranch size={14} /> v26.43.0
          </button>
        </div>
      </div>
    </footer>
  );
};
