const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const HomeIcon = ({ size = 20 }) => (
  <svg {...base(size)}><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /><path d="M9.5 21v-6h5v6" /></svg>
);
export const UserIcon = ({ size = 20 }) => (
  <svg {...base(size)}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></svg>
);
export const CommentIcon = ({ size = 20 }) => (
  <svg {...base(size)}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.6A8.5 8.5 0 1 1 21 11.5Z" /></svg>
);
export const MoreIcon = ({ size = 20 }) => (
  <svg {...base(size)}><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" /></svg>
);
export const EditIcon = ({ size = 18 }) => (
  <svg {...base(size)}><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
);
export const TrashIcon = ({ size = 18 }) => (
  <svg {...base(size)}><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6 7l1 13h10l1-13" /><path d="M10 11v5M14 11v5" /></svg>
);
export const CloseIcon = ({ size = 20 }) => (
  <svg {...base(size)}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const LogoutIcon = ({ size = 18 }) => (
  <svg {...base(size)}><path d="M10 4H5.5v16H10" /><path d="M14 8l4 4-4 4" /><path d="M18 12H9" /></svg>
);
export const LockIcon = ({ size = 18 }) => (
  <svg {...base(size)}><rect x="4.5" y="10" width="15" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
);
export const ChevronLeft = ({ size = 18 }) => (<svg {...base(size)}><path d="m15 5-7 7 7 7" /></svg>);
export const ChevronRight = ({ size = 18 }) => (<svg {...base(size)}><path d="m9 5 7 7-7 7" /></svg>);
export const ArrowLeft = ({ size = 18 }) => (<svg {...base(size)}><path d="M20 12H4" /><path d="m10 6-6 6 6 6" /></svg>
);
