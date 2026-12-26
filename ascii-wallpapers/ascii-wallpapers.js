/* Antigravity animated themes. All artwork and preferences stay on this device. */
(() => {
  'use strict';
  if (window.self !== window.top) return;
  if (window.__agyAsciiInstalled) return;
  window.__agyAsciiInstalled = true;
  const KEY='asciiWallpaperPreferences.v1';
  const themes=[
    {id:'clouds',name:'Cloud Drift',light:true,sky:'#b4d9ee',floor:'#cceaf8',beam:'#62b9f1',chrome:'#b7e1f3',panel:'#f1faff',card:'#f0faff',fg:'#203645',muted:'#476475',border:'#9bbdce',accent:'#367ca6',ink:'#fffef7',glyph:'#648798'},
    {id:'custom',name:'Your background',light:false,custom:true,sky:'#0b0f16',floor:'#05070b',beam:'#61708c',chrome:'#0d111a',panel:'#111622',card:'#1a2233',fg:'#eef2f9',muted:'#94a3b8',border:'#2d3952',accent:'#8d9cb8',ink:'#eef2f9',glyph:'#262b36'},
    {id:'aurora',name:'Aurora',light:false,sky:'#061220',floor:'#0d2233',beam:'#1f6b62',chrome:'#0a1724',panel:'#0b1826',card:'#16283a',fg:'#e9f4f2',muted:'#a9c4c4',border:'#35506a',accent:'#7cf2b4',ink:'#7cf2b4',glyph:'#10202e'},
    {id:'lagoon',name:'Honu Lagoon',light:false,sky:'#286f70',floor:'#084d63',beam:'#45e0d9',chrome:'#1d6666',panel:'#103c45',card:'#225560',fg:'#effaf6',muted:'#bfdfdb',border:'#49868a',accent:'#a2e2c2',ink:'#e3dcaa',glyph:'#375957'},
    {id:'koi',name:'Koi Pond',light:false,sky:'#315c4f',floor:'#1c493e',beam:'#8ce2bd',chrome:'#2d584b',panel:'#193d34',card:'#315b4e',fg:'#f0f7e9',muted:'#c2d8c3',border:'#638c71',accent:'#dfc890',ink:'#ead0a1',glyph:'#475e39'},
    {id:'jelly',name:'Jellyfish',light:false,sky:'#0c2e3e',floor:'#07111f',beam:'#286db0',chrome:'#0b2c3e',panel:'#0b1520',card:'#172b39',fg:'#edf1f7',muted:'#b6c6d6',border:'#42566e',accent:'#e8a7d0',ink:'#bca5d2',glyph:'#2d3148'},
    {id:'boats',name:'Paper Boats',light:true,sky:'#badbd5',floor:'#d4e8df',beam:'#7ebdc1',chrome:'#c4dfd8',panel:'#f2faf5',card:'#f0f8f3',fg:'#263f3b',muted:'#49665e',border:'#a0bdb2',accent:'#3e7a71',ink:'#fffef2',glyph:'#69887c'},
    {id:'sakura',name:'Sakura',light:true,sky:'#f6dfe7',floor:'#fbeef2',beam:'#f3b8cc',chrome:'#f4dbe4',panel:'#fff7fa',card:'#fff4f7',fg:'#4a2d38',muted:'#7a5866',border:'#e2b8c7',accent:'#c2557d',ink:'#ffffff',glyph:'#a1576f'},
    {id:'fireflies',name:'Fireflies',light:false,sky:'#071a17',floor:'#102b21',beam:'#1b493a',chrome:'#0a1c17',panel:'#0b1b15',card:'#172c22',fg:'#f0f2df',muted:'#b9c8ad',border:'#425e48',accent:'#d5e59d',ink:'#d6df9c',glyph:'#374c2c'},
    {id:'moon',name:'Moonlit',light:false,sky:'#090c1a',floor:'#1e2c60',beam:'#263f91',chrome:'#101528',panel:'#0d1224',card:'#1e263c',fg:'#edf0fa',muted:'#bdc6df',border:'#465375',accent:'#ddd8ad',ink:'#8b9bc8',glyph:'#212943'},
    {id:'dunes',name:'Ember Dunes',light:false,sky:'#2b1534',floor:'#8a4a32',beam:'#c86a3e',chrome:'#231228',panel:'#1f1024',card:'#352032',fg:'#fbeadb',muted:'#d8b8a4',border:'#6a4352',accent:'#ffb46b',ink:'#ffd9a8',glyph:'#3a1f22'},
    {id:'rain',name:'Night Rain',light:false,sky:'#0a1120',floor:'#141d31',beam:'#24365a',chrome:'#0c1322',panel:'#0d1424',card:'#1a2438',fg:'#e8eef8',muted:'#aebbd2',border:'#3a4a68',accent:'#ffd27a',ink:'#8fb4e6',glyph:'#0d1526'},
    {id:'snow',name:'Snowfall',light:true,sky:'#c7d9e8',floor:'#eef4f9',beam:'#ffffff',chrome:'#d6e4ef',panel:'#f6fafd',card:'#f3f8fc',fg:'#1f3242',muted:'#4b6275',border:'#a9bfd0',accent:'#3a6f96',ink:'#ffffff',glyph:'#5e7d94'},
    {id:'lanterns',name:'Sky Lanterns',light:false,sky:'#0b1030',floor:'#141a40',beam:'#3a3470',chrome:'#0c1028',panel:'#0d1230',card:'#1b2146',fg:'#f4eee4',muted:'#c2bccf',border:'#3d4170',accent:'#ffb35c',ink:'#ffcf8a',glyph:'#1c1a3a'},
    {id:'meadow',name:'Windy Meadow',light:true,sky:'#cfe9f3',floor:'#dcefd0',beam:'#9fd38a',chrome:'#d4ebde',panel:'#f6fbf2',card:'#f3f9ee',fg:'#213a24',muted:'#4b6a4c',border:'#a9c9a0',accent:'#3f7f3a',ink:'#ffffff',glyph:'#5e8a52'},
    {id:'galaxy',name:'Spiral Galaxy',light:false,sky:'#06051a',floor:'#0e0a26',beam:'#3a2a7a',chrome:'#09071c',panel:'#0a081e',card:'#181436',fg:'#eeeaff',muted:'#b8b0d8',border:'#3c3570',accent:'#b9a3ff',ink:'#cbbcff',glyph:'#141030'},
    {id:'bamboo',name:'Bamboo Grove',light:true,sky:'#dcebdc',floor:'#e8f1e0',beam:'#b5d6a5',chrome:'#dbe9d6',panel:'#f6faf2',card:'#f2f8ee',fg:'#1f3520',muted:'#4d6a4a',border:'#a7c4a0',accent:'#3e7a36',ink:'#f4fbef',glyph:'#5f8754'},
    {id:'code',name:'Digital Rain',light:false,sky:'#020b06',floor:'#04140b',beam:'#0f5a2a',chrome:'#030d07',panel:'#04110a',card:'#0c2214',fg:'#d9ffe4',muted:'#8fc9a2',border:'#1f5a34',accent:'#5dff8a',ink:'#5dff8a',glyph:'#062a12'},
    {id:'tide',name:'Morning Tide',light:true,sky:'#fbe2d0',floor:'#cfe6ea',beam:'#ffd2b0',chrome:'#f5e0d4',panel:'#fffaf6',card:'#fdf6f0',fg:'#2a3440',muted:'#5a6670',border:'#d9c3b5',accent:'#2f7f95',ink:'#ffffff',glyph:'#7a8f99'},
    {id:'autumn',name:'Autumn Leaves',light:true,sky:'#f6e3c8',floor:'#efd3b0',beam:'#f0b070',chrome:'#f2dcc0',panel:'#fff8ef',card:'#fdf3e6',fg:'#3a2416',muted:'#6e5040',border:'#ddb994',accent:'#c0502a',ink:'#fff6e8',glyph:'#9a6040'},
    {id:'alpine',name:'Alpine Dawn',light:true,sky:'#d6cfee',floor:'#f8e2d4',beam:'#f3c9c6',chrome:'#e2d9f0',panel:'#fbf8ff',card:'#f7f3fd',fg:'#2a2545',muted:'#5a5478',border:'#c4b9de',accent:'#6a5aa8',ink:'#ffffff',glyph:'#8a80b4'},
    {id:'retro',name:'Retro Sunset',light:false,sky:'#0d0221',floor:'#1a0630',beam:'#7a1f8a',chrome:'#10032a',panel:'#10042a',card:'#22104a',fg:'#fbeaff',muted:'#d0b4e0',border:'#5a2a7a',accent:'#ff5ad8',ink:'#ff7ad8',glyph:'#2a0a3a'},
    {id:'lava',name:'Lava Lamp',light:false,sky:'#1a0726',floor:'#3a0d22',beam:'#8a2a3a',chrome:'#16061e',panel:'#170620',card:'#2c1230',fg:'#ffeede',muted:'#d8b4b4',border:'#5e2a44',accent:'#ff9a3c',ink:'#ffb070',glyph:'#2a0a18'},
    {id:'catnap',name:'Starry Catnap',light:false,sky:'#070a24',floor:'#1a1a50',beam:'#4b3fb0',chrome:'#0a0c28',panel:'#0b0e2a',card:'#1b1e44',fg:'#f1eeff',muted:'#bfbcdc',border:'#3f4078',accent:'#f0a95e',ink:'#ffc88a',glyph:'#1b1f4a'},
{id:'supercell',name:'Supercell',light:false,sky:'#262a18',floor:'#3a3820',beam:'#8a8a4a',chrome:'#22261a',panel:'#262a1c',card:'#363a26',fg:'#f6f4dc',muted:'#c8c6a0',border:'#5a5e3a',accent:'#ecd070',ink:'#f4f0b0',glyph:'#383c22'},
    {id:'vents',name:'Black Smokers',light:false,sky:'#040303',floor:'#140a08',beam:'#6a2a14',chrome:'#080505',panel:'#0a0706',card:'#1a1412',fg:'#fff2e6',muted:'#c8b4a8',border:'#3a2a24',accent:'#ff8a3a',ink:'#ffb040',glyph:'#1e1614'},
    {id:'candles',name:'Candlelight',light:false,sky:'#120804',floor:'#2e1a0c',beam:'#6a4018',chrome:'#140a05',panel:'#170c06',card:'#2a1a0e',fg:'#fff4e0',muted:'#d4bc98',border:'#4e3418',accent:'#ffc878',ink:'#ffd474',glyph:'#2a1a0e'},
    {id:'neon',name:'Neon Alley',light:false,sky:'#05030c',floor:'#120a20',beam:'#6a2aa0',chrome:'#08050f',panel:'#0a0614',card:'#1a1230',fg:'#f6eeff',muted:'#c4b4e0',border:'#44306e',accent:'#ff3fbf',ink:'#3ff0ff',glyph:'#150d24'},
    {id:'blackhole',name:'Black Hole',light:false,sky:'#04020a',floor:'#0a0614',beam:'#5a2a4a',chrome:'#06040c',panel:'#080610',card:'#18121e',fg:'#fff4e8',muted:'#cdb8b0',border:'#3e2a3a',accent:'#ffc46a',ink:'#ffc46a',glyph:'#120a12'},
    {id:'volcano',name:'Volcano',light:false,sky:'#0c0610',floor:'#2a0e10',beam:'#8a2a1a',chrome:'#100810',panel:'#120a12',card:'#261418',fg:'#ffeee2',muted:'#d4b4a8',border:'#5a2e2a',accent:'#ffa040',ink:'#ffa040',glyph:'#1e0e10'},
    {id:'starry',name:'Swirling Night',light:false,sky:'#10245e',floor:'#0c1838',beam:'#24458e',chrome:'#0e1e4a',panel:'#10204e',card:'#1c3266',fg:'#f6f4e0',muted:'#bccae8',border:'#3a5aa0',accent:'#ffd84a',ink:'#ffd84a',glyph:'#24458e'},
    {id:'radar',name:'Radar Scope',light:false,sky:'#0c0702',floor:'#160c03',beam:'#6a4612',chrome:'#0e0803',panel:'#110a04',card:'#22160a',fg:'#fff2c4',muted:'#d4b880',border:'#4a3210',accent:'#ffc24a',ink:'#ffc24a',glyph:'#2e1e08'},
    {id:'saturn',name:'Ice Giant',light:false,sky:'#020a12',floor:'#05182a',beam:'#145a7a',chrome:'#030c16',panel:'#04101c',card:'#0e2030',fg:'#effdff',muted:'#a8d4e2',border:'#1e4a62',accent:'#6cd0e6',ink:'#b4f0fa',glyph:'#0e2a3e'},
    {id:'kelp',name:'Kelp Forest',light:false,sky:'#2a6e9e',floor:'#061c3a',beam:'#14385a',chrome:'#0a2440',panel:'#0c2846',card:'#163a5c',fg:'#eef6ff',muted:'#a8c4dc',border:'#2e5478',accent:'#f0cc64',ink:'#d4a83c',glyph:'#14385a'},
    {id:'glitch',name:'Signal Glitch',light:false,sky:'#050508',floor:'#0a0a12',beam:'#34344a',chrome:'#07070c',panel:'#09090e',card:'#18181f',fg:'#ffffff',muted:'#b4b4c8',border:'#34344a',accent:'#ff2a6a',ink:'#2af0ff',glyph:'#20202e'},
    {id:'peacock',name:'Peacock Feathers',light:false,sky:'#04100e',floor:'#081e1c',beam:'#14806e',chrome:'#06120f',panel:'#071613',card:'#102a26',fg:'#eefff6',muted:'#a4d4c4',border:'#1e5048',accent:'#f4d860',ink:'#38d0bc',glyph:'#0e3430'},
    {id:'blueprint',name:'Blueprint',light:false,sky:'#0f3c8c',floor:'#0a2c6c',beam:'#5a86d0',chrome:'#0d3478',panel:'#0e387e',card:'#1a4892',fg:'#ffffff',muted:'#cfe2ff',border:'#5a86d0',accent:'#ffd84a',ink:'#cfe2ff',glyph:'#2a5aa8'},
    {id:'stainedglass',name:'Stained Glass',light:false,sky:'#1e1814',floor:'#2a221c',beam:'#5a4c44',chrome:'#1a1511',panel:'#1e1814',card:'#2e2620',fg:'#fff4d0',muted:'#d4c4a8',border:'#4a3e34',accent:'#f0b02a',ink:'#f0b02a',glyph:'#3a302c'},
    {id:'inkwash',name:'Ink Wash',light:true,sky:'#f3eee2',floor:'#e9e2d2',beam:'#d8d2c4',chrome:'#ece6d8',panel:'#faf8f2',card:'#f3efe4',fg:'#1e1e1e',muted:'#5a5a58',border:'#cfc8b8',accent:'#c4302a',ink:'#ffffff',glyph:'#8e8e8e'},
    {id:'glacier',name:'Ice Cave',light:true,sky:'#d8ecf8',floor:'#cfe6f0',beam:'#aee0f6',chrome:'#d4eaf4',panel:'#f4fbff',card:'#eaf6fc',fg:'#123a54',muted:'#3e6680',border:'#9ccbe2',accent:'#1e88c8',ink:'#ffffff',glyph:'#5a8aa8'},
    {id:'balloons',name:'Hot Air Balloons',light:true,sky:'#f2c4dc',floor:'#eef4dc',beam:'#ffe2ee',chrome:'#f2dce6',panel:'#fffaf8',card:'#fdf2f4',fg:'#3a2a32',muted:'#6e5a64',border:'#e0c4d0',accent:'#e0508a',ink:'#ffffff',glyph:'#a07888'},
    {id:'reef',name:'Coral Reef',light:true,sky:'#6ad4e6',floor:'#c4eeee',beam:'#a8f0f4',chrome:'#bfe8ee',panel:'#f2fcfc',card:'#eaf8f8',fg:'#1e3a44',muted:'#486a74',border:'#9ccad2',accent:'#e0506a',ink:'#ffffff',glyph:'#5a8a94'},
    {id:'popart',name:'Pop Art',light:true,sky:'#fff4d4',floor:'#ffeec4',beam:'#ffe02a',chrome:'#fff0c8',panel:'#fffbec',card:'#fff6dc',fg:'#111111',muted:'#4a4a4a',border:'#111111',accent:'#ff2a2a',ink:'#ffffff',glyph:'#2a64ff'},
    {id:'cranes',name:'Paper Cranes',light:true,sky:'#e6ddf0',floor:'#fbf3e6',beam:'#f4c8d4',chrome:'#ece4ee',panel:'#fdfaff',card:'#f8f2f8',fg:'#3a2e3e',muted:'#6a5a6e',border:'#d4c4d8',accent:'#c8506e',ink:'#ffffff',glyph:'#8a7a8e'},
    {id:'tea',name:'Matcha',light:true,sky:'#f4f0e2',floor:'#e6dcc4',beam:'#c4dc84',chrome:'#ece6d4',panel:'#fbf9f0',card:'#f4efe0',fg:'#24201c',muted:'#5e5446',border:'#d4c8a8',accent:'#6e9a2e',ink:'#ffffff',glyph:'#8a7a5a'},
    {id:'oasis',name:'Desert Oasis',light:true,sky:'#f6d8a0',floor:'#f0d8a0',beam:'#ffe6b0',chrome:'#f2e0bc',panel:'#fffaee',card:'#fcf2de',fg:'#3a2c1a',muted:'#6e5a3e',border:'#dcc49a',accent:'#2e8a6a',ink:'#ffffff',glyph:'#9a8058'},
    {id:'lavender',name:'Lavender Fields',light:true,sky:'#ffd8c4',floor:'#e8cce8',beam:'#e4c4f0',chrome:'#f0dce6',panel:'#fdf8fc',card:'#f8eef6',fg:'#36283e',muted:'#685874',border:'#d6bed8',accent:'#8a5ac8',ink:'#ffffff',glyph:'#8a7a96'},
    {id:'windmills',name:'Windmills',light:true,sky:'#aeb4bf',floor:'#eeede6',beam:'#d9dce2',chrome:'#dcdee2',panel:'#f8f8f6',card:'#f0f0ec',fg:'#22262c',muted:'#50565e',border:'#b8bcc4',accent:'#e04a5a',ink:'#ffffff',glyph:'#6a707a'},
    {id:'island',name:'Island Palms',light:true,sky:'#7ccaf0',floor:'#2aa0c0',beam:'#a8e8f0',chrome:'#c4e6f2',panel:'#f2fbfe',card:'#eaf6fa',fg:'#16323e',muted:'#40606c',border:'#94c4d4',accent:'#1a8ab0',ink:'#ffffff',glyph:'#4e7a88'},
    {id:'opart',name:'Moire',light:true,sky:'#f7f7f3',floor:'#efefea',beam:'#dcdcd6',chrome:'#efefea',panel:'#fbfbf8',card:'#f2f2ee',fg:'#121212',muted:'#555555',border:'#cfcfc8',accent:'#e23a3a',ink:'#ffffff',glyph:'#444444'},
    {id:'zen',name:'Zen Garden',light:true,sky:'#f4ece0',floor:'#ece2d2',beam:'#e8dcc8',chrome:'#ece4d8',panel:'#fbf8f2',card:'#f6f0e6',fg:'#2e2a22',muted:'#625a4c',border:'#d4c8b4',accent:'#5a8a4a',ink:'#ffffff',glyph:'#8a8270'},
    {id:'winter',name:'Winter Cabin',light:true,sky:'#b8d4ec',floor:'#e6f1fa',beam:'#ffffff',chrome:'#cce0f2',panel:'#f4f9fd',card:'#eef6fc',fg:'#1a2d40',muted:'#4a647a',border:'#9db9d2',accent:'#2b6fa8',ink:'#ffffff',glyph:'#5c7d99'},
    {id:'christmas',name:'Christmas Eve',light:false,sky:'#07131a',floor:'#0d2224',beam:'#1e4d3a',chrome:'#09181e',panel:'#0a1a20',card:'#12282d',fg:'#f8f4ea',muted:'#b4c9be',border:'#2d5848',accent:'#e84a5f',ink:'#ffd97d',glyph:'#1a3832'},
    {id:'santa',name:'Santa\'s Sleigh',light:false,sky:'#060c24',floor:'#121b42',beam:'#384890',chrome:'#09102c',panel:'#0a1230',card:'#15204a',fg:'#f6f5ff',muted:'#b8c2e4',border:'#3a4880',accent:'#ff4d5a',ink:'#ffe699',glyph:'#1a2554'},
    // ---- Extras themes ----
    {"id":"cybergrid","name":"Cyber Synthwave","light":false,"custom":true,"sky":"#0a0618","floor":"#1f0b3a","beam":"#ff2e97","chrome":"#100822","panel":"#120a26","card":"#1b1038","fg":"#f5ecff","muted":"#b59ad6","border":"#4d2b78","accent":"#ff3ca6","ink":"#00f0ff","glyph":"#2a164a"},
    {"id":"matrixrain","name":"Emerald Matrix","light":false,"custom":true,"sky":"#030a06","floor":"#06190e","beam":"#00e676","chrome":"#06110a","panel":"#07140c","card":"#0d2215","fg":"#dcffe9","muted":"#7ec49b","border":"#1b4f30","accent":"#00e676","ink":"#c8ffe0","glyph":"#0d2918"},
    {"id":"biolum","name":"Biolum Waves","light":false,"custom":true,"sky":"#040c18","floor":"#082438","beam":"#1cc8e8","chrome":"#071424","panel":"#08182a","card":"#0e2840","fg":"#e4f8ff","muted":"#8ec0d6","border":"#1d4d6b","accent":"#38f6ff","ink":"#38f6ff","glyph":"#0d2236"},
    {"id":"sakuranight","name":"Midnight Torii","light":false,"custom":true,"sky":"#0d0a1a","floor":"#1f102b","beam":"#e05c8a","chrome":"#120c20","panel":"#150e24","card":"#221536","fg":"#fdf0f5","muted":"#c49cb0","border":"#522c4a","accent":"#ff8fb8","ink":"#fff0e6","glyph":"#261433"},
    {"id":"plasma","name":"Hyper Plasma","light":false,"custom":true,"sky":"#0c0818","floor":"#1a0f33","beam":"#9b5cff","chrome":"#110b22","panel":"#140d28","card":"#20153d","fg":"#f2eeff","muted":"#b3a3d9","border":"#443073","accent":"#3ee8ff","ink":"#ffd166","glyph":"#241744"},
    {"id":"northernice","name":"Frozen Crystal","light":true,"custom":true,"sky":"#eef6fc","floor":"#d6e9f7","beam":"#7bc0eb","chrome":"#e3f0fa","panel":"#f6fbff","card":"#edf6fd","fg":"#1b354a","muted":"#4e6f87","border":"#a9cce3","accent":"#2c82b8","ink":"#ffffff","glyph":"#6e97b5"},
    {"id":"campfire","name":"Ember Hearth","light":false,"custom":true,"sky":"#120b08","floor":"#24130b","beam":"#ff7b29","chrome":"#170e0a","panel":"#1b100b","card":"#291810","fg":"#fff2e6","muted":"#c7a48e","border":"#5c3422","accent":"#ff8c38","ink":"#ffe680","glyph":"#301a10"},
    {"id":"nebula","name":"Deep Nebula","light":false,"custom":true,"sky":"#060714","floor":"#140b29","beam":"#7b4dff","chrome":"#090a1c","panel":"#0c0d24","card":"#161638","fg":"#eef1ff","muted":"#9ea5d1","border":"#34366e","accent":"#e848a8","ink":"#64e8ff","glyph":"#17193a"},
    {"id":"matcha","name":"Matcha Steam","light":true,"custom":true,"sky":"#f4f1e6","floor":"#e7e2d0","beam":"#9ec288","chrome":"#ece8da","panel":"#faf8f0","card":"#f2eee2","fg":"#293323","muted":"#5d6b53","border":"#c8c4b0","accent":"#5a8a47","ink":"#ffffff","glyph":"#87967a"},
    {"id":"vortex","name":"Tunnel Warp","light":false,"custom":true,"sky":"#050812","floor":"#0b1530","beam":"#38bdf8","chrome":"#080e1f","panel":"#0a1126","card":"#121d3b","fg":"#e8f3ff","muted":"#8ea8cc","border":"#243b6b","accent":"#38bdf8","ink":"#e0f2fe","glyph":"#142244"},
    {"id":"obsidianpeaks","name":"Obsidian Peaks","light":false,"custom":true,"sky":"#040406","floor":"#0a0b10","beam":"#9ca8c4","chrome":"#07070a","panel":"#09090d","card":"#111218","fg":"#f0f2f7","muted":"#8c92a4","border":"#242733","accent":"#cfd8eb","ink":"#ffffff","glyph":"#171922"},
    {"id":"tokyonight","name":"Tokyo Rain","light":false,"custom":true,"sky":"#070812","floor":"#120a1f","beam":"#ff2a7a","chrome":"#0b0b16","panel":"#0d0d1a","card":"#161429","fg":"#f4f0ff","muted":"#9e97bd","border":"#352a54","accent":"#ff3b88","ink":"#3df2ff","glyph":"#1c1833"},
    {"id":"darkcherry","name":"Dark Cherry","light":false,"custom":true,"sky":"#0c0306","floor":"#1f0710","beam":"#c41e4a","chrome":"#12050a","panel":"#16060c","card":"#240a14","fg":"#fceef2","muted":"#c28c9c","border":"#541a2e","accent":"#e63965","ink":"#ff9eb5","glyph":"#290c17"},
    {"id":"velvetblack","name":"Velvet Black","light":false,"custom":true,"sky":"#040405","floor":"#0a0a0d","beam":"#78788a","chrome":"#060608","panel":"#08080b","card":"#101014","fg":"#ededf2","muted":"#82828f","border":"#222229","accent":"#c8c4d4","ink":"#d8d8e4","glyph":"#14141a"},
    {"id":"equalizer","name":"Neon Equalizer","light":false,"custom":true,"sky":"#06070d","floor":"#0e1120","beam":"#00f5d4","chrome":"#090b14","panel":"#0b0e1a","card":"#13182b","fg":"#eef7ff","muted":"#8ea3c2","border":"#24304d","accent":"#00f5d4","ink":"#070912","glyph":"#182038"},
    {"id":"leafpulse","name":"Forest Pulse EQ","light":false,"custom":true,"sky":"#071208","floor":"#0f2410","beam":"#76c92c","chrome":"#09170a","panel":"#0c1c0d","card":"#132915","fg":"#f4faf4","muted":"#a3c4a3","border":"#2c542b","accent":"#82d936","ink":"#071208","glyph":"#1a361a"},
    {"id":"acrylic","name":"Acrylic Glass","light":false,"custom":true,"sky":"#0c1210","floor":"#121c18","beam":"#9fd68a","chrome":"#101614","panel":"#111815","card":"#18221e","fg":"#f5faf7","muted":"#b4c9be","border":"#42594e","accent":"#8cd96c","ink":"#ffffff","glyph":"#2c3d35"},
    {"id":"velvetnavy","name":"Velvet Midnight","light":false,"custom":true,"sky":"#040712","floor":"#0b142c","beam":"#6e8fe8","chrome":"#060a18","panel":"#080d1f","card":"#101936","fg":"#edf2ff","muted":"#8c9cc4","border":"#25345e","accent":"#7aa2ff","ink":"#d6e4ff","glyph":"#152042"},
    {"id":"smokedgold","name":"Smoked Gold","light":false,"custom":true,"sky":"#090807","floor":"#17130e","beam":"#d9ae62","chrome":"#0d0b09","panel":"#110e0b","card":"#1c1712","fg":"#f7f1e6","muted":"#b0a189","border":"#423626","accent":"#e0b86c","ink":"#fff2d6","glyph":"#241d15"},
    {"id":"midnightsage","name":"Midnight Sage","light":false,"custom":true,"sky":"#070d0a","floor":"#101f17","beam":"#76b88e","chrome":"#0a120e","panel":"#0d1712","card":"#15241c","fg":"#eef7f1","muted":"#94b3a0","border":"#284535","accent":"#84c49a","ink":"#dff5e6","glyph":"#182b21"},
    {"id":"rosemauve","name":"Velvet Rose","light":false,"custom":true,"sky":"#11090e","floor":"#22121b","beam":"#d98ca8","chrome":"#150c12","panel":"#1a0f16","card":"#291722","fg":"#faf0f4","muted":"#bd96a8","border":"#522e42","accent":"#e8a3b8","ink":"#ffe8f0","glyph":"#301a28"},
    {"id":"warmespresso","name":"Espresso Cream","light":false,"custom":true,"sky":"#0e0907","floor":"#1f140f","beam":"#cfa074","chrome":"#130c09","panel":"#170f0b","card":"#261913","fg":"#f8efe8","muted":"#b89f8e","border":"#4d3528","accent":"#d9a477","ink":"#fff0e3","glyph":"#2e1e17"},
    {"id":"nordfrost","name":"Nord Frost","light":false,"custom":true,"sky":"#0d1117","floor":"#161f2b","beam":"#88c0d0","chrome":"#10151d","panel":"#141a24","card":"#1d2633","fg":"#eceff4","muted":"#9aa7b8","border":"#324154","accent":"#88c0d0","ink":"#e5f4f8","glyph":"#222d3d"},
    {"id":"copperdusk","name":"Copper Dusk","light":false,"custom":true,"sky":"#110a07","floor":"#24140d","beam":"#e07f53","chrome":"#160d09","panel":"#1b100b","card":"#2b1912","fg":"#fcf0e8","muted":"#c49b87","border":"#593424","accent":"#e8875a","ink":"#ffe7d9","glyph":"#331d14"},
    {"id":"kyotopaper","name":"Kyoto Washi","light":true,"custom":true,"sky":"#f5f2eb","floor":"#e9e4d8","beam":"#9db09f","chrome":"#eeeae0","panel":"#faf8f2","card":"#f2eee4","fg":"#262924","muted":"#61665d","border":"#cfc9bc","accent":"#4a6b52","ink":"#ffffff","glyph":"#8b8a7e"},
    {"id":"lilacmist","name":"Lilac Haze","light":true,"custom":true,"sky":"#f3f0fa","floor":"#e5dff5","beam":"#a991e0","chrome":"#ece7f7","panel":"#f9f7fd","card":"#f0ebf9","fg":"#261e38","muted":"#635680","border":"#cdc2e6","accent":"#7c5cc4","ink":"#ffffff","glyph":"#8b7dad"},
    {"id":"cobaltpulse","name":"Electric Cobalt","light":false,"custom":true,"sky":"#04081a","floor":"#0b1742","beam":"#4dc4ff","chrome":"#060c24","panel":"#08102e","card":"#101c4a","fg":"#ebf4ff","muted":"#8da8d9","border":"#253d82","accent":"#4dc4ff","ink":"#dff4ff","glyph":"#15255c"},
    {"id":"lighthouse","name":"Stormy Lighthouse","light":false,"custom":true,"sky":"#070c18","floor":"#0d1d33","beam":"#ffd86b","chrome":"#0a1120","panel":"#0d1629","card":"#15233d","fg":"#f2f6ff","muted":"#94a8c7","border":"#2c4166","accent":"#ffd86b","ink":"#070c18","glyph":"#1c2d4a"},
    {"id":"orbitstation","name":"Orbital Horizon","light":false,"custom":true,"sky":"#03050c","floor":"#091b38","beam":"#4db8ff","chrome":"#060914","panel":"#080e1c","card":"#101a30","fg":"#eef6ff","muted":"#8ea6c9","border":"#243a63","accent":"#5cd1ff","ink":"#03050c","glyph":"#162542"},
    {"id":"forestcamp","name":"Pine Campfire","light":false,"custom":true,"sky":"#070d12","floor":"#101f18","beam":"#ff9640","chrome":"#0a1216","panel":"#0e181c","card":"#172629","fg":"#f7f4ec","muted":"#9eb3ad","border":"#2c4742","accent":"#ffa24d","ink":"#070d12","glyph":"#1a2e28"},
    {"id":"deepwhale","name":"Abyssal Whale","light":false,"custom":true,"sky":"#040e1c","floor":"#072238","beam":"#48e0ff","chrome":"#061426","panel":"#081a30","card":"#0f2b4a","fg":"#e8f8ff","muted":"#88b6d1","border":"#1f4e73","accent":"#5ce6ff","ink":"#040e1c","glyph":"#102e4a"},
    {"id":"nighttrain","name":"Midnight Express","light":false,"custom":true,"sky":"#090b1a","floor":"#16132b","beam":"#ffc857","chrome":"#0d0f21","panel":"#111329","card":"#1c1e3d","fg":"#f7f3eb","muted":"#a4a3c7","border":"#363766","accent":"#ffd066","ink":"#090b1a","glyph":"#23244a"},
    {"id":"skyislands","name":"Floating Islands","light":true,"custom":true,"sky":"#cfeaff","floor":"#e8f5ff","beam":"#ffffff","chrome":"#d9efff","panel":"#f5fbff","card":"#ebf6ff","fg":"#1b3447","muted":"#4d6f87","border":"#a6cce6","accent":"#4e9c5a","ink":"#ffffff","glyph":"#6e98b5"},
    {"id":"moonpagoda","name":"Moonlit Pagoda","light":false,"custom":true,"sky":"#0e0814","floor":"#1f1021","beam":"#ffbe55","chrome":"#130b1a","panel":"#180e20","card":"#261730","fg":"#fcf2e8","muted":"#bfa1b5","border":"#4f2f4d","accent":"#ffc466","ink":"#0e0814","glyph":"#2e1b38"},
    {"id":"mantareef","name":"Manta Reef","light":false,"custom":true,"sky":"#041c24","floor":"#06333d","beam":"#45f0df","chrome":"#06232c","panel":"#082b36","card":"#0f3f4d","fg":"#e8fffc","muted":"#8cc7c4","border":"#1f5e69","accent":"#4df5e4","ink":"#041c24","glyph":"#104452"},
    {"id":"cherrybridge","name":"Red Arch Bridge","light":false,"custom":true,"sky":"#0c0916","floor":"#171126","beam":"#e85a6b","chrome":"#100c1c","panel":"#140f24","card":"#1f1836","fg":"#fcf2f4","muted":"#b89fb0","border":"#473152","accent":"#ff6b7d","ink":"#0c0916","glyph":"#281d42"},
    {"id":"cybercity","name":"Blade Runner 2049","light":false,"custom":true,"sky":"#1c0d06","floor":"#331508","beam":"#ff8c38","chrome":"#211008","panel":"#261209","card":"#381b0d","fg":"#fff3e6","muted":"#d1a282","border":"#66341c","accent":"#ff9642","ink":"#1a0b05","glyph":"#452212"},
    {"id":"windmillvalley","name":"Sunset Windmills","light":false,"custom":true,"sky":"#1c0f1d","floor":"#381b22","beam":"#ff9e66","chrome":"#211222","panel":"#261426","card":"#381e30","fg":"#fff2ea","muted":"#cca2ad","border":"#633548","accent":"#ffad70","ink":"#1a0d1b","glyph":"#422338"},
    {"id":"snowcabin","name":"Winter Cabin","light":false,"custom":true,"sky":"#09111f","floor":"#14233b","beam":"#ffd27a","chrome":"#0d1626","panel":"#101b2e","card":"#192a45","fg":"#f2f7ff","muted":"#9ab0cf","border":"#31496e","accent":"#ffd27a","ink":"#09111f","glyph":"#203557"},
    {"id":"submarine","name":"Deep Submarine","light":false,"custom":true,"sky":"#041217","floor":"#06242b","beam":"#ffdd66","chrome":"#06181e","panel":"#081f26","card":"#0e3038","fg":"#e8fbff","muted":"#89b8c2","border":"#1f4f59","accent":"#ffe070","ink":"#041217","glyph":"#113842"},
    {"id":"velvetemerald","name":"Velvet Emerald","light":false,"custom":true,"sky":"#030805","floor":"#07140c","beam":"#47c978","chrome":"#050c08","panel":"#07110b","card":"#0d1f14","fg":"#ebf7ef","muted":"#82ad91","border":"#1d402a","accent":"#52d984","ink":"#d9fae5","glyph":"#11291a"},
    {"id":"crimsonmatrix","name":"Red Code","light":false,"custom":true,"sky":"#0a0305","floor":"#1a060b","beam":"#ff2e55","chrome":"#0f0508","panel":"#14060a","card":"#240b12","fg":"#ffe8ee","muted":"#c78394","border":"#541929","accent":"#ff3b62","ink":"#ffd1dc","glyph":"#2b0d15"},
    {"id":"solarflare","name":"Solar Corona","light":false,"custom":true,"sky":"#0a0503","floor":"#1c0c06","beam":"#ffaa33","chrome":"#100805","panel":"#140a06","card":"#24120a","fg":"#fff5e6","muted":"#c7a082","border":"#59301a","accent":"#ffb84d","ink":"#0a0503","glyph":"#30170c"},
    {"id":"hexpulse","name":"Cyber Hex Grid","light":false,"custom":true,"sky":"#07090f","floor":"#0e1324","beam":"#38e8ff","chrome":"#0a0d17","panel":"#0d111f","card":"#151c33","fg":"#edf6ff","muted":"#8fa3c7","border":"#273559","accent":"#38e8ff","ink":"#07090f","glyph":"#1b2440"},
    {"id":"ivorysilk","name":"Ivory Minimal","light":true,"custom":true,"sky":"#f8f7f4","floor":"#efede8","beam":"#c8c4ba","chrome":"#f2f0eb","panel":"#fcfbf9","card":"#f4f2ed","fg":"#21201d","muted":"#69665e","border":"#d6d2c9","accent":"#4a4842","ink":"#ffffff","glyph":"#99958b"},
    {"id":"willowsunset","name":"Weeping Sunset","light":false,"custom":true,"sky":"#1a0e29","floor":"#381a24","beam":"#ff964f","chrome":"#21112e","panel":"#261430","card":"#381d38","fg":"#fff3e8","muted":"#cfa3b0","border":"#66364c","accent":"#ff9f54","ink":"#170c21","glyph":"#45223d"},
    {"id":"solarsystem","name":"Full Solar System","light":false,"custom":true,"sky":"#03050d","floor":"#080e1f","beam":"#ffbe4d","chrome":"#060914","panel":"#080c1a","card":"#10172e","fg":"#f2f5ff","muted":"#94a2c4","border":"#273459","accent":"#ffc45c","ink":"#03050d","glyph":"#162040"},
    {"id":"mercury","name":"Mercury","light":false,"custom":true,"sky":"#060609","floor":"#121114","beam":"#c8bfb4","chrome":"#0a0a0d","panel":"#0e0e12","card":"#19181f","fg":"#f2f0ed","muted":"#9e9994","border":"#36333a","accent":"#d9cfc3","ink":"#060609","glyph":"#242229"},
    {"id":"venus","name":"Venus","light":false,"custom":true,"sky":"#120b05","floor":"#261709","beam":"#f2b866","chrome":"#170e07","panel":"#1c1209","card":"#2e1d0e","fg":"#fff6e6","muted":"#cfa97e","border":"#5c3c1d","accent":"#ffca7a","ink":"#120b05","glyph":"#3b2511"},
    {"id":"earth","name":"Earth","light":false,"custom":true,"sky":"#030814","floor":"#081a36","beam":"#4dc4ff","chrome":"#060e1f","panel":"#081329","card":"#102245","fg":"#edf7ff","muted":"#8fb4d9","border":"#234578","accent":"#5cd1ff","ink":"#030814","glyph":"#152d57"},
    {"id":"mars","name":"Mars","light":false,"custom":true,"sky":"#120604","floor":"#290f09","beam":"#e86842","chrome":"#170806","panel":"#1c0b08","card":"#2e130d","fg":"#fff0eb","muted":"#cc9182","border":"#5e291e","accent":"#f27852","ink":"#120604","glyph":"#3d1911"},
    {"id":"jupiter","name":"Jupiter","light":false,"custom":true,"sky":"#110a06","floor":"#24160e","beam":"#e09e67","chrome":"#160d09","panel":"#1b110b","card":"#2b1c12","fg":"#fcf3eb","muted":"#c4a289","border":"#573926","accent":"#eba871","ink":"#110a06","glyph":"#382316"},
    {"id":"saturnplanet","name":"Saturn","light":false,"custom":true,"sky":"#0c0a06","floor":"#1c170d","beam":"#e8cc84","chrome":"#110e09","panel":"#15120b","card":"#241e13","fg":"#faf5e8","muted":"#bfb293","border":"#4d4129","accent":"#f0d590","ink":"#0c0a06","glyph":"#302819"},
    {"id":"uranus","name":"Uranus","light":false,"custom":true,"sky":"#040e12","floor":"#0a2129","beam":"#7ce8f2","chrome":"#06141a","panel":"#081921","card":"#0f2b36","fg":"#ebfdff","muted":"#8ec4cc","border":"#215461","accent":"#8cf0fa","ink":"#040e12","glyph":"#133745"},
    {"id":"neptune","name":"Neptune","light":false,"custom":true,"sky":"#030617","floor":"#08133d","beam":"#4d7cff","chrome":"#050a21","panel":"#070e2b","card":"#0e1b4a","fg":"#ebf1ff","muted":"#8ca2d9","border":"#223880","accent":"#5e8eff","ink":"#030617","glyph":"#142561"},
    {"id":"antigravitylogo","name":"Antigravity Core","light":false,"custom":true,"sky":"#05080f","floor":"#0b1424","beam":"#52e8c8","chrome":"#080c17","panel":"#0a101f","card":"#121c33","fg":"#eef8ff","muted":"#90adc9","border":"#243c5e","accent":"#5cebd0","ink":"#05080f","glyph":"#172642"}
  ];
  const native=typeof electron_1!=='undefined'?{
    get:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:get'),
    save:value=>electron_1.ipcRenderer.invoke('ascii-wallpapers:save',{[KEY]:value}),
    updateStatus:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:update-status'),
    checkUpdate:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:check-update'),
    applyUpdate:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:apply-update'),
    mediaGet:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:media-get'),
    mediaSave:payload=>electron_1.ipcRenderer.invoke('ascii-wallpapers:media-save',payload),
    mediaUpdate:changes=>electron_1.ipcRenderer.invoke('ascii-wallpapers:media-update',changes),
    mediaClear:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:media-clear'),
    watcherStatus:()=>electron_1.ipcRenderer.invoke('ascii-wallpapers:watcher-status'),
    watcherSet:enable=>electron_1.ipcRenderer.invoke('ascii-wallpapers:watcher-set',!!enable)
  }:null;
  const windowAPI=typeof electronNativeAPI!=='undefined'?electronNativeAPI:window.electronNative;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const GLYPHS=['ascii','braille','blocks','katakana'],SCALES=['fine','normal','chunky'];
  let prefs={theme:'clouds',intensity:100,paused:reduced.matches,reactive:true,recolor:true,glyphs:'ascii',scale:'normal',quota:true,modelSlider:true,autoUpdate:true,favorites:[]};
  let alive=true,suspended=false,open=false,shell,sheet,canvas,ctx,host,shadow,style,observer,resizeObserver;
  let sceneWidth=0,sceneHeight=0,calmBox=null;
  let raf=0,last=0,time=0,layoutTimer=0,resizeRaf=0,previewRaf=0,saveQueue=Promise.resolve(),lastPreview=-1,triggerAnchor=null,outerTopBar=null,newChatBtn=null,rightToggleBtn=null,rightToggleWrap=null,newChatScanAt=-1e9,rightToggleScanAt=-1e9,lastTopBarVw=0,lastTopBarTop=-1e9,canvasFull=false,needsModeSync=false,autoReinstall=false,autoReinstallSupported=typeof navigator!=='undefined'&&!/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgent||'');
  let holeObserver=null,holeAttrObserver=null,watchedHole=null,holePanel=null,lastHoleClip='',holeRaf=0;
  let updateInfo={state:'idle',version:'',notes:'',currentVersion:''},updateToastTimer=0,updateManualNotice=false;
  const updateListeners=new Set();
  const cleanups=[],modeNodes=new Map(),taggedTopBars=new Set(),taggedTopInners=new Set(),taggedWraps=new Set();
  let originalChrome,originalChromeCaptured=false;
  // Agent activity: energy eases toward 1 while agents run; pulse is a one-shot ripple when one finishes.
  let agents=0,energy=0,pulse=0,sliderSurge=0,unhookAgents=null;
  const current=()=>themes.find(t=>t.id===prefs.theme)||themes[0];
  function validate(p){const favs=Array.isArray(p?.favorites)?[...new Set(p.favorites.filter(id=>typeof id==='string'&&themes.some(t=>t.id===id)))]:[];return {theme:p?.theme==='off'||themes.some(t=>t.id===p?.theme)?p.theme:'clouds',intensity:Number.isFinite(p?.intensity)?Math.min(100,Math.max(15,p.intensity)):100,paused:typeof p?.paused==='boolean'?p.paused:reduced.matches,reactive:p?.reactive!==false,recolor:p?.recolor!==false,glyphs:GLYPHS.includes(p?.glyphs)?p.glyphs:'ascii',scale:SCALES.includes(p?.scale)?p.scale:'normal',quota:p?.quota!==false,modelSlider:p?.modelSlider!==false,autoUpdate:p?.autoUpdate!==false,favorites:favs};}
  // ---- Your background: custom image/video upload, palette extraction, ASCII sampler & Picture mode ----
  const CUSTOM_THEME_DEF={light:false,sky:'#0b0f16',floor:'#05070b',beam:'#61708c',chrome:'#0d111a',panel:'#111622',card:'#1a2233',fg:'#eef2f9',muted:'#94a3b8',border:'#2d3952',accent:'#8d9cb8',ink:'#eef2f9',glyph:'#262b36',pal:['#262b36','#3d4659','#61708c','#8d9cb8','#c3cee2','#eef2f9']};
  const CUSTOM_MEDIA_TYPES={'image/png':'image','image/jpeg':'image','image/webp':'image','image/gif':'image','video/mp4':'video','video/webm':'video'};
  const CUSTOM_MEDIA_LIMIT={image:30*1024*1024,video:200*1024*1024};
  const customThemeObj=themes.find(t=>t.id==='custom');
  const customMedia={url:'',el:null,meta:null,mode:'ascii',dim:0,palette:CUSTOM_THEME_DEF.pal.slice(),palRgb:[[38,43,54],[61,70,89],[97,112,140],[141,156,184],[195,206,226],[238,242,249]],gen:0};
  const customListeners=new Set();
  let mediaBackdrop=null,mediaScrim=null,sampleCanvas=null,sampleCtx=null,sampleCacheKey='',sampleCacheBuf=null;
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const rgbHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const hexRgb=h=>{const m=String(h||'').match(/^#?([0-9a-f]{6})$/i);if(!m)return [128,128,128];const n=parseInt(m[1],16);return [(n>>16)&255,(n>>8)&255,n&255];};
  function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return [0,0,l];const d=mx-mn,s=l>.5?d/(2-mx-mn):d/(mx+mn);const h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);return [h/6,s,l];}
  function hslToRgb(h,s,l){if(s===0){const v=l*255;return [v,v,v];}const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255];}
  const hslHex=(h,s,l)=>rgbHex(...hslToRgb(((h%1)+1)%1,clamp01(s),clamp01(l)));
  function extractThemeFromMedia(source){
    const w=64,h=40;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});
    if(!g)return {...CUSTOM_THEME_DEF};
    try{g.drawImage(source,0,0,w,h);}catch{return {...CUSTOM_THEME_DEF};}
    let data;
    try{data=g.getImageData(0,0,w,h).data;}catch{return {...CUSTOM_THEME_DEF};}
    const bins=new Map();
    let lumSum=0,count=0,bestScore=-1,bestRgb=[141,156,184];
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<128)continue;
      const r=data[i],gr=data[i+1],b=data[i+2];
      const lum=(0.2126*r+0.7152*gr+0.0722*b)/255;
      lumSum+=lum;count++;
      const [,s,l]=rgbToHsl(r,gr,b);
      const score=s*(1-Math.abs(l-.52)*1.6);
      if(score>bestScore){bestScore=score;bestRgb=[r,gr,b];}
      const key=((r>>5)<<6)|((gr>>5)<<3)|(b>>5);
      let entry=bins.get(key);
      if(!entry){entry={r:0,g:0,b:0,n:0};bins.set(key,entry);}
      entry.r+=r;entry.g+=gr;entry.b+=b;entry.n++;
    }
    if(!count)return {...CUSTOM_THEME_DEF};
    const avgLum=lumSum/count;
    const light=avgLum>0.58;
    const clusters=[...bins.values()].map(e=>({r:e.r/e.n,g:e.g/e.n,b:e.b/e.n,n:e.n})).sort((a,b)=>b.n-a.n);
    const picked=[];
    for(const cl of clusters){
      if(picked.length>=6)break;
      const far=picked.every(p=>Math.hypot(p.r-cl.r,p.g-cl.g,p.b-cl.b)>38);
      if(far)picked.push(cl);
    }
    for(const cl of clusters){if(picked.length>=6)break;if(!picked.includes(cl))picked.push(cl);}
    while(picked.length<6)picked.push(picked[picked.length-1]||{r:120,g:130,b:150,n:1});
    picked.sort((a,b)=>(0.2126*a.r+0.7152*a.g+0.0722*a.b)-(0.2126*b.r+0.7152*b.g+0.0722*b.b));
    const pal=picked.map(p=>rgbHex(p.r,p.g,p.b));
    const dom=clusters[0]||{r:bestRgb[0],g:bestRgb[1],b:bestRgb[2]};
    const [dh,ds]=rgbToHsl(dom.r,dom.g,dom.b);
    const [ah,as]=rgbToHsl(bestRgb[0],bestRgb[1],bestRgb[2]);
    const baseS=Math.min(0.45,Math.max(0.08,ds*0.65));
    const accS=Math.min(0.85,Math.max(0.32,as*0.95));
    const accH=bestScore>0.08?ah:dh;
    if(light){
      return {
        light:true,
        sky:hslHex(dh,baseS,0.88),floor:hslHex(dh,baseS*0.85,0.93),beam:hslHex(accH,accS*0.7,0.72),
        chrome:hslHex(dh,baseS,0.90),panel:hslHex(dh,baseS*0.7,0.97),card:hslHex(dh,baseS*0.75,0.94),
        fg:hslHex(dh,Math.min(0.35,baseS),0.15),muted:hslHex(dh,Math.min(0.28,baseS),0.36),
        border:hslHex(dh,baseS*0.8,0.78),accent:hslHex(accH,accS,0.40),
        ink:'#ffffff',glyph:hslHex(dh,baseS*0.7,0.48),pal
      };
    }
    return {
      light:false,
      sky:hslHex(dh,baseS,0.08),floor:hslHex(dh,baseS,0.13),beam:hslHex(accH,accS*0.8,0.45),
      chrome:hslHex(dh,baseS,0.09),panel:hslHex(dh,baseS,0.11),card:hslHex(dh,baseS*0.9,0.17),
      fg:hslHex(dh,Math.min(0.22,baseS),0.94),muted:hslHex(dh,Math.min(0.24,baseS),0.68),
      border:hslHex(dh,baseS*0.85,0.28),accent:hslHex(accH,accS,0.68),
      ink:hslHex(accH,accS*0.85,0.76),glyph:hslHex(dh,baseS*0.8,0.22),pal
    };
  }
  function applyCustomPaletteToTheme(themeData){
    const src=themeData&&typeof themeData==='object'?themeData:CUSTOM_THEME_DEF;
    if(customThemeObj){
      for(const k of ['light','sky','floor','beam','chrome','panel','card','fg','muted','border','accent','ink','glyph']){
        if(src[k]!==undefined)customThemeObj[k]=src[k];
      }
    }
    const pal=Array.isArray(src.pal)&&src.pal.length>=2?src.pal.slice(0,8):CUSTOM_THEME_DEF.pal.slice();
    customMedia.palette=pal;
    customMedia.palRgb=pal.map(hexRgb);
    if(typeof drawAsciiScene==='function'&&typeof drawAsciiScene.setCustomPalette==='function'){
      drawAsciiScene.setCustomPalette(pal);
    }
    customMedia.gen++;
    sampleCacheKey='';
  }
  function sampleCustomGrid(cols,rows,cellAspect){
    const el=customMedia.el;
    if(!el||!customMedia.url||cols<=0||rows<=0)return null;
    const isVid=customMedia.meta?.kind==='video';
    const sw=isVid?el.videoWidth:el.naturalWidth,sh=isVid?el.videoHeight:el.naturalHeight;
    if(!sw||!sh)return null;
    if(isVid&&el.readyState<2)return sampleCacheBuf&&sampleCacheBuf.cols===cols&&sampleCacheBuf.rows===rows?sampleCacheBuf:null;
    const key=cols+'|'+rows+'|'+customMedia.gen;
    if(!isVid&&sampleCacheKey===key&&sampleCacheBuf)return sampleCacheBuf;
    if(!sampleCanvas){sampleCanvas=document.createElement('canvas');sampleCtx=sampleCanvas.getContext('2d',{willReadFrequently:true});}
    if(!sampleCtx)return null;
    if(sampleCanvas.width!==cols||sampleCanvas.height!==rows){sampleCanvas.width=cols;sampleCanvas.height=rows;}
    const targetAspect=(cols*(cellAspect||0.66))/rows,srcAspect=sw/sh;
    let sx=0,sy=0,cw=sw,ch=sh;
    if(srcAspect>targetAspect){cw=sh*targetAspect;sx=(sw-cw)/2;}else{ch=sw/targetAspect;sy=(sh-ch)/2;}
    try{sampleCtx.drawImage(el,sx,sy,cw,ch,0,0,cols,rows);}catch{return null;}
    let px;
    try{px=sampleCtx.getImageData(0,0,cols,rows).data;}catch{return null;}
    const n=cols*rows;
    if(!sampleCacheBuf||sampleCacheBuf.cols!==cols||sampleCacheBuf.rows!==rows){
      sampleCacheBuf={cols,rows,lum:new Float32Array(n),idx:new Uint8Array(n)};
    }
    const {lum,idx}=sampleCacheBuf,pal=customMedia.palRgb,pn=pal.length;
    for(let p=0,o=0;p<n;p++,o+=4){
      const r=px[o],g=px[o+1],b=px[o+2];
      const lv=(0.2126*r+0.7152*g+0.0722*b)/255;
      lum[p]=Math.min(1,Math.max(0.08,lv*1.12));
      let best=0,bd=1e9;
      for(let k=0;k<pn;k++){
        const dr=r-pal[k][0],dg=g-pal[k][1],db=b-pal[k][2],d=dr*dr+dg*dg+db*db;
        if(d<bd){bd=d;best=k;}
      }
      idx[p]=best;
    }
    if(!isVid)sampleCacheKey=key;
    return sampleCacheBuf;
  }
  globalThis.__agyCustomSample=sampleCustomGrid;
  function notifyCustomListeners(){for(const fn of customListeners){try{fn(getCustomState());}catch{}}}
  function getCustomState(){
    return {
      hasMedia:Boolean(customMedia.url&&customMedia.meta),
      url:customMedia.url,
      meta:customMedia.meta?{...customMedia.meta}:null,
      mode:customMedia.mode,
      dim:customMedia.dim,
      palette:customMedia.palette.slice(),
      theme:customThemeObj?{...customThemeObj}:null,
      active:prefs.theme==='custom'
    };
  }
  function updateCustomCardUI(){
    if(!shadow)return;
    const card=shadow.querySelector('[data-theme="custom"]');
    if(!card)return;
    const kind=card.querySelector('.kind');
    if(kind)kind.textContent=customMedia.url?(customMedia.mode==='picture'?'Picture':'ASCII'):'Upload';
    const cv=card.querySelector('canvas');
    if(cv)delete cv.dataset.previewKey;
  }
  function syncCustomVideo(){
    const el=customMedia.el;
    if(!el||customMedia.meta?.kind!=='video')return;
    const shouldPlay=alive&&!suspended&&!document.hidden&&!prefs.paused&&prefs.theme==='custom'&&Boolean(customMedia.url);
    try{
      if(shouldPlay){if(el.paused)el.play()?.catch?.(()=>{});}
      else{if(!el.paused)el.pause?.();}
    }catch{}
  }
  const canvasHidden=()=>prefs.theme==='off'||prefs.theme==='acrylic'||(prefs.theme==='custom'&&Boolean(customMedia.url&&customMedia.el)&&customMedia.mode==='picture');
  function syncCustomBackdrop(){
    const isPic=prefs.theme==='custom'&&Boolean(customMedia.url&&customMedia.el)&&customMedia.mode==='picture';
    if(canvas)canvas.hidden=canvasHidden();
    if(!isPic){
      if(mediaBackdrop)mediaBackdrop.hidden=true;
      syncCustomVideo();
      return;
    }
    const desiredHost=canvasFull&&document.body?document.body:shell;
    if(!desiredHost)return;
    if(!mediaBackdrop||!mediaBackdrop.isConnected||mediaBackdrop.parentNode!==desiredHost){
      mediaBackdrop?.remove();
      mediaBackdrop=make('div',{id:'agy-custom-media','aria-hidden':'true'});
      Object.assign(mediaBackdrop.style,{position:canvasFull?'fixed':'absolute',inset:'0',width:'100%',height:'100%',zIndex:'-1',pointerEvents:'none',overflow:'hidden'});
      mediaScrim=make('div');
      Object.assign(mediaScrim.style,{position:'absolute',inset:'0',background:'#000',pointerEvents:'none'});
      mediaBackdrop.append(mediaScrim);
      desiredHost.prepend(mediaBackdrop);
    }else{
      mediaBackdrop.style.position=canvasFull?'fixed':'absolute';
    }
    if(customMedia.el&&customMedia.el.parentNode!==mediaBackdrop){
      Object.assign(customMedia.el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',display:'block'});
      mediaBackdrop.prepend(customMedia.el);
    }
    if(mediaScrim)mediaScrim.style.opacity=String(Math.max(0,Math.min(0.85,(customMedia.dim||0)/100)));
    mediaBackdrop.hidden=false;
    syncBrowserHole();
    syncCustomVideo();
  }
  function loadMediaElement(url,kind){
    return new Promise((resolve,reject)=>{
      if(kind==='video'){
        const v=document.createElement('video');
        v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';
        v.onloadeddata=()=>{v.onloadeddata=null;v.onerror=null;resolve(v);};
        v.onerror=()=>{v.onloadeddata=null;v.onerror=null;reject(Error('Could not load video'));};
        v.src=url;
        v.load?.();
      }else{
        const img=new Image();
        img.onload=()=>{img.onload=null;img.onerror=null;resolve(img);};
        img.onerror=()=>{img.onload=null;img.onerror=null;reject(Error('Could not load image'));};
        img.src=url;
      }
    });
  }
  function disposeCustomMedia(){
    if(customMedia.el&&customMedia.meta?.kind==='video'){try{customMedia.el.pause();}catch{}}
    customMedia.el?.remove?.();
    if(customMedia.url){try{URL.revokeObjectURL(customMedia.url);}catch{}}
    customMedia.url='';customMedia.el=null;customMedia.meta=null;customMedia.mode='ascii';customMedia.dim=0;
    mediaBackdrop?.remove();mediaBackdrop=null;mediaScrim=null;
    sampleCacheKey='';sampleCacheBuf=null;
    applyCustomPaletteToTheme(CUSTOM_THEME_DEF);
  }
  async function loadSavedMedia(){
    if(!native?.mediaGet)return;
    try{
      const res=await native.mediaGet();
      if(!alive||!res?.meta||!res?.data)return;
      const blob=new Blob([res.data],{type:res.meta.type});
      const url=URL.createObjectURL(blob);
      const el=await loadMediaElement(url,res.meta.kind);
      if(!alive){URL.revokeObjectURL(url);return;}
      disposeCustomMedia();
      customMedia.url=url;customMedia.el=el;customMedia.meta=res.meta;
      customMedia.mode=res.meta.mode==='picture'?'picture':'ascii';
      customMedia.dim=Number(res.meta.dim)||0;
      applyCustomPaletteToTheme(res.meta.theme||extractThemeFromMedia(el));
      updateCustomCardUI();
      if(prefs.theme==='custom')apply();
      else if(open)previews(true);
      notifyCustomListeners();
    }catch{}
  }
  async function uploadCustomFile(file){
    if(!file)throw Error('No file selected');
    const type=String(file.type||''),kind=CUSTOM_MEDIA_TYPES[type];
    if(!kind)throw Error('Use a PNG, JPEG, WebP or GIF image, or an MP4 or WebM video');
    if(file.size>CUSTOM_MEDIA_LIMIT[kind])throw Error((kind==='video'?'Videos':'Images')+' must be under '+Math.round(CUSTOM_MEDIA_LIMIT[kind]/1048576)+' MB');
    const bytes=new Uint8Array(await file.arrayBuffer());
    const blob=new Blob([bytes],{type});
    const url=URL.createObjectURL(blob);
    let el;
    try{el=await loadMediaElement(url,kind);}catch(e){URL.revokeObjectURL(url);throw e;}
    const extracted=extractThemeFromMedia(el);
    const mode=customMedia.url?customMedia.mode:'ascii';
    const dim=customMedia.url?customMedia.dim:25;
    let savedMeta={type,kind,name:file.name||'',size:bytes.length,mode,dim,theme:extracted,savedAt:Date.now()};
    if(native?.mediaSave){
      savedMeta=await native.mediaSave({type,name:file.name||'',data:bytes,mode,dim,theme:extracted});
    }
    disposeCustomMedia();
    customMedia.url=url;customMedia.el=el;customMedia.meta=savedMeta;
    customMedia.mode=savedMeta.mode==='picture'?'picture':'ascii';
    customMedia.dim=Number(savedMeta.dim)||0;
    applyCustomPaletteToTheme(extracted);
    updateCustomCardUI();
    prefs.theme='custom';
    apply();save();
    if(open)previews(true);
    notifyCustomListeners();
    return getCustomState();
  }
  async function setCustomMode(mode){
    if(mode!=='ascii'&&mode!=='picture')return;
    customMedia.mode=mode;
    if(customMedia.meta)customMedia.meta.mode=mode;
    updateCustomCardUI();
    syncCustomBackdrop();
    syncBrowserHole();
    if(prefs.theme==='custom'){render();schedule();}
    if(open)previews(true);
    notifyCustomListeners();
    try{await native?.mediaUpdate?.({mode});}catch{}
  }
  async function setCustomDim(dim,live){
    const d=Math.max(0,Math.min(80,Math.round(Number(dim)||0)));
    customMedia.dim=d;
    if(customMedia.meta)customMedia.meta.dim=d;
    if(mediaScrim)mediaScrim.style.opacity=String(d/100);
    if(!live){
      notifyCustomListeners();
      try{await native?.mediaUpdate?.({dim:d});}catch{}
    }
  }
  async function removeCustomMedia(){
    try{await native?.mediaClear?.();}catch{}
    disposeCustomMedia();
    updateCustomCardUI();
    if(prefs.theme==='custom'){prefs.theme='clouds';apply();save();}
    else if(open)previews(true);
    notifyCustomListeners();
  }
  window.__agyCustomBg={
    get:getCustomState,
    upload:uploadCustomFile,
    setMode:setCustomMode,
    setDim:setCustomDim,
    remove:removeCustomMedia,
    use:()=>{if(customMedia.url){select('custom');notifyCustomListeners();}},
    subscribe:fn=>{if(typeof fn!=='function')return ()=>{};customListeners.add(fn);return ()=>customListeners.delete(fn);}
  };
  // Antigravity already reports its running-agent count to the main process for the tray menu
  // (agent:update-active-count). Observe that call in this isolated preload instead of scraping the DOM.
  function hookAgents(){
    const ipc=typeof electron_1!=='undefined'?electron_1.ipcRenderer:null;
    if(!ipc||typeof ipc.invoke!=='function')return;
    const original=ipc.invoke;
    const wrapped=function(channel,...args){
      if(alive&&!suspended&&channel==='agent:update-active-count'){try{onAgents(Number(args[0]));}catch{}}
      return original.call(this,channel,...args);
    };
    try{ipc.invoke=wrapped;}catch{return;}
    if(ipc.invoke===wrapped)unhookAgents=()=>{if(ipc.invoke===wrapped)ipc.invoke=original;};
  }
  function onAgents(n){
    if(!Number.isFinite(n)||n<0)return;
    const previous=agents;agents=n;
    // While the window is hidden the ripple waits, so it plays when you come back to a finished agent.
    if(n<previous&&prefs.reactive&&!prefs.paused&&prefs.theme!=='off')pulse=1;
    if(n<previous){clearTimeout(quotaRetryTimer);quotaRetryTimer=setTimeout(()=>{quotaRetryTimer=0;loadQuota();},3000);}
    schedule();
  }
  hookAgents();
  // Model quota comes from the local language server's GetUserStatus RPC, the same call Antigravity's own UI makes.
  let quota=[],quotaTimer=0,quotaRetryTimer=0,quotaSeq=0,quotaAbort=null,quotaLoading=false,csrf='',quotaPlan='',quotaAt=0,quotaFailed=false,quotaBootTries=0,lastLow=null;
  function clearQuotaWork(){quotaSeq++;clearTimeout(quotaRetryTimer);quotaRetryTimer=0;quotaAbort?.abort();quotaAbort=null;quotaLoading=false;}
  // Protobuf JSON drops zero values, so an exhausted limit has a resetTime but no remainingFraction.
  const hasQuota=q=>q&&(q.resetTime||'remainingFraction' in q),fraction=v=>Math.min(1,Math.max(0,Number(v)||0));
  // RetrieveUserQuotaSummary: the shared-limit groups (Gemini, Claude and GPT, Argon) behind Antigravity's own View Usage menu.
  function quotaSummary(groups){
    const windows={weekly:'Weekly','5h':'5-hour'};
    return (groups||[]).map(g=>{
      const buckets=(g?.buckets||[]).filter(hasQuota).map(b=>({label:windows[b.window]||String(b.displayName||'Limit'),left:fraction(b.remainingFraction),reset:Date.parse(b.resetTime)||0}));
      return {name:String(g?.displayName||'Models'),info:String(g?.description||''),buckets,left:Math.min(...buckets.map(b=>b.left))};
    }).filter(g=>g.buckets.length);
  }
  // Fallback for builds without the summary RPC: per-model quota from GetUserStatus, Low/Medium/High merged.
  function quotaGroups(configs){
    const groups=new Map();
    for(const m of configs||[]){
      const q=m?.quotaInfo;if(!hasQuota(q))continue;
      const name=String(m.label||'Model').replace(/\s*\((?:low|medium|high)\)$/i,''),left=fraction(q.remainingFraction),g=groups.get(name);
      if(!g||left<g.left)groups.set(name,{name,info:'',left,buckets:[{label:'Limit',left,reset:Date.parse(q.resetTime)||0}]});
    }
    return [...groups.values()].sort((a,b)=>a.left-b.left||a.name.localeCompare(b.name));
  }
  async function quotaToken(force=false,signal){
    const prev=force?csrf:'';
    const clean=v=>{const s=String(v||'').trim();return s&&s!=='[REDACTED]'?s:'';};
    const find=s=>clean(String(s||'').match(/"?csrfToken"?\s*:\s*"([^"]+)"/)?.[1]);
    const fromStore=(skip='')=>{
      const out=[];
      try{out.push(clean(localStorage.getItem('agy_session_csrf_token')));}catch{}
      if(typeof document.cookie==='string')try{const hit=document.cookie.split('; ').find(x=>x.startsWith('csrfToken='));if(hit)out.push(clean(hit.slice(10)));}catch{}
      return out.find(v=>v&&v!==skip)||'';
    };
    if(force)csrf='';
    if(!csrf&&!force)csrf=fromStore()||[...document.scripts].map(s=>find(s.textContent)).find(Boolean)||'';
    if(!csrf){
      try{const r=await fetch('/',{cache:'no-store',signal});if(r.ok)csrf=find(await r.text());else if(!force)throw Error('token unavailable');}
      catch(err){if(!force)throw err;}
    }
    if(!csrf&&force)csrf=fromStore(prev);
    if(!csrf)throw Error('missing csrf token');
    return csrf;
  }
  async function loadQuota(){
    if(!alive||suspended||!prefs.quota||document.hidden||!/^https?:\/\/127\.0\.0\.1:\d+$/.test(location.origin))return;
    const seq=++quotaSeq;quotaAbort?.abort();
    const ctrl=new AbortController();quotaAbort=ctrl;quotaLoading=true;
    const tmo=setTimeout(()=>ctrl.abort(),8000);
    shadow?.querySelector('.quota-refresh')?.setAttribute('data-busy','');
    try{
      const rpcOnce=async force=>{
        const token=await quotaToken(force,ctrl.signal);
        const headers={'Content-Type':'application/json','Connect-Protocol-Version':'1','x-codeium-csrf-token':token};
        let authErr=false;
        const rpc=name=>fetch('/exa.language_server_pb.LanguageServerService/'+name,{method:'POST',cache:'no-store',signal:ctrl.signal,headers,body:'{}'}).then(r=>{if(r.status===401||r.status===403){csrf='';authErr=true;}return r.ok?r.json():null;},()=>null);
        const [summary,user]=await Promise.all([rpc('RetrieveUserQuotaSummary'),rpc('GetUserStatus')]);
        return {summary,user,authErr};
      };
      let res=await rpcOnce(false);
      if(res.authErr&&seq===quotaSeq&&alive)res=await rpcOnce(true);
      if(seq!==quotaSeq||!alive)return;
      const status=res.user?.userStatus,groups=quotaSummary(res.summary?.response?.groups),configs=status?.cascadeModelConfigData?.clientModelConfigs;
      if(Array.isArray(configs)&&configs.length)window.__agyModelSlider?.setConfigs?.(configs);
      if((!res.summary&&!status)||(!groups.length&&!Array.isArray(configs)))throw Error('quota unavailable');
      quota=groups.length?groups:quotaGroups(configs);
      quotaPlan=String(status?.userTier?.name||status?.planStatus?.planInfo?.planName||quotaPlan);quotaAt=Date.now();quotaFailed=false;quotaBootTries=0;
    }catch{
      if(seq!==quotaSeq||!alive)return;
      if(!quotaAt&&quotaBootTries<3){
        quotaBootTries++;
        quotaFailed=false;
        clearTimeout(quotaRetryTimer);
        quotaRetryTimer=setTimeout(()=>{quotaRetryTimer=0;loadQuota();},1500*quotaBootTries);
      }else{
        quotaFailed=true;
      }
    }finally{
      clearTimeout(tmo);
      if(seq===quotaSeq){quotaLoading=false;if(quotaAbort===ctrl)quotaAbort=null;if(alive)showQuota();}
    }
  }
  const until=ms=>{const m=Math.max(0,Math.round((ms-Date.now())/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d}d ${h}h`:h?`${h}h ${m%60}m`:`${m}m`;};
  const clock=ms=>new Date(ms).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'});
  const health=f=>f<.2?'low':f<.5?'warn':'ok';
  function pushQuotaToSlider(){
    const payload={groups:quota,plan:quotaPlan,at:quotaAt,failed:quotaFailed,enabled:prefs.quota&&prefs.theme!=='off'};
    window.__agyActiveQuota=payload;
    window.__agyModelSlider?.setQuota?.(payload);
  }
  function showQuota(){
    if(!shadow)return;
    pushQuotaToSlider();
    const chip=shadow.querySelector('.quota'),list=shadow.querySelector('.quota-list'),low=quota.reduce((a,g)=>!a||g.left<a.left?g:a,null);
    const restoreFocus=shadow.activeElement?.classList?.contains('quota-refresh');
    chip.hidden=!prefs.quota||(!low&&!quotaFailed);
    if(chip.hidden){quotaList(false);return;}
    const pct=g=>Math.round(g.left*100)+'%',meter=(cls,g)=>{const e=make('span',{class:cls,'data-health':health(g.left),'aria-hidden':'true'});e.style.setProperty('--p',g.left*100+'%');return e;};
    const short=g=>g.name.replace(/\s+models?$/i,'').replace(/\s+and\s+/i,'/');
    if(low){
      // Every group on the chip, each showing its tighter limit (weekly or 5-hour).
      chip.replaceChildren(...quota.map(g=>{const e=make('span',{class:'quota-item','data-health':health(g.left)});e.append(meter('quota-ring',g),make('span',{class:'quota-short'},short(g)),make('span',{},pct(g)));return e;}));
      chip.toggleAttribute('data-stale',quotaFailed);
      chip.title=`Model quota${quotaFailed?' · offline':''}`;chip.setAttribute('aria-label','Model quota: '+quota.map(g=>`${g.name} ${pct(g)}`).join(', '));
      // Nudge once when the lowest model first drops into the red, not on every refresh.
      if(low.left<.2&&lastLow!==null&&lastLow>=.2&&!reduced.matches)chip.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:500,iterations:3});
      lastLow=low.left;
    }else{
      chip.replaceChildren(make('span',{},'Quota offline'));
      chip.setAttribute('data-stale','');
      chip.title='Model quota offline (click to retry)';chip.setAttribute('aria-label','Model quota offline');
    }
    const head=make('div',{class:'quota-head'}),refresh=make('button',{class:'tool quota-refresh',type:'button','aria-label':'Refresh model quota',title:'Refresh'},'↻');
    if(quotaLoading)refresh.setAttribute('data-busy','');
    const statusText=quotaFailed?'Offline'+(quotaAt?' · '+clock(quotaAt):''):'Updated '+clock(quotaAt);
    head.append(make('strong',{},'Model quota'),make('span',{class:'kind'},quotaPlan),make('span',{class:'spacer'}),make('span',{class:'kind'},statusText),refresh);
    refresh.onclick=loadQuota; // rebuilt on every refresh, so no listen() bookkeeping
    if(quota.length){
      list.replaceChildren(head,...quota.flatMap(g=>[
        make('div',g.info?{class:'quota-group',title:g.info}:{class:'quota-group'},g.name),
        ...g.buckets.map(b=>{
          const row=make('div',{class:'quota-row'}),bar=make('span',{class:'quota-bar'});bar.append(meter('quota-fill',b));
          row.append(make('span',{class:'quota-name'},b.label),bar,make('span',{class:'value','data-health':health(b.left)},pct(b)),make('span',b.reset?{class:'kind',title:'Resets '+clock(b.reset)}:{class:'kind'},b.left>=1?'full':b.reset?'resets in '+until(b.reset):''));
          return row;
        })
      ]));
    }else{
      list.replaceChildren(head,make('div',{class:'quota-empty kind'},'Could not reach language server. Click ↻ to retry.'));
    }
    if(restoreFocus&&!list.hidden)refresh.focus({preventScroll:true});
    positionTrigger();
  }
  function quotaList(value){const list=shadow?.querySelector('.quota-list');if(!list)return;if(value&&open)toggle(false,false);list.hidden=!value;shadow.querySelector('.quota').setAttribute('aria-expanded',String(value));if(value)positionTrigger();}
  const make=(tag,attrs={},text='')=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e;};
  function listen(e,name,fn,options){e.addEventListener(name,fn,options);cleanups.push(()=>e.removeEventListener(name,fn,options));}
  function save(){const value=JSON.stringify(prefs),err=shadow?.querySelector('.save-error'),tr=shadow?.querySelector('.trigger');saveQueue=saveQueue.catch(()=>{}).then(()=>native?native.save(value):localStorage.setItem(KEY,value)).then(()=>{if(err){err.hidden=true;err.textContent='';}if(tr){tr.removeAttribute('data-save-error');tr.title=triggerTitle;}}).catch(()=>{const msg='Could not save this theme. Please try again.';if(err){err.textContent=msg;err.hidden=false;}if(tr){tr.setAttribute('data-save-error','');tr.title=msg;}const st=shadow?.querySelector('.status');if(st)st.textContent=msg;});}
  const paletteIcon='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/></svg>';
  const closeIcon='<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>';
  const starIcon='<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.6 9.95 5.55 14.3 6.18 11.15 9.25 11.9 13.6 8 11.55 4.1 13.6 4.85 9.25 1.7 6.18 6.05 5.55Z"/></svg>';
  const refreshIcon='<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 6.8A5.4 5.4 0 0 0 3.7 4.4L2.5 5.7"/><path d="M2.5 2.7v3h3"/><path d="M2.8 9.2a5.4 5.4 0 0 0 9.5 2.4l1.2-1.3"/><path d="M13.5 13.3v-3h-3"/></svg>';
  const isFavorite=id=>Array.isArray(prefs.favorites)&&prefs.favorites.includes(id);
  const isMac=typeof navigator!=='undefined'&&(/(Mac|iPhone|iPad|iPod)/i.test(navigator.platform||'')||/Mac/i.test(navigator.userAgent||''));
  const isWin=typeof navigator!=='undefined'&&!isMac&&(/Win/i.test(navigator.platform||'')||/Windows/i.test(navigator.userAgent||''));
  const triggerTitle='Themes · '+(isMac?'⌥⌘W':'Ctrl+Alt+W');
  function build(){
    host=make('div',{id:'agy-ascii-controls'});if(isMac)host.setAttribute('data-platform','darwin');host.style.visibility='hidden';document.body.append(host);shadow=host.attachShadow({mode:'open'});
    const css=make('style');css.textContent=`
      :host{all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483000;pointer-events:none;font-family:var(--aw-font,system-ui,-apple-system,Segoe UI,sans-serif);color:var(--aw-fg,#edf0fa);--aw-panel:#0d1224;--aw-card:#1e263c;--aw-fg:#edf0fa;--aw-muted:#bdc6df;--aw-border:#465375;--aw-accent:#ddd8ad}
      *{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid var(--aw-accent);outline-offset:3px}button:disabled{opacity:.45;cursor:default}[hidden]{display:none!important}
      .trigger{position:fixed;top:5px;right:155px;pointer-events:auto;-webkit-app-region:no-drag;display:flex;align-items:center;gap:6px;height:25px;padding:0 9px;border:1px solid transparent;border-radius:5px;color:var(--aw-fg);background:transparent;font-size:11px}
      :host([data-platform=darwin]) .trigger{right:200px}
      .trigger:hover,.trigger[aria-expanded=true]{background:color-mix(in srgb,var(--aw-fg) 10%,transparent)}.trigger[data-save-error]{color:color-mix(in srgb,#ff5f5f 85%,var(--aw-fg))}
      [data-health=ok]{--c:var(--aw-accent)}[data-health=warn]{--c:color-mix(in srgb,#f0a83a 80%,var(--aw-fg))}[data-health=low]{--c:color-mix(in srgb,#ff5f5f 85%,var(--aw-fg))}
      .quota{position:fixed;top:5px;right:240px;max-width:min(360px,calc(100vw - 260px));overflow:hidden;pointer-events:auto;-webkit-app-region:no-drag;display:flex;align-items:center;gap:12px;height:25px;padding:0 8px;border:1px solid transparent;border-radius:5px;color:var(--aw-fg);background:transparent;font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
      .quota:hover,.quota[aria-expanded=true]{background:color-mix(in srgb,var(--aw-fg) 10%,transparent)}.quota[data-stale]{opacity:.55}
      .quota-item{display:flex;align-items:center;gap:5px}.quota-item[data-health=low]{color:var(--c)}.quota-short{color:var(--aw-muted)}
      @media(max-width:1000px){.quota-short{display:none}.quota{gap:8px}}
      :host([data-fit=compact]) .trigger span,:host([data-fit=tight]) .trigger span{display:none}
      :host([data-fit=compact]) .quota-short{display:none}:host([data-fit=compact]) .quota{gap:8px}
      :host([data-fit=tight]) .quota{display:none!important}
      .quota-ring{width:13px;height:13px;border-radius:50%;background:conic-gradient(var(--c) var(--p),color-mix(in srgb,var(--aw-fg) 20%,transparent) 0);-webkit-mask:radial-gradient(circle,transparent 3.5px,#000 4px);mask:radial-gradient(circle,transparent 3.5px,#000 4px)}
      .quota-list{position:fixed;pointer-events:auto;-webkit-app-region:no-drag;display:grid;grid-template-columns:auto 96px auto auto;gap:7px 12px;align-items:center;min-width:300px;max-width:calc(100vw - 16px);overflow-x:auto;padding:10px 12px 12px;border:1px solid var(--aw-border);border-radius:8px;background:var(--aw-panel);color:var(--aw-fg);box-shadow:0 6px 20px #0000001a;font-size:11px;white-space:nowrap}
      .quota-head{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin-bottom:3px;font-size:12px}.quota-head strong{font-weight:600}.quota-refresh{font-size:13px}.quota-refresh[data-busy]{opacity:.5}
      .quota-group{grid-column:1/-1;margin-top:4px;font-weight:600}.quota-row .quota-name{padding-left:10px;color:var(--aw-muted)}.quota-empty{grid-column:1/-1;color:var(--aw-muted);padding:4px 0}
      .quota-row{display:contents}.quota-row .value{text-align:right;font-variant-numeric:tabular-nums}.quota-row .value[data-health=low]{color:var(--c)}
      .quota-bar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--aw-fg) 14%,transparent);overflow:hidden}.quota-fill{display:block;height:100%;width:var(--p);border-radius:inherit;background:var(--c)}
      .panel{position:fixed;top:44px;right:8px;bottom:8px;width:min(340px,calc(100vw - 24px));display:flex;flex-direction:column;gap:10px;pointer-events:auto;-webkit-app-region:no-drag;padding:12px;border:1px solid var(--aw-border);border-radius:10px;background:color-mix(in srgb,var(--aw-panel) 94%,transparent);backdrop-filter:blur(18px);color:var(--aw-fg);box-shadow:0 12px 40px #00000030}
      .panel:not([hidden]){animation:aw-in .18s ease-out}@keyframes aw-in{from{opacity:0;transform:translateX(18px)}}
      .header{display:flex;align-items:center;gap:6px;height:24px;font-size:13px;white-space:nowrap}.header strong{font-weight:600}.count{color:var(--aw-muted);font-size:11px;font-variant-numeric:tabular-nums}.update-check{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:none;color:var(--aw-muted);transition:color .12s,background .12s}.update-check:hover{color:var(--aw-fg);background:color-mix(in srgb,var(--aw-fg) 8%,transparent)}.update-check:disabled{opacity:.6;cursor:default}.update-check[data-busy] svg{animation:aw-spin .85s linear infinite}@keyframes aw-spin{to{transform:rotate(360deg)}}
      .now{display:flex;align-items:center;gap:8px;min-height:20px;font-size:12px;white-space:nowrap}.current{overflow:hidden;text-overflow:ellipsis}.kind{color:var(--aw-muted);font-size:11px}.spacer{flex:1}
      .now-fav{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:5px;background:none;color:var(--aw-muted);transition:color .12s,background .12s,transform .12s}.now-fav:hover{color:var(--aw-fg);background:color-mix(in srgb,var(--aw-fg) 8%,transparent)}.now-fav[aria-pressed=true]{color:#f5c542}.now-fav[aria-pressed=true] svg{fill:currentColor}.now-fav:active{transform:scale(.9)}
      .tools{display:flex;gap:2px}.tool{display:flex;align-items:center;justify-content:center;height:22px;padding:0 7px;border:0;border-radius:4px;color:var(--aw-muted);background:none;font-size:11px}.tool:hover{color:var(--aw-fg);background:color-mix(in srgb,var(--aw-fg) 8%,transparent)}.tool[aria-pressed=true]{color:var(--aw-fg)}
      .find{display:flex;gap:6px}.search{flex:1;min-width:0;height:28px;padding:0 10px;border:1px solid var(--aw-border);border-radius:6px;background:var(--aw-card);color:var(--aw-fg);font:inherit;font-size:12px}.search::placeholder{color:var(--aw-muted)}.search:focus-visible{outline:2px solid var(--aw-accent);outline-offset:1px}
      .shuffle{height:28px;padding:0 10px;border:1px solid var(--aw-border);border-radius:6px;background:var(--aw-card);color:var(--aw-fg);font-size:11px}.shuffle:hover{border-color:var(--aw-accent)}
      .filters{display:flex;padding:2px;border-radius:7px;background:color-mix(in srgb,var(--aw-fg) 7%,transparent)}.filter{flex:1;height:24px;border:0;border-radius:5px;background:none;color:var(--aw-muted);font-size:11px}.filter[aria-pressed=true]{background:var(--aw-card);color:var(--aw-fg);box-shadow:0 1px 3px #0000001f}.sec-head{all:unset;box-sizing:border-box;grid-column:1/-1;display:flex;align-items:center;gap:7px;padding:6px 2px 2px;margin-top:4px;cursor:pointer;color:var(--aw-muted);font-size:10.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;user-select:none}.sec-head:first-of-type{margin-top:0}.sec-head:hover{color:var(--aw-fg)}.sec-head .sec-chev{font-size:9px;width:10px;display:inline-block;text-align:center;transition:transform .14s ease}.sec-head[aria-expanded=false] .sec-chev{transform:rotate(-90deg)}.sec-head .sec-line{flex:1;height:1px;background:color-mix(in srgb,var(--aw-border) 42%,transparent)}.sec-head .sec-cnt{font-size:10px;font-weight:500;opacity:.75;letter-spacing:0}.sec-head[hidden]{display:none!important}
      .choices{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:12px 10px;padding:3px 4px 4px 3px;scrollbar-width:thin}
      .choice{position:relative;display:flex;flex-direction:column;gap:5px;padding:0;border:0;border-radius:6px;background:none;color:var(--aw-fg);text-align:left;min-width:0}.choice:focus-visible{outline-offset:3px}
      .fav{position:absolute;top:5px;right:5px;z-index:2;display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:5px;background:color-mix(in srgb,var(--aw-panel) 72%,transparent);color:var(--aw-fg);opacity:0;transition:opacity .12s,color .12s,background .12s,transform .12s;cursor:pointer}.choice:hover .fav,.choice:focus-within .fav,.fav:focus-visible,.fav[aria-pressed=true]{opacity:1}.fav:hover{background:color-mix(in srgb,var(--aw-panel) 92%,transparent);transform:scale(1.06)}.fav[aria-pressed=true]{color:#f5c542}.fav[aria-pressed=true] svg{fill:currentColor}.fav:focus-visible{outline:2px solid var(--aw-accent);outline-offset:1px}
      .preview{display:block;width:100%;aspect-ratio:8/5;height:auto;border-radius:6px;opacity:.85;transition:opacity .12s,transform .12s}.choice:hover .preview,.choice:focus-visible .preview,.choice[aria-pressed=true] .preview{opacity:1}.choice:hover .preview{transform:translateY(-1px)}
      .choice[aria-pressed=true] .preview{box-shadow:0 0 0 2px var(--aw-panel),0 0 0 4px var(--aw-accent)}
      .name{display:flex;align-items:baseline;gap:6px;font-size:11px;line-height:1.2}.feature{display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:center;padding:10px;border-radius:10px;cursor:pointer;color:var(--aw-fg);background:color-mix(in srgb,var(--aw-fg) 4%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--aw-border) 80%,transparent);transition:background .15s,box-shadow .15s}.feature[hidden]{display:none}.feature:hover{background:color-mix(in srgb,var(--aw-fg) 7%,transparent)}.feature[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--aw-accent)}.feature:focus-visible{outline:2px solid var(--aw-accent);outline-offset:2px}.glass{position:relative;display:block;width:96px;height:60px;border-radius:7px;overflow:hidden;background:#141a26}.glass i{position:absolute;width:46px;height:46px;border-radius:50%;filter:blur(7px);opacity:.9;animation:glassDrift 8s ease-in-out infinite alternate}.glass i:nth-child(1){left:-6px;top:6px;background:#ff7a59}.glass i:nth-child(2){left:30px;top:-14px;background:#5ab0ff;animation-delay:-3s}.glass i:nth-child(3){left:56px;top:22px;background:#a37bff;animation-delay:-5s}.glass b{position:absolute;left:14px;right:8px;top:10px;bottom:-1px;border-radius:6px 6px 0 0;background:rgba(255,255,255,.07);backdrop-filter:blur(6px) saturate(140%);-webkit-backdrop-filter:blur(6px) saturate(140%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 7px 0 rgba(255,255,255,.06)}@keyframes glassDrift{to{transform:translate(10px,6px) scale(1.12)}}.ftitle{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600}.ftag{font-size:10px;font-weight:500;padding:1px 6px;border-radius:9999px;color:var(--aw-muted);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--aw-fg) 16%,transparent)}.fdesc{margin-top:3px;font-size:11px;line-height:1.35;color:var(--aw-muted)}.flinks{display:flex;gap:12px;margin-top:6px;font-size:11px}.flink{all:unset;cursor:pointer;color:var(--aw-accent)}.flink:hover{text-decoration:underline}@media(prefers-reduced-motion:reduce){.glass i{animation:none}}.name span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.name .kind{font-size:10px}
      .empty{grid-column:1/-1;padding:24px 0;text-align:center;color:var(--aw-muted);font-size:12px}
      .settings{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 2px 0;border-top:1px solid color-mix(in srgb,var(--aw-border) 60%,transparent);font-size:11px;color:var(--aw-muted)}.settings label{display:flex;align-items:center;gap:6px;white-space:nowrap}.settings input[type=range]{width:110px;accent-color:var(--aw-fg)}.settings input[type=checkbox]{margin:0;accent-color:var(--aw-fg)}.settings select{height:22px;padding:0 6px;border:1px solid var(--aw-border);border-radius:4px;background:var(--aw-card);color:var(--aw-fg);font:inherit;cursor:pointer}.settings select:focus-visible{outline:2px solid var(--aw-accent);outline-offset:2px}.value{font-variant-numeric:tabular-nums;min-width:28px}.save-error{padding:6px 8px;border:1px solid color-mix(in srgb,#ff5f5f 55%,transparent);border-radius:6px;background:color-mix(in srgb,#ff5f5f 14%,transparent);color:var(--aw-fg);font-size:11px}.update-bar{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--aw-accent) 45%,transparent);border-radius:7px;background:color-mix(in srgb,var(--aw-accent) 14%,var(--aw-card));color:var(--aw-fg);font-size:11px}.update-bar span{flex:1}.update-btn{height:24px;padding:0 9px;border:0;border-radius:5px;background:var(--aw-accent);color:var(--aw-panel);font-size:11px;font-weight:600}.update-btn:hover{opacity:.9}.status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
      @media(max-width:650px){.trigger span{display:none}.trigger{right:145px}.settings input[type=range]{width:100px}}
      @media(prefers-reduced-motion:reduce){.preview{transition:none}.panel:not([hidden]){animation:none}.update-check[data-busy] svg{animation:none}}
    `;shadow.append(css);
    const trigger=make('button',{class:'trigger',type:'button','aria-label':'Choose theme','aria-expanded':'false','aria-controls':'theme-picker',title:triggerTitle});trigger.innerHTML=paletteIcon+'<span>Themes</span>';
    const panel=make('aside',{class:'panel',id:'theme-picker','aria-label':'ASCII wallpaper themes',hidden:''});
    const header=make('div',{class:'header'}),updateCheckBtn=make('button',{class:'update-check',type:'button','aria-label':'Check for updates',title:'Check for updates'});updateCheckBtn.innerHTML=refreshIcon;if(!native?.checkUpdate)updateCheckBtn.hidden=true;header.append(make('strong',{},'Themes'),make('span',{class:'count'},String(themes.length)),updateCheckBtn,make('span',{class:'spacer'}));
    const now=make('div',{class:'now'}),nowFav=make('button',{class:'now-fav',type:'button','aria-pressed':'false','aria-label':'Favorite current theme',title:'Favorite current theme'});nowFav.innerHTML=starIcon;now.append(make('span',{class:'current'}),make('span',{class:'kind'}),make('span',{class:'spacer'}),nowFav);
    const tools=make('div',{class:'tools'});
    const pause=make('button',{class:'tool pause',type:'button',title:'Pause or resume the wallpaper','aria-pressed':'false'},'Pause');
    const settings=make('button',{class:'tool settings-toggle',type:'button','aria-expanded':'false','aria-controls':'theme-settings',title:'All settings (Alt+Shift+S)'},'Settings');
    const off=make('button',{class:'tool reset',type:'button',title:'Restore Antigravity’s original appearance'},'Off');
    const close=make('button',{class:'tool close',type:'button','aria-label':'Close theme picker'});close.innerHTML=closeIcon;
    tools.append(pause,settings,off,close);header.append(tools);
    const find=make('div',{class:'find'}),search=make('input',{class:'search',type:'search',placeholder:`Search ${themes.length} themes`,'aria-label':'Search themes',spellcheck:'false'}),shuffle=make('button',{class:'shuffle',type:'button',title:'Pick a random theme'},'Shuffle');find.append(search,shuffle);
    const filters=make('div',{class:'filters',role:'group','aria-label':'Filter themes'});
    for(const [id,name] of [['all','All'],['favorites','★ Favs'],['dark','Dark'],['light','Light'],['minimal','Minimal']])filters.append(make('button',{class:'filter',type:'button','data-filter':id,'aria-pressed':String(id==='all')},name));
    const isWindows=/Win/i.test(navigator.platform||navigator.userAgent||'');
    const feature=make('div',{class:'feature',role:'button',tabindex:'0','aria-pressed':'false','aria-label':'Acrylic Glass: see your desktop through Antigravity',hidden:''});
    feature.innerHTML='<span class="glass" aria-hidden="true"><i></i><i></i><i></i><b></b></span><span><span class="ftitle">Acrylic Glass<span class="ftag">Windows 11</span></span><span class="fdesc" style="display:block">Makes Antigravity see-through, so your desktop shows behind it, softly blurred.</span><span class="flinks"><button class="flink use" type="button">Use it</button><button class="flink tint" type="button">Tint and settings</button></span></span>';
    panel.append(header,now,find,filters,feature);
    const choices=make('div',{class:'choices','aria-label':'Themes'});
    const syncFavUI=()=>{
      const favSet=new Set(prefs.favorites||[]);
      for(const el of choices.querySelectorAll('.fav')){
        const on=favSet.has(el.dataset.fav);
        el.setAttribute('aria-pressed',String(on));
        const nm=el.dataset.favName||'theme';
        el.setAttribute('aria-label',(on?'Remove ':'Add ')+nm+(on?' from favorites':' to favorites'));
        el.title=on?'Remove from favorites':'Add to favorites';
      }
      const curOn=prefs.theme!=='off'&&favSet.has(prefs.theme);
      nowFav.hidden=prefs.theme==='off';
      nowFav.setAttribute('aria-pressed',String(curOn));
      nowFav.setAttribute('aria-label',curOn?'Remove current theme from favorites':'Favorite current theme');
      nowFav.title=curOn?'Remove from favorites':'Favorite current theme';
    };
    const toggleFavorite=id=>{
      if(!id||id==='off'||!themes.some(x=>x.id===id))return;
      const list=Array.isArray(prefs.favorites)?prefs.favorites.slice():[];
      const idx=list.indexOf(id);
      if(idx>=0)list.splice(idx,1);else list.push(id);
      prefs.favorites=list;
      syncFavUI();
      if(filter==='favorites')applyFilter();
      save();
    };
    listen(nowFav,'click',()=>{if(prefs.theme!=='off')toggleFavorite(prefs.theme);});
    for(const t of themes){const b=make('button',{class:'choice',type:'button','data-theme':t.id,'aria-pressed':'false','aria-label':`${t.name}, ${t.light?'light':'dark'}`});const fav=make('span',{class:'fav',role:'button',tabindex:'0','data-fav':t.id,'data-fav-name':t.name,'aria-pressed':'false','aria-label':`Add ${t.name} to favorites`,title:'Add to favorites'});fav.innerHTML=starIcon;listen(fav,'click',e=>{e.stopPropagation();e.preventDefault();toggleFavorite(t.id);});listen(fav,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();toggleFavorite(t.id);}});const preview=make('canvas',{class:'preview',width:'160',height:'100','aria-hidden':'true'}),name=make('span',{class:'name','aria-hidden':'true'});name.append(make('span',{},t.name),make('span',{class:'kind'},t.id==='custom'?(customMedia.url?(customMedia.mode==='picture'?'Picture':'ASCII'):'Upload'):t.id==='acrylic'?'See-through':t.custom?'Custom':(t.light?'Light':'Dark')));b.append(fav,preview,name);listen(b,'click',()=>{if(t.id==='custom'&&!customMedia.url){toggle(false);window.__agySettings?.open?.('custom');return;}select(t.id);});listen(b,'pointerenter',()=>label(t));listen(b,'focus',()=>label(t));choices.append(b);}
    const empty=make('div',{class:'empty',hidden:''},'No themes match');choices.append(empty);
    listen(choices,'pointerleave',()=>label());listen(choices,'focusout',e=>{if(!choices.contains(e.relatedTarget))label();});
    let filter='all';
    const THEME_CAT_MAP={"custom":"scenes","clouds":"scenes","boats":"scenes","dunes":"scenes","rain":"scenes","snow":"scenes","lanterns":"scenes","meadow":"scenes","alpine":"scenes","supercell":"scenes","volcano":"scenes","glacier":"scenes","balloons":"scenes","oasis":"scenes","lavender":"scenes","windmills":"scenes","island":"scenes","zen":"scenes","candles":"scenes","tea":"scenes","neon":"scenes","retro":"scenes","catnap":"scenes","winter":"scenes","christmas":"scenes","santa":"scenes","obsidianpeaks":"scenes","tokyonight":"scenes","sakuranight":"scenes","campfire":"scenes","lighthouse":"scenes","forestcamp":"scenes","nighttrain":"scenes","skyislands":"scenes","moonpagoda":"scenes","cherrybridge":"scenes","cybercity":"scenes","windmillvalley":"scenes","snowcabin":"scenes","willowsunset":"scenes","lagoon":"sea","koi":"sea","jelly":"sea","tide":"sea","vents":"sea","kelp":"sea","reef":"sea","biolum":"sea","deepwhale":"sea","mantareef":"sea","submarine":"sea","sakura":"nature","fireflies":"nature","bamboo":"nature","autumn":"nature","peacock":"nature","cranes":"nature","darkcherry":"nature","matcha":"nature","northernice":"nature","solarsystem":"solarsystem","mercury":"solarsystem","venus":"solarsystem","earth":"solarsystem","mars":"solarsystem","jupiter":"solarsystem","saturnplanet":"solarsystem","uranus":"solarsystem","neptune":"solarsystem","aurora":"space","moon":"space","galaxy":"space","code":"space","blackhole":"space","starry":"space","radar":"space","saturn":"space","glitch":"space","blueprint":"space","cybergrid":"space","matrixrain":"space","nebula":"space","vortex":"space","orbitstation":"space","crimsonmatrix":"space","solarflare":"space","hexpulse":"space","antigravitylogo":"space","inkwash":"minimal","acrylic":"minimal","velvetblack":"minimal","velvetnavy":"minimal","velvetemerald":"minimal","smokedgold":"minimal","midnightsage":"minimal","rosemauve":"minimal","warmespresso":"minimal","nordfrost":"minimal","copperdusk":"minimal","kyotopaper":"minimal","lilacmist":"minimal","ivorysilk":"minimal","lava":"fx","stainedglass":"fx","popart":"fx","opart":"fx","equalizer":"fx","leafpulse":"fx","plasma":"fx","cobaltpulse":"fx"};
const THEME_CAT=id=>THEME_CAT_MAP[id]||'scenes';
const SEC_DEFS=[['scenes','Scenes'],['solarsystem','Solar System'],['sea','Sea & Ocean'],['nature','Nature'],['space','Space & Sci-Fi'],['fx','Abstract & EQ'],['minimal','Minimal & Glass']];
const SEC_LABEL=Object.fromEntries(SEC_DEFS);
const THEME_TAGS={
  custom:'upload image photo video picture wallpaper custom background',
  acrylic:'glass transparent blur clear',
  equalizer:'audio reactive music sound neon',
  leafpulse:'audio reactive music sound green white forest',
  solarsystem:'planet planets sun orbit space',
  mercury:'planet solar space gray',venus:'planet solar space gold',earth:'planet solar space blue green moon',
  mars:'planet solar space red',jupiter:'planet solar space giant',saturnplanet:'planet solar space rings',
  uranus:'planet solar space cyan rings',neptune:'planet solar space blue',
  antigravitylogo:'logo agy arch neon sci-fi',
  willowsunset:'tree willow trauerbaum mountain wind sunset',
  obsidianpeaks:'black mountain stars night',tokyonight:'japan city neon rain cyber',
  sakuranight:'japan torii cherry blossom moon',darkcherry:'red burgundy petals',
  velvetblack:'black dark clean matte sleek',velvetnavy:'blue navy clean sleek',
  velvetemerald:'green emerald clean sleek',smokedgold:'gold dark luxury sleek',
  midnightsage:'green sage botanical sleek',rosemauve:'pink rose mauve sleek',
  warmespresso:'brown coffee cozy sleek',nordfrost:'blue slate nord sleek',
  copperdusk:'orange copper warm sleek',kyotopaper:'japan paper warm clean',
  lilacmist:'purple lavender pastel clean',ivorysilk:'white ivory clean sleek',
  cybergrid:'synthwave retro neon cyberpunk',cybercity:'blade runner cyberpunk orange',
  matrixrain:'green code digital',crimsonmatrix:'red code digital',
  lighthouse:'sea ocean storm beam',orbitstation:'space iss earth',
  forestcamp:'fire tent pine forest cozy',deepwhale:'ocean sea water blue',
  nighttrain:'train bridge moon cozy',skyislands:'clouds waterfall fantasy',
  moonpagoda:'japan pagoda moon fireflies',mantareef:'ocean coral fish turquoise',
  cherrybridge:'japan bridge lanterns willow',windmillvalley:'sunset windmills hills',
  snowcabin:'winter snow house cozy',submarine:'ocean sea deep yellow',
  solarflare:'sun eclipse fire space',hexpulse:'cyber grid cyan violet'
};
const secCollapsed=new Set(SEC_DEFS.map(([id])=>id));
const secHeads=new Map();
{
  const bySec=new Map(SEC_DEFS.map(([id])=>[id,[]]));
  for(const b of [...choices.querySelectorAll('.choice')]){
    const c=THEME_CAT(b.dataset.theme);
    (bySec.get(c)||bySec.get('scenes')).push(b);
  }
  for(const [sid,labelText] of SEC_DEFS){
    const cards=bySec.get(sid)||[];
    if(!cards.length)continue;
    const hd=make('button',{class:'sec-head',type:'button','data-sec':sid,'aria-expanded':'true'});
    const chev=make('span',{class:'sec-chev'},'▾');
    const lbl=make('span',{},labelText);
    const line=make('span',{class:'sec-line'});
    const cnt=make('span',{class:'sec-cnt'},String(cards.length));
    hd.append(chev,lbl,line,cnt);
    listen(hd,'click',()=>{
      if(secCollapsed.has(sid))secCollapsed.delete(sid);
      else secCollapsed.add(sid);
      applyFilter();
    });
    secHeads.set(sid,{hd,cnt,cards});
    choices.insertBefore(hd,empty);
    for(const card of cards)choices.insertBefore(card,empty);
  }
}
const applyFilter=()=>{
  const q=search.value.trim().toLowerCase();
  const terms=q?q.split(/\s+/).filter(Boolean):[];
  let shown=0;
  for(const [sid,{hd,cnt,cards}] of secHeads.entries()){
    let secMatches=0;
    const isCollapsed=!q&&filter!=='favorites'&&secCollapsed.has(sid);
    for(const b of cards){
      const t=themes.find(x=>x.id===b.dataset.theme);
      const isMin=THEME_CAT(t.id)==='minimal';
      const isFav=isFavorite(t.id);
      const modeOk=filter==='all'||(filter==='favorites'?isFav:filter==='minimal'?isMin:(filter==='light')===t.light);
      let qOk=true;
      if(terms.length){
        const hay=(t.name+' '+t.id+' '+sid+' '+(SEC_LABEL[sid]||'')+' '+(isFav?'favorite fav star ':'')+(t.custom?'custom':'builtin original default')+' '+(t.light?'light':'dark')+' '+(THEME_TAGS[t.id]||'')).toLowerCase();
        qOk=terms.every(w=>hay.includes(w));
      }
      const match=modeOk&&qOk;
      if(match)secMatches++;
      b.hidden=!match||isCollapsed;
      if(match&&!isCollapsed)shown++;
    }
    hd.hidden=secMatches===0;
    hd.setAttribute('aria-expanded',String(!isCollapsed));
    cnt.textContent=String(secMatches);
    if(secMatches>0&&isCollapsed)shown+=secMatches;
  }
  empty.textContent=filter==='favorites'&&!q?'No favorite themes yet — click ☆ on any theme':'No themes match';
  empty.hidden=shown>0;
  previews(true);
};
applyFilter();
syncFavUI();

    listen(search,'input',applyFilter);
    // Keep typing inside the search box from reaching Antigravity's own shortcuts.
    listen(search,'keydown',e=>{if(e.key!=='Escape')e.stopPropagation();if(e.key==='ArrowDown'){e.preventDefault();choices.querySelector('.choice:not([hidden])')?.focus();}});
    listen(filters,'click',e=>{const b=e.target.closest('.filter');if(!b)return;filter=b.dataset.filter;filters.querySelectorAll('.filter').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));applyFilter();});
    listen(shuffle,'click',()=>{const pool=[...choices.querySelectorAll('.choice:not([hidden])')].map(b=>b.dataset.theme).filter(id=>id!==prefs.theme);if(pool.length){const id=pool[Math.floor(Math.random()*pool.length)];select(id);shadow.querySelector(`[data-theme="${id}"]`)?.scrollIntoView({block:'nearest'});}});
    const adjust=make('div',{class:'settings',id:'theme-settings',hidden:''});
    const intensity=make('label',{},'Intensity'),range=make('input',{type:'range',min:'15',max:'100',step:'1','aria-label':'Wallpaper intensity'});intensity.append(range);
    const glyphLabel=make('label',{},'Glyphs'),glyphSelect=make('select',{class:'glyphs','aria-label':'Character style'});
    for(const [id,name] of [['ascii','ASCII'],['braille','Braille'],['blocks','Blocks'],['katakana','Katakana']])glyphSelect.append(make('option',{value:id},name));
    glyphLabel.append(glyphSelect);
    const scaleLabel=make('label',{},'Grid'),scaleSelect=make('select',{class:'scale','aria-label':'Grid density'});
    for(const [id,name] of [['fine','Fine'],['normal','Normal'],['chunky','Chunky']])scaleSelect.append(make('option',{value:id},name));
    scaleLabel.append(scaleSelect);
    const recolor=make('label',{title:'Recolor the sidebar, composer and title bar to match the scene'},'Theme app'),recolorBox=make('input',{type:'checkbox',class:'recolor'});recolor.prepend(recolorBox);
    const reactive=make('label',{title:'Speed up while agents run and ripple when one finishes'},'React to agents'),reactiveBox=make('input',{type:'checkbox',class:'reactive'});reactive.prepend(reactiveBox);
    const quotaPref=make('label',{title:'Show remaining model quota in the title bar'},'Show quota'),quotaBox=make('input',{type:'checkbox',class:'quota-pref'});quotaPref.prepend(quotaBox);
    const sliderPref=make('label',{title:'Use the animated model intelligence slider in the composer'},'Model slider'),sliderBox=make('input',{type:'checkbox',class:'model-slider-pref'});sliderPref.prepend(sliderBox);
    const autoUpdPref=make('label',{title:'Automatically download and apply theme mod updates when Antigravity restarts'},'Auto-update'),autoUpdBox=make('input',{type:'checkbox',class:'auto-update-pref'});autoUpdPref.prepend(autoUpdBox);
    adjust.append(intensity,make('span',{class:'value'}),glyphLabel,scaleLabel,make('span',{class:'spacer'}),recolor,reactive,quotaPref,sliderPref,autoUpdPref);
    const updateBar=make('div',{class:'update-bar',hidden:''}),updateText=make('span',{},'Update ready'),updateBtn=make('button',{class:'update-btn',type:'button'},'Update & Restart');
    updateBar.append(updateText,updateBtn);
    panel.append(updateBar,choices,adjust,make('div',{class:'save-error',role:'alert',hidden:''}),make('div',{class:'status','aria-live':'polite'}));
    const quotaChip=make('button',{class:'quota',type:'button','aria-expanded':'false','aria-controls':'quota-list',hidden:''}),quotaPanel=make('section',{class:'quota-list',id:'quota-list','aria-label':'Model quota',hidden:''});
    shadow.append(trigger,panel,quotaChip,quotaPanel);
    listen(quotaChip,'click',()=>{quotaList(quotaPanel.hidden);if(!quotaPanel.hidden)loadQuota();});
    listen(quotaBox,'change',()=>{prefs.quota=quotaBox.checked;showQuota();loadQuota();save();});
    listen(sliderBox,'change',()=>{prefs.modelSlider=sliderBox.checked;window.__agyModelSlider?.setEnabled?.(prefs.modelSlider&&prefs.theme!=='off');save();});
    listen(autoUpdBox,'change',()=>{prefs.autoUpdate=autoUpdBox.checked;save();if(prefs.autoUpdate)refreshUpdateBar();});
    listen(updateBtn,'click',()=>{applyModUpdate();});
    listen(updateCheckBtn,'click',()=>{checkForModUpdates(true);});
    listen(trigger,'click',()=>toggle(!open));listen(close,'click',()=>toggle(false));listen(off,'click',()=>select('off'));
    listen(pause,'click',()=>{prefs.paused=!prefs.paused;apply();save();});
    listen(settings,'click',()=>{if(window.__agySettings){toggle(false);window.__agySettings.open('wallpaper');return;}adjust.hidden=!adjust.hidden;settings.setAttribute('aria-expanded',String(!adjust.hidden));syncLayout();});
    listen(range,'input',()=>{prefs.intensity=Number(range.value);shadow.querySelector('.value').textContent=prefs.intensity+'%';render();});listen(range,'change',save);
    listen(glyphSelect,'change',()=>{prefs.glyphs=glyphSelect.value;render();previews(true);save();});
    listen(scaleSelect,'change',()=>{prefs.scale=scaleSelect.value;render();save();});
    listen(recolorBox,'change',()=>{prefs.recolor=recolorBox.checked;apply();save();});
    listen(reactiveBox,'change',()=>{prefs.reactive=reactiveBox.checked;if(!prefs.reactive){pulse=0;}save();});
    // Featured Acrylic Glass card: Windows only, hidden while searching or on the Light tab.
    const hasAcrylic=themes.some(x=>x.id==='acrylic');
    const syncFeature=()=>{const f=shadow.querySelector('.filter[aria-pressed=true]')?.dataset?.filter||'all';feature.hidden=!isWindows||!hasAcrylic||!!search.value.trim()||f==='light'||f==='favorites';feature.setAttribute('aria-pressed',String(prefs.theme==='acrylic'));};
    const useAcrylic=()=>{select('acrylic');syncFeature();};
    listen(feature,'click',e=>{if(e.target.closest?.('.tint')){toggle(false);window.__agySettings?.open?.('glass');return;}useAcrylic();});
    listen(feature,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();useAcrylic();}});
    listen(search,'input',syncFeature);listen(filters,'click',()=>setTimeout(syncFeature,0));listen(choices,'click',()=>setTimeout(syncFeature,0));
    setTimeout(syncFeature,0);
    // The shared settings window (model-slider.js) drives these same controls, so every side effect stays in one place.
    const fire=(el,type)=>el.dispatchEvent(new Event(type));
    window.__agyWallpaperPrefs={
      get:()=>({theme:prefs.theme,intensity:prefs.intensity,glyphs:prefs.glyphs,scale:prefs.scale,recolor:prefs.recolor,reactive:prefs.reactive,quota:prefs.quota,modelSlider:prefs.modelSlider,autoUpdate:prefs.autoUpdate,autoReinstall:autoReinstallSupported?autoReinstall:undefined,paused:!!prefs.paused,favorites:(prefs.favorites||[]).slice()}),
      set:(k,v,live)=>{
        if(k==='intensity'){range.value=String(v);fire(range,'input');if(!live)fire(range,'change');return;}
        if(k==='glyphs'){glyphSelect.value=v;fire(glyphSelect,'change');return;}
        if(k==='scale'){scaleSelect.value=v;fire(scaleSelect,'change');return;}
        if(k==='paused'){if(!!prefs.paused!==!!v){prefs.paused=!!v;apply();save();}return;}
        if(k==='theme'){if(themes.some(x=>x.id===v))select(v);return;}
        if(k==='autoReinstall'){
          const want=!!v;
          autoReinstall=want;
          native?.watcherSet?.(want)?.then?.(res=>{
            if(res&&res.ok===false&&res.error)console.warn('[ascii-wallpapers] Auto-reinstall could not be changed:',res.error);
            if(res&&typeof res.enabled==='boolean')autoReinstall=res.enabled;
            window.__agySettings?.refresh?.();
          })?.catch?.(()=>{
            autoReinstall=!want;
            window.__agySettings?.refresh?.();
          });
          return;
        }
        const box={recolor:recolorBox,reactive:reactiveBox,quota:quotaBox,modelSlider:sliderBox,autoUpdate:autoUpdBox}[k];
        if(box){box.checked=!!v;fire(box,'change');}
      }
    };
    // Two-column grid: left/right step one card, up/down step a row, over the cards the filter leaves visible.
    listen(choices,'keydown',e=>{const all=[...choices.querySelectorAll('.choice:not([hidden])')],i=all.indexOf(e.target.closest('.choice'));if(i<0)return;let next=i;if(e.key==='ArrowRight')next=Math.min(all.length-1,i+1);else if(e.key==='ArrowLeft')next=Math.max(0,i-1);else if(e.key==='ArrowDown')next=Math.min(all.length-1,i+2);else if(e.key==='ArrowUp'){if(i<2){e.preventDefault();search.focus();return;}next=i-2;}else if(e.key==='Home')next=0;else if(e.key==='End')next=all.length-1;else return;e.preventDefault();all[next].focus();all[next].scrollIntoView({block:'nearest'});select(all[next].dataset.theme);});
    listen(document,'pointerdown',e=>{if(e.composedPath().includes(host))return;if(open)toggle(false,false);quotaList(false);});
    listen(document,'keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&e.altKey&&e.code==='KeyW'){e.preventDefault();e.stopPropagation();toggle(!open);}
      if(e.key==='Escape'&&!quotaPanel.hidden){e.preventDefault();quotaList(false);quotaChip.focus();}
      else if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();toggle(false);}
      const editor=e.target?.closest?.('[contenteditable=true],[contenteditable=""],textarea');
      if(e.key==='Enter'&&!e.shiftKey&&editor){
        const text=(editor.value??editor.textContent??'').replace(/[\u200B-\u200D\u2060\uFEFF]/g,'').trim();
        const match=text.match(/^\/themes?(?:\s+(.+))?$/i);
        if(match){
          e.preventDefault();e.stopImmediatePropagation();
          if(editor.matches('textarea')){const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;setter.call(editor,'');editor.dispatchEvent(new Event('input',{bubbles:true}));}
          else{const range=document.createRange?.(),sel=getSelection?.();if(range&&sel){range.selectNodeContents(editor);sel.removeAllRanges();sel.addRange(range);}document.execCommand?.('delete');}
          const arg=match[1]?.trim().toLowerCase();
          if(!arg)toggle(true);
          else if(['off','reset','stock','default'].includes(arg))select('off');
          else if(['random','shuffle'].includes(arg)){const pool=themes.filter(t=>t.id!==prefs.theme);select(pool[Math.floor(Math.random()*pool.length)].id);}
          else{const found=themes.find(t=>t.id===arg||t.name.toLowerCase()===arg||t.name.toLowerCase().includes(arg));if(found)select(found.id);else toggle(true);}
        }
      }
    },true);
  }
  function notifyUpdateListeners(){const snap={...updateInfo};for(const fn of updateListeners){try{fn(snap);}catch{}}}
  function renderUpdateUI(){
    if(!shadow)return;
    const bar=shadow.querySelector('.update-bar'),txt=bar?.querySelector('span'),btn=bar?.querySelector('.update-btn'),ver=shadow.querySelector('.count'),chk=shadow.querySelector('.update-check');
    const st=updateInfo;
    if(ver&&st.currentVersion&&st.currentVersion!=='0.0.0')ver.textContent=`${themes.length} · v${st.currentVersion}`;
    if(chk){
      chk.hidden=!native?.checkUpdate;
      const busy=st.state==='checking'||st.state==='applying';
      chk.disabled=busy;
      if(busy)chk.setAttribute('data-busy','');else chk.removeAttribute('data-busy');
      chk.title=st.state==='checking'?'Checking for updates…':st.state==='ready'?`v${st.version} ready — click to re-check`:'Check for updates';
    }
    if(!bar)return;
    if(st.state==='ready'){
      bar.hidden=false;
      if(txt)txt.textContent=st.version?`v${st.version} ready`:'Update ready';
      if(btn){btn.hidden=false;btn.disabled=false;btn.textContent='Update & Restart';}
      bar.title=st.notes||'';
    }else if(st.state==='applying'){
      bar.hidden=false;
      if(txt)txt.textContent='Updating…';
      if(btn){btn.hidden=false;btn.disabled=true;btn.textContent='Updating…';}
      bar.title='';
    }else if(updateManualNotice&&st.state==='checking'){
      bar.hidden=false;
      if(txt)txt.textContent='Checking for updates…';
      if(btn)btn.hidden=true;
      bar.title='';
    }else if(updateManualNotice&&st.state==='up-to-date'){
      bar.hidden=false;
      if(txt)txt.textContent=st.currentVersion&&st.currentVersion!=='0.0.0'?`Up to date (v${st.currentVersion})`:'Up to date';
      if(btn)btn.hidden=true;
      bar.title='';
    }else if(updateManualNotice&&st.state==='error'){
      bar.hidden=false;
      if(txt)txt.textContent='Couldn’t check for updates';
      if(btn)btn.hidden=true;
      bar.title=st.notes||'';
    }else{
      bar.hidden=true;
      bar.title='';
    }
  }
  function setUpdateInfo(next){
    updateInfo={state:next?.state||'idle',version:next?.version||'',notes:next?.notes||'',currentVersion:next?.currentVersion||updateInfo.currentVersion||''};
    renderUpdateUI();
    notifyUpdateListeners();
    return {...updateInfo};
  }
  function refreshUpdateBar(){
    if(!native||!shadow)return Promise.resolve({...updateInfo});
    return Promise.resolve(native.updateStatus?.()).then(st=>{
      if(st&&typeof st==='object')return setUpdateInfo(st);
      return {...updateInfo};
    }).catch(()=>({...updateInfo}));
  }
  function checkForModUpdates(showNotice=false){
    if(!native?.checkUpdate)return Promise.resolve({...updateInfo});
    if(updateInfo.state==='checking'||updateInfo.state==='applying')return Promise.resolve({...updateInfo});
    clearTimeout(updateToastTimer);updateToastTimer=0;
    if(showNotice)updateManualNotice=true;
    setUpdateInfo({...updateInfo,state:'checking'});
    return Promise.resolve(native.checkUpdate()).then(st=>{
      const res=setUpdateInfo(st&&typeof st==='object'?st:{...updateInfo,state:'idle'});
      if(showNotice&&(res.state==='up-to-date'||res.state==='error')){
        clearTimeout(updateToastTimer);
        updateToastTimer=setTimeout(()=>{updateToastTimer=0;updateManualNotice=false;renderUpdateUI();},res.state==='error'?4200:3500);
      }else if(res.state==='ready'){
        updateManualNotice=false;
      }
      return res;
    }).catch(()=>{
      const res=setUpdateInfo({...updateInfo,state:'error',notes:''});
      if(showNotice){
        clearTimeout(updateToastTimer);
        updateToastTimer=setTimeout(()=>{updateToastTimer=0;updateManualNotice=false;renderUpdateUI();},4200);
      }
      return res;
    });
  }
  function applyModUpdate(){
    if(!native?.applyUpdate||updateInfo.state!=='ready')return Promise.resolve(false);
    setUpdateInfo({...updateInfo,state:'applying'});
    return Promise.resolve(native.applyUpdate()).then(ok=>{
      if(ok===false)setUpdateInfo({...updateInfo,state:'ready'});
      return ok;
    }).catch(()=>{
      setUpdateInfo({...updateInfo,state:'ready'});
      return false;
    });
  }
  function toggle(value,focus=true){open=value;if(open)quotaList(false);shadow.querySelector('.panel').hidden=!open;shadow.querySelector('.trigger').setAttribute('aria-expanded',String(open));syncLayout();if(open){const active=shadow.querySelector(`[data-theme="${prefs.theme==='off'?'clouds':prefs.theme}"]`),target=active&&!active.hidden?active:shadow.querySelector('.choice:not([hidden])')||shadow.querySelector('.search');target?.focus({preventScroll:true});if(target?.classList?.contains('choice'))target.scrollIntoView({block:'nearest',inline:'center'});previews(true);refreshUpdateBar();}else{stopPreviews();if(focus)shadow.querySelector('.trigger').focus();}}
  function select(id){prefs.theme=id;apply();save();}
  function label(t=prefs.theme==='off'?null:current()){shadow.querySelector('.current').textContent=t?t.name:'Original';shadow.querySelector('.kind').textContent=t?(t.light?'Light':'Dark'):'Antigravity';}
  function syncTagSet(set,next,attr){
    for(const e of [...set]){if(!e?.isConnected||!next.has(e)){e?.removeAttribute?.(attr);set.delete(e);}}
    for(const e of next){if(e?.isConnected&&!set.has(e)){e.setAttribute(attr,'');set.add(e);}}
  }
  function clearBrowserHole(){
    holeObserver?.disconnect();holeObserver=null;
    holeAttrObserver?.disconnect();holeAttrObserver=null;
    watchedHole=null;
    cancelAnimationFrame(holeRaf);holeRaf=0;
    holePanel?.removeAttribute?.('data-aw-has-hole');holePanel=null;
    if(document.documentElement?.dataset?.awBrowserHole)delete document.documentElement.dataset.awBrowserHole;
    if(lastHoleClip){
      lastHoleClip='';
      if(canvas)canvas.style.clipPath='';
      if(mediaBackdrop)mediaBackdrop.style.clipPath='';
    }
  }
  const holeSchedule=()=>{if(!holeRaf)holeRaf=requestAnimationFrame(()=>{holeRaf=0;if(alive&&!suspended)syncBrowserHole();});};
  function syncBrowserHole(preBounds){
    if(prefs.theme==='off'){clearBrowserHole();return;}
    let hole=null,hr=null;
    const candidates=document.querySelectorAll('[data-browser-hole]')||[];
    for(const el of candidates){
      const v=el.getAttribute?.('data-browser-hole');
      if(v==='false'||v===''||v==null)continue;
      const r=el.getBoundingClientRect?.();
      if(r&&r.width>1&&r.height>1){hole=el;hr=r;break;}
    }
    if(!hole||!hr){clearBrowserHole();return;}
    if(document.documentElement?.dataset)document.documentElement.dataset.awBrowserHole='1';
    const panel=hole.closest?.('[data-side-panel-body]')||null;
    if(panel!==holePanel){
      holePanel?.removeAttribute?.('data-aw-has-hole');
      holePanel=panel;
      tagOnce(holePanel,'data-aw-has-hole');
    }
    const target=shell||sheet;
    const b=canvasFull?null:(preBounds||target?.getBoundingClientRect?.());
    const ox=b?b.left:0,oy=b?b.top:0;
    const l=Math.max(0,Math.floor(hr.left-ox)),t=Math.max(0,Math.floor(hr.top-oy));
    const r=Math.max(l,Math.ceil(hr.right-ox)),bt=Math.max(t,Math.ceil(hr.bottom-oy));
    const clip=`polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${l}px ${bt}px, ${r}px ${bt}px, ${r}px ${t}px, ${l}px ${t}px)`;
    if(clip!==lastHoleClip||(canvas&&canvas.style.clipPath!==clip)||(mediaBackdrop&&mediaBackdrop.style.clipPath!==clip)){
      lastHoleClip=clip;
      if(canvas)canvas.style.clipPath=clip;
      if(mediaBackdrop)mediaBackdrop.style.clipPath=clip;
    }
    if(hole!==watchedHole){
      holeObserver?.disconnect();holeAttrObserver?.disconnect();
      watchedHole=hole;
      if(typeof ResizeObserver==='function'){
        holeObserver=holeObserver||new ResizeObserver(holeSchedule);
        holeObserver.observe(hole);
      }
      if(typeof MutationObserver==='function'){
        holeAttrObserver=holeAttrObserver||new MutationObserver(()=>syncBrowserHole());
        holeAttrObserver.observe(hole,{attributes:true,attributeFilter:['data-browser-hole','style','class']});
      }
    }
  }
  function clearChromeTags(){
    for(const e of taggedTopBars){e?.removeAttribute?.('data-aw-topbar');e?.removeAttribute?.('data-aw-fixed');}
    for(const e of taggedTopInners)e?.removeAttribute?.('data-aw-topbar-inner');
    for(const e of taggedWraps)e?.removeAttribute?.('data-aw-shell-wrap');
    newChatBtn?.removeAttribute?.('data-aw-new-chat');newChatBtn=null;
    rightToggleBtn?.removeAttribute?.('data-aw-right-toggle');rightToggleBtn=null;
    rightToggleWrap?.removeAttribute?.('data-aw-right-toggle-wrap');rightToggleWrap=null;
    clearBrowserHole();
    taggedTopBars.clear();taggedTopInners.clear();taggedWraps.clear();lastTopBarVw=0;lastTopBarTop=-1e9;
  }
  const tagOnce=(el,attr)=>{if(el&&!el.hasAttribute?.(attr))el.setAttribute(attr,'');};
  function syncRightToggleBtn(){
    if(prefs.theme==='off'){rightToggleBtn?.removeAttribute?.('data-aw-right-toggle');rightToggleBtn=null;rightToggleWrap?.removeAttribute?.('data-aw-right-toggle-wrap');rightToggleWrap=null;return;}
    if(rightToggleBtn?.isConnected){
      tagOnce(rightToggleBtn,'data-aw-right-toggle');
      if(rightToggleWrap?.isConnected)tagOnce(rightToggleWrap,'data-aw-right-toggle-wrap');
      return;
    }
    // Throttled and point-based: never walks every button in the app while content streams.
    const now=performance.now();
    if(now-rightToggleScanAt<1500)return;
    rightToggleScanAt=now;
    rightToggleWrap?.removeAttribute?.('data-aw-right-toggle-wrap');
    rightToggleBtn=null;rightToggleWrap=null;
    const vw=window.innerWidth||1200;
    let hit=null;
    if(typeof document.elementsFromPoint==='function'){
      for(let y=24;y<=72&&!hit;y+=8){
        for(const el of document.elementsFromPoint(vw-18,y)||[]){
          if(el.closest?.('#agy-ascii-controls'))continue;
          const b=el.closest?.('button, [role="button"]');
          if(!b||b===triggerAnchor||b===newChatBtn)continue;
          const r=b.getBoundingClientRect();
          if(r.width>=16&&r.width<=52&&r.height>=16&&r.height<=52&&r.top>=20){hit=b;break;}
        }
      }
    }else{
      const bar=document.querySelector('.agy-shell > .shrink-0');
      for(const el of bar?.querySelectorAll('button, [role="button"]')||[]){
        if(el===triggerAnchor||el===newChatBtn)continue;
        const r=el.getBoundingClientRect?.();
        if(r&&r.width>=16&&r.width<=52&&r.height>=16&&r.height<=52&&r.right>=vw-28){hit=el;break;}
      }
    }
    if(!hit)return;
    rightToggleBtn=hit;tagOnce(hit,'data-aw-right-toggle');
    const p=hit.parentElement,pr=p?.getBoundingClientRect?.();
    if(p&&pr&&pr.width<=110&&pr.height<=60&&pr.right>=vw-20){rightToggleWrap=p;tagOnce(p,'data-aw-right-toggle-wrap');}
  }
  function syncNewChatBtn(){
    if(prefs.theme==='off'){newChatBtn?.removeAttribute?.('data-aw-new-chat');newChatBtn=null;return;}
    if(newChatBtn?.isConnected){tagOnce(newChatBtn,'data-aw-new-chat');return;}
    const now=performance.now();
    if(now-newChatScanAt<1500)return;
    newChatScanAt=now;
    newChatBtn=null;
    const root=document.querySelector('[aria-label="Sidebar"], nav.bg-sidebar')||document.querySelector('.agy-inset-shell')?.firstElementChild||shell;
    if(!root)return;
    for(const el of root.querySelectorAll('button, a, [role="button"]')){
      const txt=el.textContent||'';
      if(txt.length>=60||!/New\s+Conversation/i.test(txt))continue;
      const r=el.getBoundingClientRect?.();
      if(r&&r.left>360)continue;
      newChatBtn=el;tagOnce(el,'data-aw-new-chat');return;
    }
  }
  function syncTopBar(target,bounds,force=false){
    if(!target||!target.isConnected){clearChromeTags();outerTopBar=null;return null;}
    const vw=window.innerWidth||bounds.width||1200,bTop=Math.round(bounds.top||0);
    if(!force&&prefs.theme!=='off'&&taggedTopBars.size>0&&vw===lastTopBarVw&&bTop===lastTopBarTop&&(!outerTopBar||outerTopBar.isConnected)){
      let allConnected=true;
      for(const b of taggedTopBars){if(!b?.isConnected){allConnected=false;break;}}
      if(allConnected)return outerTopBar;
    }
    const nextWraps=new Set(),nextBars=new Set(),nextInners=new Set();
    for(let p=target.parentNode;p&&p.nodeType===1&&p!==document.body&&p!==document.documentElement;p=p.parentNode)nextWraps.add(p);
    const isBar=r=>r.height>=16&&r.height<=64&&r.top>=-1&&r.top<=8&&r.left<=8&&r.width>=vw*.5&&(bounds.height<=0||r.height<bounds.height*.25);
    const skip=el=>!el||el===target||el.contains?.(target)||el===canvas||el.id==='agy-ascii-controls'||el.id==='agy-ascii-scene'||/^(CANVAS|STYLE|SCRIPT)$/.test(el.tagName||'');
    for(const p of [...nextWraps,document.body].filter(Boolean)){
      for(const c of p.children||[]){
        if(skip(c))continue;
        if(isBar(c.getBoundingClientRect()))nextBars.add(c);
      }
    }
    for(const c of target.children||[]){
      if(c===canvas||c.id==='agy-ascii-scene'||c.classList?.contains('agy-inset-shell')||c.classList?.contains('agy-sheet')||c.tagName==='NAV')continue;
      if(isBar(c.getBoundingClientRect()))nextBars.add(c);
    }
    outerTopBar=[...nextBars].find(b=>!target.contains?.(b))||null;
    if(prefs.theme==='off'){clearChromeTags();return outerTopBar;}
    for(const bar of nextBars){
      const br=bar.getBoundingClientRect();
      const pos=getComputedStyle(bar)?.position||getComputedStyle(bar)?.getPropertyValue?.('position')||'';
      if(pos==='fixed'||pos==='sticky')bar.setAttribute('data-aw-fixed','');else bar.removeAttribute('data-aw-fixed');
      const scan=(node,depth)=>{
        if(depth>3)return;
        for(const w of node.children||[]){
          const tag=w.tagName||'';
          if(/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SVG)$/.test(tag))continue;
          const role=w.getAttribute?.('role');
          if(role==='button'||role==='menuitem'||role==='menu')continue;
          const wr=w.getBoundingClientRect();
          if(wr.height>=br.height*.7&&(wr.width>=br.width*.5||(wr.left<=8&&wr.width>=180)||(wr.right>=br.right-12&&wr.width>=40)))nextInners.add(w);
          scan(w,depth+1);
        }
      };
      scan(bar,1);
    }
    syncTagSet(taggedWraps,nextWraps,'data-aw-shell-wrap');
    syncTagSet(taggedTopBars,nextBars,'data-aw-topbar');
    syncTagSet(taggedTopInners,nextInners,'data-aw-topbar-inner');
    lastTopBarVw=vw;lastTopBarTop=bTop;
    return outerTopBar;
  }
  // Antigravity 2.39+ title bar: window controls, then a cluster of pane buttons, then (with the side panel open) tabs and a
  // draggable spacer. Returns the left edge of that native cluster and the left edge of the free space before it.
  const TB_CLUSTER=['toggle-aux-sidebar','toggle-maximize-pane','toggle-overview-panel','titlebar-more-actions'];
  // Antigravity 2.39+ draws its own window controls and gives their containers the app canvas colour, which shows
  // as a black block over the wallpaper. Mark those title-bar-sized containers (not the buttons) for the clear rule.
  const tbCleared=new WeakSet();
  function clearTitlebarCorner(ids){
    for(const id of ids){
      let el=document.querySelector('[data-testid="'+id+'"]');
      // Buttons sit a few pixels down inside their row, so start at the button's container and keep going while the
      // container still lies within the title bar band.
      if(el&&/^(BUTTON|A)$/.test(el.tagName))el=el.parentElement;
      for(let depth=0;el&&el!==document.body&&depth<4;depth++,el=el.parentElement){
        const r=el.getBoundingClientRect();
        if(r.height<=0||r.top>24||r.bottom>64)break;
        if(!tbCleared.has(el)){el.setAttribute('data-aw-tbclear','');tbCleared.add(el);}
      }
    }
  }
  function titlebarSlot(){
    const vw=window.innerWidth||1200;
    const rectOf=(id,allowEmpty)=>{const el=document.querySelector('[data-testid="'+id+'"]');if(!el)return null;const r=el.getBoundingClientRect();return (allowEmpty||r.width>0)&&r.height>0&&r.top>=-2&&r.top<50&&r.left<vw-1&&r.right>=0?r:null;};
    const wc=rectOf('window-controls-reserve')||rectOf('custom-window-controls');
    let L=wc?wc.left:vw,found=!!wc,ref=wc;
    // Antigravity adds buttons to this toolbar without listing them anywhere (Open IDE), so take every one it holds.
    const toolbar=[...(document.querySelector('[data-testid="pane-titlebar-toolbar"]')?.querySelectorAll('button, a, [role="button"]')||[])].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.top>=-2&&r.top<50&&r.left<vw-1&&r.right>=0);
    for(const r of [...TB_CLUSTER.map(rectOf).filter(Boolean),...toolbar].sort((a,b)=>b.right-a.right)){if(r.right>=L-14&&r.left<L){L=r.left;found=true;ref=r;}}
    if(!found)return null;
    clearTitlebarCorner(['window-controls-reserve','custom-window-controls',...TB_CLUSTER]);
    watchTitlebar();
    const sp=rectOf('side-panel-drag-spacer',true);
    const free=sp&&sp.left<L&&sp.right<=L+2?sp.left:Math.max(Math.round(vw*.45),L-520);
    return {left:L,free,top:ref.top,height:ref.height};
  }
  let tbObserver=null,tbStripObserver=null,tbStrip=null;const tbWatched=new Set();
  const tbSchedule=()=>{if(!tbRaf)tbRaf=requestAnimationFrame(()=>{tbRaf=0;if(alive&&!suspended)positionTrigger();});};
  // Re-fit when the title bar changes without a window resize: the main pane's title row resizes when the side panel opens,
  // closes or is dragged, and the side panel's tab strip gains or loses tabs. Only these small rows are watched.
  function watchTitlebar(){
    const spacer=document.querySelector('[data-testid="side-panel-drag-spacer"]'),tools=document.querySelector('[data-testid="pane-titlebar-toolbar"]');
    const strip=spacer?.parentElement||null;
    if(strip!==tbStrip&&typeof MutationObserver==='function'){
      tbStripObserver?.disconnect();tbStrip=strip;
      if(strip){tbStripObserver=tbStripObserver||new MutationObserver(tbSchedule);tbStripObserver.observe(strip,{childList:true,subtree:true});}
    }
    if(typeof ResizeObserver!=='function')return;
    for(const old of tbWatched)if(!old.isConnected){tbObserver?.unobserve(old);tbWatched.delete(old);}
    for(const el of [spacer,strip,tools,tools?.parentElement]){
      if(!el||tbWatched.has(el))continue;
      tbObserver=tbObserver||new ResizeObserver(tbSchedule);
      tbObserver.observe(el);tbWatched.add(el);
    }
  }
  let tbRaf=0;
  function setFit(level){if(host&&host.getAttribute('data-fit')!==level){if(level)host.setAttribute('data-fit',level);else host.removeAttribute('data-fit');}}
  function positionTrigger(){
    if(!shadow)return;
    const trigger=shadow.querySelector('.trigger');
    if(!trigger)return;
    const slot=titlebarSlot();
    if(slot){
      const vw=window.innerWidth||1200,chip=shadow.querySelector('.quota'),list=shadow.querySelector('.quota-list');
      trigger.style.right=Math.round(vw-slot.left+6)+'px';
      const top=Math.round(slot.top+(slot.height-25)/2);trigger.style.top=Math.max(0,top)+'px';
      const levels=['','compact','tight'];
      for(let i=Math.max(0,levels.indexOf(host.getAttribute('data-fit')||'')-1);i<levels.length;i++){
        setFit(levels[i]);
        const t=trigger.getBoundingClientRect();
        let leftmost=t.left;
        if(chip&&!chip.hidden&&levels[i]!=='tight'){chip.style.top=Math.round(t.top)+'px';chip.style.right=Math.round(vw-t.left+4)+'px';leftmost=chip.getBoundingClientRect().left;}
        if(leftmost>=slot.free+4)break;
      }
      if(chip&&!chip.hidden&&host.getAttribute('data-fit')!=='tight'){
        const c=chip.getBoundingClientRect(),listW=Math.max(list.getBoundingClientRect?.().width||0,300);
        list.style.top=Math.round(c.bottom+6)+'px';list.style.right=Math.min(Math.max(8,Math.round(vw-c.right)),Math.max(8,Math.round(vw-Math.min(listW,vw-16)-8)))+'px';
      }
      triggerAnchor=null;
      return;
    }
    setFit('');
    let anchor=triggerAnchor?.isConnected&&/Open\s+IDE/i.test(triggerAnchor.textContent||'')&&(triggerAnchor.textContent||'').trim().length<30?triggerAnchor:null,r=null;
    if(anchor){
      r=anchor.getBoundingClientRect();
      if(!(r.top>=0&&r.top<60&&r.left>50&&r.width>10&&r.height>10)){anchor=null;r=null;}
    }
    if(!anchor){
      const topBar=document.querySelector('.agy-shell > .shrink-0');
      const findIn=(root,sel)=>{
        for(const el of root.querySelectorAll(sel)){
          const txt=el.textContent||'';
          if(/Open\s+IDE/i.test(txt)&&txt.trim().length<30){
            const er=el.getBoundingClientRect();
            if(er.top>=0&&er.top<60&&er.left>50&&er.width>10&&er.height>10)return el.closest('button, a, [role="button"]')||el;
          }
        }
        return null;
      };
      anchor=(outerTopBar?findIn(outerTopBar,'button, a, [role="button"]'):null)||(topBar?findIn(topBar,'button, a, [role="button"]'):null)||findIn(document,'button, a, [role="button"]')||(outerTopBar?findIn(outerTopBar,'div'):null)||(topBar?findIn(topBar,'div'):null);
      triggerAnchor=anchor;
    }
    if(anchor){
      r=r||anchor.getBoundingClientRect();
      trigger.style.right=Math.round(window.innerWidth-r.left+8)+'px';
      const targetTop=Math.round(r.top+(r.height-25)/2);
      if(targetTop>=0&&targetTop<40)trigger.style.top=targetTop+'px';
    }else{
      trigger.style.right=isMac?'200px':'155px';
      const or=outerTopBar?.getBoundingClientRect?.();
      trigger.style.top=(or&&or.height>=20&&or.height<=64)?Math.max(2,Math.round(or.top+(or.height-25)/2))+'px':'5px';
    }
    const chip=shadow.querySelector('.quota'),list=shadow.querySelector('.quota-list');
    if(chip&&!chip.hidden){
      const vw=window.innerWidth||1200,r=trigger.getBoundingClientRect();chip.style.top=Math.round(r.top)+'px';chip.style.right=Math.round(vw-r.left+4)+'px';
      const c=chip.getBoundingClientRect(),listW=Math.max(list.getBoundingClientRect?.().width||0,300);
      list.style.top=Math.round(c.bottom+6)+'px';list.style.right=Math.min(Math.max(8,Math.round(vw-c.right)),Math.max(8,Math.round(vw-Math.min(listW,vw-16)-8)))+'px';
    }
  }
  function syncLayout(skipRender=false,preBounds=null,preOuterTop=undefined){
    const target=shell||sheet;
    let bounds=preBounds,outerTop=preOuterTop;
    if(target&&target.isConnected){
      if(!bounds)bounds=target.getBoundingClientRect();
      if(outerTop===undefined)outerTop=syncTopBar(target,bounds,skipRender);
      syncNewChatBtn();syncRightToggleBtn();
    }
    positionTrigger();
    syncBrowserHole(bounds);
    if(!host||!bounds)return;
    const sheetEl=document.querySelector('.agy-sheet')||target;
    const composerElement=sheetEl.querySelector('.surface-composer'),composer=composerElement?.getBoundingClientRect();
    const composerGroup=composerElement?.closest('[style*="--max-conversation-width"]')?.getBoundingClientRect();
    // The artwork keeps the live text column and titlebar calm, whatever the window width.
    const column=composerGroup?.width?composerGroup:composer;
    const topBar=document.querySelector('.agy-shell > .shrink-0');
    const topBarRect=topBar?.getBoundingClientRect();
    const outerRect=outerTop?.getBoundingClientRect();
    const hasInnerTop=topBarRect&&topBarRect.height>0&&topBarRect.height<=64&&topBarRect.top<=bounds.top+8;
    const topHeight=canvasFull?Math.round(Math.max(outerRect?.bottom||0,hasInnerTop?topBarRect.bottom:0)||bounds.top||38):Math.round((hasInnerTop?topBarRect.height:0)||38);
    const originX=canvasFull?0:bounds.left;
    const next=column?.width?{l:Math.round(column.left-originX),r:Math.round(column.right-originX),t:topHeight}:{l:-1,r:-1,t:topHeight};
    if(next?.l!==calmBox?.l||next?.r!==calmBox?.r||next?.t!==calmBox?.t){calmBox=next;if(!skipRender)render();}
    // The picker is a sidebar docked to the right, just under the titlebar.
    shadow.querySelector('.panel').style.top=(topHeight+6)+'px';
  }
  function setMode(t,off){
    for(const e of modeNodes.keys())if(!e.isConnected)modeNodes.delete(e);
    needsModeSync=false;
    const names=['dark','light','dark-theme','light-theme','theme-dark','theme-light'];
    if(off){for(const [e,old]of modeNodes){if(e.isConnected){e.classList.remove(...names);e.classList.add(...old);}}modeNodes.clear();return;}
    const rootEl=document.getElementById('root');
    const extra=[document.documentElement,rootEl].filter(e=>e&&names.some(c=>e.classList.contains(c)));
    const nodes=[document.body,...extra,...document.querySelectorAll('#root .dark,#root .light')];
    for(const e of nodes){if(!modeNodes.has(e))modeNodes.set(e,names.filter(c=>e.classList.contains(c)));e.classList.remove(...names);e.classList.add(t.light?'light':'dark');if(e===document.body)e.classList.add(t.light?'light-theme':'dark-theme',t.light?'theme-light':'theme-dark');}
  }
  function hostIsLight(){
    if(shell?.closest?.('.light'))return true;
    const hasLight=!!document.querySelector('#root .light'),hasDark=!!document.querySelector('#root .dark');
    if(hasLight&&!hasDark)return true;
    if(hasDark&&!hasLight)return false;
    const bg=getComputedStyle(shell||document.body).getPropertyValue('--background').trim();
    const m=bg.match(/^#([0-9a-f]{3,8})$/i);
    if(m){let h=m[1];if(h.length===3)h=h.replace(/./g,c=>c+c);if(h.length>=6){const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return (0.299*r+0.587*g+0.114*b)>128;}}
    const rgb=bg.match(/rgb\w*\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
    if(rgb)return (0.299*rgb[1]+0.587*rgb[2]+0.114*rgb[3])>128;
    return false;
  }
  function hostPalette(off,t){
    if(!off)return t;
    return hostIsLight()?{panel:'#ffffff',card:'#f4f4f5',fg:'#18181b',muted:'#52525b',border:'#d4d4d8',accent:'#2563eb'}:{panel:'#18181b',card:'#27272a',fg:'#f4f4f5',muted:'#a1a1aa',border:'#3f3f46',accent:'#60a5fa'};
  }
  function sampleChrome(){
    const el=document.querySelector('.agy-shell');
    if(!el||originalChromeCaptured)return;
    const c=getComputedStyle(el),light=hostIsLight();
    originalChrome={color:c.getPropertyValue('--background').trim()||(light?'#ffffff':'#101010'),symbolColor:c.getPropertyValue('--foreground').trim()||(light?'#1f2328':'#cccccc')};
    originalChromeCaptured=true;
  }
  function appearance(t,off){
    const full=!off&&prefs.recolor;
    setMode(t,!full);
    const viewerReset=`
      body[data-aw-theme] .surface-composer,body[data-aw-theme] iframe,body[data-aw-theme] embed,body[data-aw-theme] object,body[data-aw-theme] .pdfViewer,body[data-aw-theme] .textLayer,body[data-aw-theme] [class*="pdf" i],body[data-aw-theme] [class*="pdf" i] *,body[data-aw-theme] .monaco-editor,body[data-aw-theme] .monaco-editor *,body[data-aw-theme] [class*="artifact" i],body[data-aw-theme] [class*="artifact" i] *,body[data-aw-theme] .markdown-body,body[data-aw-theme] .prose{text-shadow:none!important}
      body[data-aw-theme] iframe,body[data-aw-theme] embed,body[data-aw-theme] object,body[data-aw-theme] .pdfViewer,body[data-aw-theme] [class*="pdf" i]{isolation:isolate;color:initial}
      body[data-aw-theme] [class*="artifact" i]{isolation:isolate}
    `;
    const topBarReset=`
      html[data-aw-theme]{background:${t.chrome}!important;background-color:${t.chrome}!important}
      html[data-aw-theme][data-aw-browser-hole]{background:transparent!important;background-color:transparent!important}
      body[data-aw-theme] [data-side-panel-body][data-aw-has-hole]{background:transparent!important;background-color:transparent!important}
      body[data-aw-theme] [data-browser-hole]:not([data-browser-hole="false"]):not([data-browser-hole=""]){background:transparent!important;background-color:transparent!important}
      body[data-aw-theme]{background:transparent!important;background-color:transparent!important}
      body[data-aw-theme] #root,body[data-aw-theme] [data-aw-shell-wrap]{background:transparent!important;background-color:transparent!important}
      body[data-aw-theme] [data-aw-topbar]:not([data-aw-fixed]){position:relative!important}
      body[data-aw-theme] [data-aw-topbar]{z-index:30!important;background:none!important;background-color:color-mix(in srgb,${t.chrome} 30%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-bottom:0!important;border-color:transparent!important;color:${t.fg}!important}
      body[data-aw-theme] [data-aw-tbclear]{background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important}
      body[data-aw-theme] [data-aw-topbar-inner]{background:none!important;background-color:transparent!important;background-image:none!important;border-bottom:0!important;border-color:transparent!important;color:${t.fg}!important}
      body[data-aw-theme] [data-aw-topbar] button,body[data-aw-theme] [data-aw-topbar] [role="button"]{color:${t.fg}!important}
      body[data-aw-theme] [data-aw-topbar] button:not(:hover),body[data-aw-theme] [data-aw-topbar] [role="button"]:not(:hover){background:transparent!important;background-color:transparent!important;background-image:none!important}
      body[data-aw-theme] [data-aw-new-chat]{background:none!important;background-color:color-mix(in srgb,${t.card} 68%,transparent)!important;border-color:color-mix(in srgb,${t.border} 55%,transparent)!important;color:${t.fg}!important}
      body[data-aw-theme] [data-aw-new-chat]:hover{background:none!important;background-color:color-mix(in srgb,${t.accent} 20%,${t.card})!important;border-color:color-mix(in srgb,${t.accent} 45%,${t.border})!important}
      body[data-aw-theme] [data-aw-right-toggle-wrap]{background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important}
      body[data-aw-theme] [data-aw-right-toggle]:not(:hover){background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important}
      body[data-aw-theme] [data-aw-right-toggle]:hover{background-color:color-mix(in srgb,${t.fg} 12%,transparent)!important}
    `;
    if(off){clearChromeTags();delete document.documentElement.dataset.awTheme;delete document.body.dataset.awTheme;delete document.body.dataset.awMode;style.textContent='';host.style.colorScheme=hostIsLight()?'light':'dark';}
    else if(!full){
      document.documentElement.dataset.awTheme=t.id;document.body.dataset.awTheme=t.id;delete document.body.dataset.awMode;host.style.colorScheme=t.light?'light':'dark';
      style.textContent=`
        ${topBarReset}
        body[data-aw-theme] .agy-shell{position:relative!important;isolation:isolate!important;background:transparent!important;--max-conversation-width:min(60rem,50vw)!important}
        @media(max-width:900px){body[data-aw-theme] .agy-shell{--max-conversation-width:100%!important}}
        body[data-aw-theme] .agy-inset-shell{background:transparent!important;background-color:transparent!important}
        body[data-aw-theme] .agy-sheet{isolation:isolate;background:transparent!important;background-color:transparent!important;color:${t.fg};text-shadow:0 1px 4px ${t.light?t.floor:t.sky}}
        body[data-aw-theme] .bg-sidebar{background:transparent!important;background-color:transparent!important}
        body[data-aw-theme] .bg-sidebar.sticky,body[data-aw-theme] .bg-sidebar [class*="sticky"],body[data-aw-theme] [aria-label="Sidebar"] [class*="sticky"]{background-color:color-mix(in srgb,${t.panel} 97%,transparent)!important;z-index:20!important}
        body[data-aw-theme] .agy-inset-shell > div:first-child > div:first-child,body[data-aw-theme] [aria-label="Sidebar"],body[data-aw-theme] nav.bg-sidebar{background-color:color-mix(in srgb,${t.chrome} 30%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-right:1px solid color-mix(in srgb,${t.border} 30%,rgba(255,255,255,0.08))!important}
        body[data-aw-theme] .agy-shell > .shrink-0{position:relative!important;z-index:30!important;background-color:color-mix(in srgb,${t.chrome} 30%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-bottom:0!important}
        body[data-aw-theme] .agy-user-bubble{color:var(--foreground);text-shadow:none}
        body[data-aw-theme] .agy-sidebar-row{--row-bg:transparent!important}
        body[data-aw-theme] .agy-sidebar-row:hover:not(.bg-sidebar-secondary){background-color:color-mix(in srgb,${t.fg} 7%,transparent)!important}
        body[data-aw-theme] .agy-sidebar-row.bg-sidebar-secondary,body[data-aw-theme] .agy-sidebar-row[data-active="true"],body[data-aw-theme] .agy-sidebar-row[data-selected="true"],body[data-aw-theme] .agy-sidebar-row[aria-current="page"]{background-color:color-mix(in srgb,${t.accent} 20%,${t.panel})!important;border:1px solid color-mix(in srgb,${t.accent} 35%,transparent)!important;box-shadow:0 2px 10px rgba(0,0,0,0.2)!important}
        body[data-aw-theme] :is(.agy-sidebar-row,[data-testid="conversation-row-history"]) .agy-row-actions::before{display:none!important;background:transparent!important}
        body[data-aw-theme] :is(.agy-sidebar-row,[data-testid="conversation-row-history"]) .agy-row-actions{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;right:6px!important;gap:2px!important}
        body[data-aw-theme] .agy-row-actions button{border-radius:6px!important;background:transparent!important;transition:background .12s ease,color .12s ease}
        body[data-aw-theme] .agy-row-actions button:hover{background:color-mix(in srgb,${t.fg} 14%,transparent)!important;color:${t.fg}!important}
        body[data-aw-theme] .agy-sidebar-row:hover > div:nth-child(2),body[data-aw-theme] .agy-sidebar-row.bg-sidebar-secondary > div:nth-child(2),body[data-aw-theme] .agy-sidebar-row[data-active="true"] > div:nth-child(2){padding-right:76px!important;transition:padding-right .15s ease-out}
        body[data-aw-theme] .surface-opaque,body[data-aw-theme] .border-menu-border,body[data-aw-theme] [role="menu"],body[data-aw-theme] [data-radix-menu-content]{background-color:color-mix(in srgb,${t.panel} 90%,transparent)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;border:1px solid color-mix(in srgb,${t.border} 45%,transparent)!important;box-shadow:0 12px 36px rgba(0,0,0,0.45)!important;border-radius:8px!important}
        body[data-aw-theme] .agy-sheet [class*="pt-[30vh]"]{padding-top:0!important;justify-content:flex-end!important;padding-bottom:24px!important}
        body[data-aw-theme] .surface-composer{background:color-mix(in srgb,${t.border} 35%,transparent)!important;border:1px solid color-mix(in srgb,${t.border} 50%,transparent)!important;box-shadow:0 10px 32px rgba(0,0,0,0.25),0 0 0 1px color-mix(in srgb,${t.accent} 20%,transparent)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important;color:var(--foreground);text-shadow:none}
        body[data-aw-theme] .surface-composer-card{background:color-mix(in srgb,${t.card} 85%,transparent)!important;box-shadow:none!important}
        body[data-aw-theme] .md-sticky-message-bleed,body[data-aw-theme] .md-sticky-message-bleed::before,body[data-aw-theme] .md-sticky-message-bleed::after{background:transparent!important}
        body[data-aw-theme] .agy-sheet [class*=bottom-0][class*=pointer-events-none]{background-image:none!important}
        body[data-aw-theme] .agy-sheet[data-sheet-inset] [data-main-content-body]{background-color:transparent!important}
        body[data-aw-theme] .agy-inset-shell [data-side-panel-body]{background-color:color-mix(in srgb,${t.panel} 76%,transparent)!important;border-left:1px solid color-mix(in srgb,${t.border} 35%,rgba(255,255,255,0.1))!important}
        ${viewerReset}
      `;
    }else{
      document.documentElement.dataset.awTheme=t.id;document.body.dataset.awTheme=t.id;document.body.dataset.awMode=t.light?'light':'dark';host.style.colorScheme=t.light?'light':'dark';
      const tokens={secondary:`color-mix(in srgb,${t.accent} ${t.light?'18':'22'}%,${t.panel})`,background:t.chrome,foreground:t.fg,'secondary-foreground':t.muted,'muted-foreground':t.muted,muted:t.card,card:t.card,'card-border':t.border,border:t.border,sidebar:t.chrome,'sidebar-muted':t.card,'sidebar-secondary':t.panel,'sidebar-accent':t.card,'sidebar-accent-foreground':t.fg,'sidebar-border':t.border,primary:t.accent,'primary-foreground':t.fg,'cta-foreground':t.light?'#ffffff':t.sky,popover:t.panel,'popover-foreground':t.fg,accent:t.card,'accent-foreground':t.fg,input:t.border,ring:t.accent,surface:t.chrome,'surface-base':t.chrome,'surface-elevated':t.panel,'surface-1':t.panel,'surface-2':t.card,'surface-3':t.card,'surface-hover':`color-mix(in srgb,${t.fg} 8%,transparent)`,'surface-active':`color-mix(in srgb,${t.accent} 18%,${t.panel})`};
      const declarations=Object.entries(tokens).flatMap(([k,v])=>[`--${k}:${v}!important`,`--color-${k}:${v}!important`]).join(';');
      const editor=`--editor-code-block-background:${t.panel}!important;--code-foreground:${t.light?'#875632':'#e7c59e'}!important;--editor-selection-background:${t.light?'#538da52e':'#9fbae133'}!important;--color-selection-background:${t.light?'#538da52e':'#9fbae133'}!important;--glass-border:${t.border}!important;--glass:color-mix(in srgb,${t.light?t.panel:t.card} 82%,transparent)!important;--glass-highlight:${t.light?'rgb(255 255 255 / .7)':'rgb(255 255 255 / .06)'}!important;--focus-ring-color:${t.accent}!important;--editor-line-number-foreground:${t.muted}!important;--color-editorLineNumber-foreground:${t.muted}!important;--titlebar-background:transparent!important;--titlebar-foreground:${t.fg}!important;--vscode-titleBar-activeBackground:transparent!important;--vscode-titleBar-activeForeground:${t.fg}!important;--vscode-titleBar-inactiveBackground:transparent!important;--vscode-titleBar-inactiveForeground:${t.muted}!important;`;
      style.textContent=`
        body[data-aw-theme],body[data-aw-theme] #root,body[data-aw-theme] #root .dark,body[data-aw-theme] #root .light,body[data-aw-theme] .agy-shell{${declarations};${editor}color-scheme:${t.light?'light':'dark'};color:${t.fg}}
        ${topBarReset}
        body[data-aw-theme] .agy-shell{position:relative!important;isolation:isolate!important;background:transparent!important;--max-conversation-width:min(60rem,50vw)!important}
        body[data-aw-theme] .agy-inset-shell{background:transparent!important;background-color:transparent!important}
        body[data-aw-theme] .agy-sheet{isolation:isolate;background:transparent!important;background-color:transparent!important}
        body[data-aw-theme] .bg-sidebar{background:transparent!important;background-color:transparent!important}
        body[data-aw-theme] .bg-sidebar.sticky,body[data-aw-theme] .bg-sidebar [class*="sticky"],body[data-aw-theme] [aria-label="Sidebar"] [class*="sticky"]{background-color:color-mix(in srgb,${t.panel} 97%,transparent)!important;z-index:20!important}
        body[data-aw-theme] .agy-inset-shell > div:first-child > div:first-child,body[data-aw-theme] [aria-label="Sidebar"],body[data-aw-theme] nav.bg-sidebar{background-color:color-mix(in srgb,${t.chrome} 30%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-right:1px solid color-mix(in srgb,${t.border} 30%,rgba(255,255,255,0.08))!important}
        body[data-aw-theme] .agy-shell > .shrink-0{position:relative!important;z-index:30!important;background-color:color-mix(in srgb,${t.chrome} 30%,transparent)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;border-bottom:0!important}
        body[data-aw-theme] .agy-sidebar-row{--row-bg:transparent!important}
        body[data-aw-theme] .agy-sidebar-row:hover:not(.bg-sidebar-secondary){background-color:color-mix(in srgb,${t.fg} 7%,transparent)!important}
        body[data-aw-theme] .agy-sidebar-row.bg-sidebar-secondary,body[data-aw-theme] .agy-sidebar-row[data-active="true"],body[data-aw-theme] .agy-sidebar-row[data-selected="true"],body[data-aw-theme] .agy-sidebar-row[aria-current="page"]{background-color:color-mix(in srgb,${t.accent} 20%,${t.panel})!important;border:1px solid color-mix(in srgb,${t.accent} 35%,transparent)!important;box-shadow:0 2px 10px rgba(0,0,0,0.2)!important}
        body[data-aw-theme] :is(.agy-sidebar-row,[data-testid="conversation-row-history"]) .agy-row-actions::before{display:none!important;background:transparent!important}
        body[data-aw-theme] :is(.agy-sidebar-row,[data-testid="conversation-row-history"]) .agy-row-actions{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;right:6px!important;gap:2px!important}
        body[data-aw-theme] .agy-row-actions button{border-radius:6px!important;background:transparent!important;transition:background .12s ease,color .12s ease}
        body[data-aw-theme] .agy-row-actions button:hover{background:color-mix(in srgb,${t.fg} 14%,transparent)!important;color:${t.fg}!important}
        body[data-aw-theme] .agy-sidebar-row:hover > div:nth-child(2),body[data-aw-theme] .agy-sidebar-row.bg-sidebar-secondary > div:nth-child(2),body[data-aw-theme] .agy-sidebar-row[data-active="true"] > div:nth-child(2){padding-right:76px!important;transition:padding-right .15s ease-out}
        body[data-aw-theme] .surface-opaque,body[data-aw-theme] .border-menu-border,body[data-aw-theme] [role="menu"],body[data-aw-theme] [data-radix-menu-content]{background-color:color-mix(in srgb,${t.panel} 90%,transparent)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;border:1px solid color-mix(in srgb,${t.border} 45%,transparent)!important;box-shadow:0 12px 36px rgba(0,0,0,0.45)!important;border-radius:8px!important}
        body[data-aw-theme] .agy-sheet [class*="pt-[30vh]"]{padding-top:0!important;justify-content:flex-end!important;padding-bottom:24px!important}
        @media(max-width:900px){body[data-aw-theme] .agy-shell{--max-conversation-width:100%!important}}
        body[data-aw-theme] .agy-sheet{text-shadow:0 1px 4px ${t.light?t.floor:t.sky}}body[data-aw-theme] .surface-composer{text-shadow:none}body[data-aw-theme] .agy-user-bubble{color:var(--foreground);text-shadow:none}
        body[data-aw-theme] .md-sticky-message-bleed,body[data-aw-theme] .md-sticky-message-bleed::before,body[data-aw-theme] .md-sticky-message-bleed::after{background:transparent!important}
        body[data-aw-theme] .agy-sheet [class*=bottom-0][class*=pointer-events-none]{background-image:none!important}
        body[data-aw-theme] .agy-sheet[data-sheet-inset] [data-main-content-body]{background-color:transparent!important}
        body[data-aw-theme] .agy-inset-shell [data-side-panel-body]{background-color:color-mix(in srgb,${t.panel} 76%,transparent)!important;border-left:1px solid color-mix(in srgb,${t.border} 35%,rgba(255,255,255,0.1))!important}
        body[data-aw-theme] .surface-composer{background:color-mix(in srgb,${t.border} 35%,transparent)!important;border:1px solid color-mix(in srgb,${t.border} 50%,transparent)!important;box-shadow:0 10px 32px rgba(0,0,0,0.25),0 0 0 1px color-mix(in srgb,${t.accent} 20%,transparent)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important}
        body[data-aw-theme] .surface-composer-card{background:color-mix(in srgb,${t.card} 85%,transparent)!important;box-shadow:none!important}
        body[data-aw-theme] ::selection{background:${t.light?'#72b5d34d':'#a4bbe645'}}
        body[data-aw-theme] ::-webkit-scrollbar-thumb{background:color-mix(in srgb,${t.muted} 45%,transparent);border-radius:8px}body[data-aw-theme] input,body[data-aw-theme] textarea,body[data-aw-theme] [contenteditable=true]{caret-color:${t.fg}}
        body[data-aw-mode=light] pre,body[data-aw-mode=light] code{--syntax-string:#477148;--syntax-keyword:#795498;--syntax-comment:#627b72}
        ${viewerReset}
      `;
    }
    const ui=hostPalette(off,t);
    for(const k of ['panel','card','fg','muted','border','accent'])host.style.setProperty('--aw-'+k,ui[k]);
    try{const ff=getComputedStyle(shell||document.body).fontFamily;if(ff)host.style.setProperty('--aw-font',ff);}catch{}
    const colors=!off?{color:isWin?t.chrome:'#00000000',symbolColor:t.fg}:originalChrome;
    if(colors)windowAPI?.setTitleBarOverlay(colors)?.catch?.(()=>{});
  }
  function apply(){
    if(!shadow)return;
    const t=current(),off=prefs.theme==='off';
    if(!off&&shell?.isConnected)syncTopBar(shell,shell.getBoundingClientRect(),true);
    appearance(t,off);
    if(canvas)canvas.hidden=canvasHidden();
    syncCustomBackdrop();
    syncBrowserHole();
    shadow.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme)));
    const nowFavBtn=shadow.querySelector('.now-fav');if(nowFavBtn){const on=!off&&isFavorite(prefs.theme);nowFavBtn.hidden=off;nowFavBtn.setAttribute('aria-pressed',String(on));nowFavBtn.setAttribute('aria-label',on?'Remove current theme from favorites':'Favorite current theme');nowFavBtn.title=on?'Remove from favorites':'Favorite current theme';}
    const pause=shadow.querySelector('.pause');pause.textContent=prefs.paused?'Play':'Pause';pause.setAttribute('aria-pressed',String(prefs.paused));pause.disabled=off;
    const range=shadow.querySelector('input[type=range]'),glyphs=shadow.querySelector('.glyphs'),scale=shadow.querySelector('.scale'),recolor=shadow.querySelector('.recolor'),reactive=shadow.querySelector('.reactive');
    range.value=String(prefs.intensity);range.disabled=off;glyphs.value=prefs.glyphs;glyphs.disabled=off;scale.value=prefs.scale;scale.disabled=off;recolor.checked=prefs.recolor;recolor.disabled=off;reactive.checked=prefs.reactive;reactive.disabled=off;shadow.querySelector('.quota-pref').checked=prefs.quota;
    const sliderBox=shadow.querySelector('.model-slider-pref');if(sliderBox){sliderBox.checked=prefs.modelSlider;sliderBox.disabled=off;}
    const autoUpdBox=shadow.querySelector('.auto-update-pref');if(autoUpdBox)autoUpdBox.checked=prefs.autoUpdate;
    const sliderTheme=(off||!prefs.recolor)?{light:hostIsLight(),...hostPalette(true,t)}:t;
    window.__agyActiveTheme=sliderTheme;
    window.__agyModelSlider?.setTheme?.(sliderTheme);
    window.__agyModelSlider?.setEnabled?.(!off&&prefs.modelSlider);
    pushQuotaToSlider();
    shadow.querySelector('.value').textContent=prefs.intensity+'%';label();
    shadow.querySelector('.status').textContent=off?'Original appearance restored':`${t.name}, ${t.light?'light':'dark'} appearance`;
    render();syncLayout();schedule();
  }
  function mount(){
    const target=document.querySelector('.agy-shell')||document.querySelector('.agy-sheet');if(!target)return;host.style.visibility='visible';
    sheet=document.querySelector('.agy-sheet');
    const bounds=target.getBoundingClientRect();
    const outerTop=syncTopBar(target,bounds);
    const fullViewport=Boolean((outerTop||bounds.top>1)&&document.body);
    const desiredHost=fullViewport?document.body:target;
    if(shell!==target||!canvas?.isConnected||canvas.parentNode!==desiredHost||canvasFull!==fullViewport){
      resizeObserver?.disconnect();cancelAnimationFrame(resizeRaf);resizeRaf=0;canvas?.remove();
      shell=target;canvasFull=fullViewport;sampleChrome();
      canvas=make('canvas',{id:'agy-ascii-scene','aria-hidden':'true'});
      Object.assign(canvas.style,{position:fullViewport?'fixed':'absolute',inset:'0',width:'100%',height:'100%',zIndex:'-1',pointerEvents:'none',contain:'strict'});
      desiredHost.prepend(canvas);ctx=canvas.getContext('2d',{alpha:false});
      resizeObserver=new ResizeObserver(()=>{if(!resizeRaf)resizeRaf=requestAnimationFrame(()=>{resizeRaf=0;if(!alive)return;resize();syncLayout(true);render();});});
      resizeObserver.observe(shell);
      if(fullViewport&&document.body)resizeObserver.observe(document.body);
      resize();apply();
    }else{if(needsModeSync&&prefs.theme!=='off'&&prefs.recolor)setMode(current(),false);else needsModeSync=false;syncLayout(false,bounds,outerTop);}
  }
  function resize(){const target=shell||sheet;if(!target)return;const r=target.getBoundingClientRect(),w=canvasFull&&(window.innerWidth>0)?window.innerWidth:r.width,h=canvasFull&&(window.innerHeight>0)?window.innerHeight:(canvasFull?Math.max(r.bottom||0,r.height):r.height),maxDpr=window.__agyPerfProfile==='lite'?1:1.5,d=Math.min(devicePixelRatio||1,maxDpr);sceneWidth=w;sceneHeight=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);}
  function render(){if(ctx&&canvas&&!canvas.hidden){drawAsciiScene(ctx,sceneWidth,sceneHeight,current(),time,.35+.65*prefs.intensity/100,calmBox,{energy:Math.min(1,Math.max(energy,sliderSurge)),pulse,glyphs:prefs.glyphs,scale:prefs.scale});}}
  function stopPreviews(){cancelAnimationFrame(previewRaf);previewRaf=0;}
  function drawPreview(c,t){
    if(t.id==='custom'&&customMedia.url&&customMedia.el&&customMedia.mode==='picture'){
      const g=c.getContext('2d'),el=customMedia.el,isVid=customMedia.meta?.kind==='video';
      const sw=isVid?el.videoWidth:el.naturalWidth,sh=isVid?el.videoHeight:el.naturalHeight;
      if(g&&sw&&sh){
        const ta=c.width/c.height,sa=sw/sh;
        let sx=0,sy=0,cw=sw,ch=sh;
        if(sa>ta){cw=sh*ta;sx=(sw-cw)/2;}else{ch=sw/ta;sy=(sh-ch)/2;}
        try{g.drawImage(el,sx,sy,cw,ch,0,0,c.width,c.height);if(customMedia.dim>0){g.fillStyle=`rgba(0,0,0,${customMedia.dim/100})`;g.fillRect(0,0,c.width,c.height);}}catch{}
        c.dataset.previewKey=prefs.glyphs;return;
      }
    }
    drawAsciiScene(c.getContext('2d'),c.width,c.height,t,time,1,null,{glyphs:prefs.glyphs});c.dataset.previewKey=prefs.glyphs;
  }
  function previews(all=false){
    if(!shadow||!open)return;
    if(!all){if(prefs.theme==='off')return;const t=current(),c=shadow.querySelector(`[data-theme="${t.id}"] canvas`);if(c&&!c.parentNode.hidden)drawPreview(c,t);return;}
    stopPreviews();
    const queue=[];
    for(const t of themes){
      const c=shadow.querySelector(`[data-theme="${t.id}"] canvas`);
      if(!c||c.parentNode.hidden||c.dataset.previewKey===prefs.glyphs)continue;
      if(t.id===prefs.theme)drawPreview(c,t);else queue.push([c,t]);
    }
    if(!queue.length)return;
    let idx=0;
    const step=()=>{
      previewRaf=0;if(!alive||!open||document.hidden)return;
      for(let n=0;n<6&&idx<queue.length;){const [c,t]=queue[idx++];if(c.parentNode.hidden||c.dataset.previewKey===prefs.glyphs)continue;drawPreview(c,t);n++;}
      if(idx<queue.length)previewRaf=requestAnimationFrame(step);
    };
    previewRaf=requestAnimationFrame(step);
  }
  function schedule(){cancelAnimationFrame(raf);raf=0;last=performance.now();if(alive&&!suspended&&!document.hidden&&!canvasHidden()&&(!prefs.paused||pulse>0||sliderSurge>0))raf=requestAnimationFrame(tick);}
  function tick(now){
    if(!alive||suspended||canvasHidden()){raf=0;return;}
    if(now-last>=(window.__agyFrameGap?window.__agyFrameGap(energy+pulse+sliderSurge):33)){
      const dt=Math.min((now-last)/1000,.3);last=now;
      // Ease into and out of the working state so a quick tool call never makes the scene lurch.
      const target=prefs.reactive&&agents>0?1:0;energy+=(target-energy)*Math.min(1,dt*(target?1.2:.6));if(energy<.002)energy=0;
      pulse=Math.max(0,pulse-dt/1.8);
      sliderSurge=Math.max(0,sliderSurge-dt/2.2);
      const effEnergy=Math.min(1,Math.max(energy,sliderSurge));
      time+=dt*(1+.8*effEnergy);{const __f0=performance.now();render();window.__agyFrameCost?.(performance.now()-__f0);}
      if(open&&Math.floor(time*5)!==lastPreview){lastPreview=Math.floor(time*5);previews();}
    }
    if(!canvasHidden()&&(!prefs.paused||pulse>0||sliderSurge>0))raf=requestAnimationFrame(tick);else raf=0;
  }
  function reactSlider(opts={}){
    if(!alive||suspended||prefs.theme==='off'||reduced.matches)return;
    const p=Number(opts?.pulse)||0,s=Number(opts?.surge)||0;
    if(p>0)pulse=Math.max(pulse,Math.min(1,p));
    if(s>0)sliderSurge=Math.max(sliderSurge,Math.min(1,s));
    if(!raf)render();
    schedule();
  }
  function pauseActivity(keepAlive){
    if(keepAlive)suspended=true;else alive=false;
    syncCustomVideo();
    cancelAnimationFrame(raf);raf=0;cancelAnimationFrame(resizeRaf);resizeRaf=0;stopPreviews();
    clearTimeout(layoutTimer);layoutTimer=0;clearTimeout(updateToastTimer);updateToastTimer=0;clearInterval(quotaTimer);quotaTimer=0;
    clearQuotaWork();observer?.disconnect();resizeObserver?.disconnect();tbObserver?.disconnect();tbObserver=null;tbWatched.clear();tbStripObserver?.disconnect();tbStripObserver=null;tbStrip=null;cancelAnimationFrame(tbRaf);tbRaf=0;clearBrowserHole();
  }
  function resumeActivity(){
    suspended=false;
    observer?.observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
    if(shell?.isConnected){resizeObserver?.observe(shell);if(canvasFull&&document.body)resizeObserver?.observe(document.body);}else mount();
    if(!quotaTimer)quotaTimer=setInterval(loadQuota,60000);
    syncCustomVideo();
    render();syncLayout();schedule();loadQuota();
  }
  function dispose(){pauseActivity(false);unhookAgents?.();cleanups.forEach(f=>f());clearChromeTags();disposeCustomMedia();updateListeners.clear();delete globalThis.__agyCustomSample;delete window.__agyCustomBg;delete window.__agyWallpaperUpdates;delete window.__agyApplyPerfProfile;delete window.__agyActiveTheme;delete window.__agyActiveQuota;delete window.__agyRefreshQuota;delete window.__agyAsciiReact;window.__agyModelSlider?.dispose?.();setMode(current(),true);delete document.documentElement.dataset.awTheme;delete document.documentElement.dataset.awBrowserHole;delete document.body.dataset.awTheme;delete document.body.dataset.awMode;canvas?.remove();host?.remove();style?.remove();if(originalChrome)windowAPI?.setTitleBarOverlay(originalChrome)?.catch?.(()=>{});window.__agyAsciiInstalled=false;}
  async function start(){
    window.__agyAsciiDispose=dispose;
    window.__agyAsciiReact=reactSlider;
    window.__agyRefreshQuota=loadQuota;
    window.__agyWallpaperUpdates={
      available:()=>Boolean(native?.checkUpdate),
      get:()=>({...updateInfo}),
      refresh:refreshUpdateBar,
      check:()=>checkForModUpdates(false),
      apply:applyModUpdate,
      subscribe:fn=>{if(typeof fn!=='function')return()=>{};updateListeners.add(fn);return()=>updateListeners.delete(fn);}
    };
    window.__agyApplyPerfProfile=()=>{if(!alive||!canvas)return;resize();render();schedule();};
    listen(window,'pagehide',e=>{if(!e?.persisted)dispose();else pauseActivity(true);});
    listen(window,'pageshow',e=>{if(e?.persisted&&alive&&suspended)resumeActivity();});
    try{const data=native?await native.get():{[KEY]:localStorage.getItem(KEY)};if(data?.[KEY])prefs=validate(JSON.parse(data[KEY]));}catch{}
    if(!alive)return;
    shell=document.querySelector('.agy-shell');sampleChrome();
    style=make('style',{id:'agy-ascii-style'});document.head.append(style);build();mount();
    loadSavedMedia();
    refreshUpdateBar();
    native?.watcherStatus?.()?.then?.(st=>{if(st&&typeof st.supported==='boolean')autoReinstallSupported=st.supported;if(st&&typeof st.enabled==='boolean')autoReinstall=st.enabled;window.__agySettings?.refresh?.();})?.catch?.(()=>{});
    observer=new MutationObserver(records=>{
      if(!needsModeSync&&records){
        outer:for(let i=0;i<records.length;i++){
          const nodes=records[i].addedNodes;
          if(!nodes)continue;
          for(let j=0;j<nodes.length;j++){if(nodes[j].nodeType===1){needsModeSync=true;break outer;}}
        }
      }
      if(!layoutTimer)layoutTimer=setTimeout(()=>{layoutTimer=0;mount();},shell?.isConnected&&canvas?.isConnected?350:120);
    });observer.observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
    loadQuota();quotaTimer=setInterval(loadQuota,60000);
    listen(window,'resize',()=>{if(canvasFull){resize();syncLayout(true);render();}else syncLayout();});listen(document,'visibilitychange',()=>{syncCustomVideo();if(document.hidden)stopPreviews();else{render();syncLayout();loadQuota();if(open)previews(true);}schedule();});listen(reduced,'change',()=>{if(reduced.matches){prefs.paused=true;apply();save();}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
