// ===== PLACEHOLDER LEVELS for the Hub doors that had no level yet: 94, 7, 9, 188, 52 and 3999 (in that campaign order, after "Level !").
// Each is a small, harmless maze with the right number, a coloured mood, an exit and a blue Hub door, so every Hub door now leads somewhere.
// To build the real level later: replace its PH(...) entry below with the real level object (keep its hid number).
const PH=(id,name,o)=>Object.assign({t:'Level '+id+' — '+name+' (placeholder)',w:7,op:.15,k:'z',wl:'#7a7f8a',fl:'#2b2d33',fk:'n',cl:'#3a3d45',ck:'n',fg:'#0b0c10',fd:.05,li:'#cfd8ff',am:.5,ld:.8,lg:9,lk:[],dc:'',it:'x',nd:0,mo:[],hid:id,
 h:'<b>Level '+id+' — '+name+'</b><br>Placeholder: this level has not been built yet. Nothing hunts you here.<br>Find the exit. The blue door leads to the Hub.',
 h2:'Level '+id+' — '+name+' (placeholder). Follow the corridors to the exit; the blue door leads to the Hub.',n:[]},o||{});
const PHL=[
 PH(94,'The Hills',{wl:'#d9b640',fl:'#4c7d34',cl:'#9ccdf5',fg:'#8fc4ee',fd:.012,li:'#fff4c8',am:.9}),
 PH(7,'Thalassophobia',{wl:'#59676b',fl:'#0b2e40',cl:'#0a1820',fg:'#0d2230',fd:.03,am:.4}),
 PH(9,'The Darkened Suburbs',{wl:'#7b8070',fl:'#26302a',cl:'#04060c',fg:'#05080e',fd:.04,am:.3}),
 PH(188,'The Windows',{wl:'#3b5a66',fl:'#20282b',cl:'#6f8c96',fg:'#060d10',fd:.05,li:'#aee8ff',am:.42}),
 PH(52,'The Pooper’s Party',{wl:'#e0742a',fl:'#8a2a68',cl:'#ffe39a',fg:'#2a1408',fd:.04,li:'#fff6c8',am:.7}),
 PH(3999,'The Arcade',{wl:'#2a1c4a',fl:'#17102c',cl:'#120c24',fg:'#0a0616',fd:.03,li:'#ff7ad9',am:.6})
];
