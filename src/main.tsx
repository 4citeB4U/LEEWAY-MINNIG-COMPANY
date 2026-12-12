/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.BOOTSTRAP.ENTRY
TAG: LEEWAY.WORKFORCE.CLIENT.ENTRY
5WH:
  WHAT: React DOM entry point mounting the LeeWay Executive Office and Workforce Command Center
  WHY: Initialize the client application within strict React rendering boundaries
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/main.tsx
  WHEN: 2026-12-12
  HOW: Mounts the root App component into the #root DOM element with global Tailwind styles
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
