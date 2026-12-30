// آیکون‌های خطی (به سبک lucide) — همه inline SVG
import React from 'react'

const make = (name, children, viewBox = '0 0 24 24') => {
  const Icon = ({ className = 'h-4 w-4', ...props }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
  Icon.displayName = name
  return Icon
}

const P = (d, k) => <path key={k} d={d} />

export const House = make('House', [P('M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8', 'a'), P('M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'b')])
export const Settings = make('Settings', [P('M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z', 'a'), <circle key="b" cx="12" cy="12" r="3" />])
export const ReceiptText = make('ReceiptText', [<path key="a" d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z" />, P('M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8', 'b'), P('M12 17.5v-11', 'c')])
export const Users = make('Users', [<path key="a" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />, <circle key="b" cx="9" cy="7" r="4" />, P('M22 21v-2a4 4 0 0 0-3-3.87', 'c'), P('M16 3.13a4 4 0 0 1 0 7.75', 'd')])
export const ChartColumn = make('ChartColumn', [<path key="a" d="M3 3v16a2 2 0 0 0 2 2h16" />, P('M18 17V9', 'b'), P('M13 17V5', 'c'), P('M8 17v-3', 'd')])
export const CalendarClock = make('CalendarClock', [P('M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5', 'a'), P('M16 2v4', 'b'), P('M8 2v4', 'c'), P('M3 13h9', 'd'), <circle key="e" cx="16" cy="16" r="6" />, P('M16 14v2l1 1', 'f')])
export const TriangleAlert = make('TriangleAlert', [P('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'a'), P('M12 9v4', 'b'), P('M12 17h.01', 'c')])
export const CircleCheck = make('CircleCheck', [<circle key="a" cx="12" cy="12" r="10" />, P('m9 12 2 2 4-4', 'b')])
export const Wallet = make('Wallet', [P('M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1', 'a'), P('M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4', 'b')])
export const Plus = make('Plus', [P('M5 12h14', 'a'), P('M12 5v14', 'b')])
export const Minus = make('Minus', [P('M5 12h14', 'a')])
export const Check = make('Check', [P('M20 6 9 17l-5-5', 'a')])
export const X = make('X', [P('M18 6 6 18', 'a'), P('m6 6 12 12', 'b')])
export const ChevronLeft = make('ChevronLeft', [P('m15 18-6-6 6-6', 'a')])
export const ChevronRight = make('ChevronRight', [P('m9 18 6-6-6-6', 'a')])
export const ChevronsLeft = make('ChevronsLeft', [P('m11 17-5-5 5-5', 'a'), P('m18 17-5-5 5-5', 'b')])
export const ChevronsRight = make('ChevronsRight', [P('m6 17 5-5-5-5', 'a'), P('m13 17 5-5-5-5', 'b')])
export const Pencil = make('Pencil', [P('M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z', 'a'), P('m15 5 4 4', 'b')])
export const Trash2 = make('Trash2', [P('M3 6h18', 'a'), P('M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'b'), P('M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'c'), P('M10 11v6', 'd'), P('M14 11v6', 'e')])
export const Search = make('Search', [<circle key="a" cx="11" cy="11" r="8" />, P('m21 21-4.3-4.3', 'b')])
export const Bell = make('Bell', [P('M10.268 21a2 2 0 0 0 3.464 0', 'a'), P('M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326', 'b')])
export const LogOut = make('LogOut', [P('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'a'), <polyline key="b" points="16 17 21 12 16 7" />, <line key="c" x1="21" x2="9" y1="12" y2="12" />])
export const Monitor = make('Monitor', [<rect key="a" width="20" height="14" x="2" y="3" rx="2" />, <line key="b" x1="8" x2="16" y1="21" y2="21" />, <line key="c" x1="12" x2="12" y1="17" y2="21" />])
export const Moon = make('Moon', [P('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z', 'a')])
export const Sun = make('Sun', [<circle key="a" cx="12" cy="12" r="4" />, P('M12 2v2', 'b'), P('M12 20v2', 'c'), P('m4.93 4.93 1.41 1.41', 'd'), P('m17.66 17.66 1.41 1.41', 'e'), P('M2 12h2', 'f'), P('M20 12h2', 'g'), P('m6.34 17.66-1.41 1.41', 'h'), P('m19.07 4.93-1.41 1.41', 'i')])
export const User = make('User', [P('M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'a'), <circle key="b" cx="12" cy="7" r="4" />])
export const CalendarDays = make('CalendarDays', [P('M8 2v4', 'a'), P('M16 2v4', 'b'), <rect key="c" width="18" height="18" x="3" y="4" rx="2" />, P('M3 10h18', 'd'), P('M8 14h.01', 'e'), P('M12 14h.01', 'f'), P('M16 14h.01', 'g'), P('M8 18h.01', 'h'), P('M12 18h.01', 'i'), P('M16 18h.01', 'j')])
export const Phone = make('Phone', [P('M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z', 'a')])
export const Smartphone = make('Smartphone', [<rect key="a" width="14" height="20" x="5" y="2" rx="2" ry="2" />, P('M12 18h.01', 'b')])
export const Mail = make('Mail', [<rect key="a" width="20" height="16" x="2" y="4" rx="2" />, P('m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7', 'b')])
export const CheckCheck = make('CheckCheck', [P('M18 6 7 17l-5-5', 'a'), P('m22 10-7.5 7.5L13 16', 'b')])
export const ArrowLeft = make('ArrowLeft', [P('m12 19-7-7 7-7', 'a'), P('M19 12H5', 'b')])
export const Loader = make('Loader', [P('M21 12a9 9 0 1 1-6.219-8.56', 'a')])
export const Info = make('Info', [<circle key="a" cx="12" cy="12" r="10" />, P('M12 16v-4', 'b'), P('M12 8h.01', 'c')])
export const CircleX = make('CircleX', [<circle key="a" cx="12" cy="12" r="10" />, P('m15 9-6 6', 'b'), P('m9 9 6 6', 'c')])
export const CircleCheckBig = make('CircleCheckBig', [P('M21.801 10A10 10 0 1 1 17 3.335', 'a'), P('m9 11 3 3L22 4', 'b')])
export const Download = make('Download', [P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'a'), <polyline key="b" points="7 10 12 15 17 10" />, <line key="c" x1="12" x2="12" y1="15" y2="3" />])
export const Upload = make('Upload', [P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'a'), <polyline key="b" points="17 8 12 3 7 8" />, <line key="c" x1="12" x2="12" y1="3" y2="15" />])
export const Paperclip = make('Paperclip', [P('m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48', 'a')])
