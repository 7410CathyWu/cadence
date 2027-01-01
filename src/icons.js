const face='<circle cx="12" cy="12" r="9.25"/><path stroke-width="2.2" d="M8.8 10h.01M15.2 10h.01"/>';
const paths = {
  mail:'<rect x="2.4" y="4.7" width="19.2" height="14.6" rx="2.7"/><path d="m3.2 6.3 7.5 5.9a2.1 2.1 0 0 0 2.6 0l7.5-5.9"/>',
  resonated:face+'<path d="M8.2 13.5Q12 18.8 15.8 13.5"/>',
  neutral:face+'<path d="M9 15h6"/>',
  not_quite:face+'<path d="M8.5 16Q12 11.8 15.5 16"/>',
  muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  comment: '<path d="M21 11a8.6 8.6 0 0 1-9 8.5 11 11 0 0 1-4.2-.9L3 20l1.5-4.5A8.1 8.1 0 0 1 3 11a9 8.5 0 0 1 18 0Z"/>',
  translate: '<path d="M11 14H7l-4 3V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2M7 8h6m-6 3h2"/><path d="M13 10h6a2 2 0 0 1 2 2v9l-3-3h-5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zm1 4h4"/>',
  cinema:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>',
  highlighter: '<path d="m9 15 8-11 4 4-10 9M9 15l2 2-4 4H3v-4zM3 22h13"/>',
  underline: '<path d="M6 4v7a6 6 0 0 0 12 0V4M4 21h16"/>',
  bold: '<path d="M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z"/>',
  note: '<path d="M15 4H4v16h16V9M12 12l8-8 2 2-8 8-3 1z"/>',
  clear: '<path d="m8 18-5-5 10-10 8 8-7 7H8zm0 0 6-6M8 22h13"/>',
  interests:
    '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z"/>',
  talks:
    '<rect x="4" y="4" width="16" height="12" rx="3"/><path d="m9 20 3-4h5M10 8l5 3-5 3Z"/>',
  library: '<path d="M4 5h7v15H4zM14 4l6 1-2 15-6-1Z"/>',
  expressions: '<path d="M5 6h5v6H6c0 3 1 4 3 5M14 6h5v6h-4c0 3 1 4 3 5"/>',
  review: '<path d="M5 7a8 8 0 1 1-1 8M5 3v5h5M12 7v5l3 2"/>',
  daily:
    '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14h3M13 14h3"/>',
  settings:
    '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  click: '<path d="m4 3 7.5 18 2.8-7.7L22 10.5 4 3Z"/>',
  back: '<path d="M20 12H5m5-5-5 5 5 5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 5H5v15h15v-5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
  music:
    '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  photo:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 5 5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  refresh:
    '<path d="M20 4v5h-5M4 20v-5h5M19 9a7 7 0 0 0-12-4M5 15a7 7 0 0 0 12 4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
};
export function icon(name, size = 20) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.6");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  // All paths are the fixed, project-authored geometry above, never user content.
  svg.innerHTML = paths[name] || paths.library;
  return svg;
}
