const icons={
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 display:'M5 3.7h14q3 0 3 3v10.6q0 3-3 3H5q-3 0-3-3V6.7q0-3 3-3z M6 7h12v10H6z',
 chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 wifi:'M2 8q10-9 20 0 M5 12q7-6.5 14 0 M8.5 15.5q3.5-3.3 7 0 M11.5 19a.5.5 0 1 1 1 0 .5.5 0 0 1-1 0',
 pin:'M12 22S4.3 14 4.3 9.6a7.7 7.7 0 1 1 15.4 0C19.7 14 12 22 12 22z M9 9.6a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 bolt:'M13.6 1.8 4.2 13.1h6.6L10.3 22l9.5-12.1H13z',
 plug:'M4 5h16q2 0 2 2l-2 8q0 1-2 1H6q-2 0-2-1L2 7q0-2 2-2z M7 9h.2m4.7 0h.2m4.7 0h.2M9 12h.2m5.7 0h.2M8 16v3h8v-3M12 19v3',
 camera:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2z M16 10l6-4v12l-6-4',
 fix:'M4 4h4m-4 0v4m16-4h-4m4 0v4M4 20h4m-4 0v-4m16 4h-4m4 0v-4M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M11 12h2 M12 11v2',
 open:'M5 19 19 5M6 5h13v13',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',
 close:'m6 6 12 12M6 18 18 6',reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',reduce:'M9 3v6H3M15 3v6h6M9 21v-6H3m12 6v-6h6',
 drag:'M6 8q-5 1-5 4t5 4M18 8q5 1 5 4t-5 4 M4 13l2 3-3 2m14-5 1 3 4-1M12 3v18m-3-3 3 3 3-3m-6-12 3-3 3 3',
 kit:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10'
};
export const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
