import { createContext, useContext } from 'react';

// サイト内のどこからでも「この場所を開く」ためのしくみ（地図・表紙の目次・本の「くわしく」から使う）
export const NavCtx = createContext({ goPlace: () => {}, focus: null });
export const useNav = () => useContext(NavCtx);
