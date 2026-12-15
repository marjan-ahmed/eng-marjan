// Custom open-stroke glyphs, all drawn on the same 24px grid.
const icons={
mark:'M3 20 8 4l4 10 4-10 5 16',
gateway:'M3 20V5h6v8h6V5h6v15 M9 17h6',
pin:'M12 21C7 15 4 12 4 8a8 8 0 0 1 16 0c0 4-3 7-8 13 M9 8l3-3 3 3-3 3-3-3',
page:'M3 5l9 4 9-4v14l-9 3-9-3V5 M12 9v13',
orbit:'M7 3c-4 5-2 9 3 11s9-1 9-5 M10 14l-2 7 M19 4v5h-5',
parcel:'M3 7l9-4 9 4v11l-9 4-9-4V7 M3 7l9 5 9-5 M12 12v10',
branch:'M4 20l8-8-7-7 M12 12l7-8 M12 12l8 7 M5 5h5 M19 4v5',
seed:'M6 18C0 11 6 3 12 3s12 8 6 15c-3 4-9 4-12 0 M8 13l8-5',
contact:'M3 5h18v14H3z M3 6l9 8 9-8',
external:'M13 3h8v8 M21 3 10 14 M10 4H4v16h16v-6',
theme:'M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2 M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10',
arrow:'M12 4v15 M6 13l6 6 6-6'
};
export const validIconPath=s=>typeof s==='string'&&s.length>0&&s.length<=700&&/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]+$/.test(s);
export const glyph=(name,custom='')=>validIconPath(custom)?custom:(icons[name]||icons.mark);
