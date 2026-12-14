import React from 'react';
import { createRoot } from 'react-dom/client';
import Interview from './components/Interview.jsx';
import { LangProvider } from './lang.jsx';
import './styles.css';

// インタビューのページ（interview.html）
createRoot(document.getElementById('root')).render(
  <LangProvider title={{ ja: '留学生に聞く｜寄り道', ko: '유학생에게 묻다 | 寄り道' }}><Interview /></LangProvider>
);
