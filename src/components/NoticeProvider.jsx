import { createContext, useContext, useState } from 'react';
const NoticeContext = createContext(null);
export function useNotice() { return useContext(NoticeContext); }
export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);
  return <NoticeContext.Provider value={setNotice}>
    {notice && <div className={'notice ' + (notice.type || 'success')} role="status">
      <span>{notice.message}</span><button type="button" onClick={() => setNotice(null)} aria-label="알림 닫기">×</button>
    </div>}
    {children}
  </NoticeContext.Provider>;
}