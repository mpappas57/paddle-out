// Spot data, boards and scoring. Edit the two EDIT ME lists to tune picks.
/* ---- EDIT ME: boards. face = [too small, good from, good to, too big] in feet ---- */
const BOARDS=[
 {name:"Puddle Jumper 5'11\"",face:[1,1.8,3.2,5],why:'41L gets you going in small, weak surf'},
 {name:"Quiver Killer 6'1\"",face:[2,3,5.5,7.5],why:'your all-rounder for this size'},
 {name:"Hypto Krypto 6'2\"",face:[2.5,3.5,6.5,8.5],clean:.05,why:'good paddle and hold in clean, solid surf'},
 {name:"Custom twin pin 6'6\"",face:[3,4.5,7.5,9.5],clean:.12,types:['reef','point'],why:'pin and channels suit clean, lined-up walls'},
 {name:"Anvil 7'0\"",face:[.4,.8,1.8,3.2],why:'extra length and paddle keep small days fun'},
 {name:"Anvil 7'0\"",face:[6,7.5,11,14],why:'extra length and paddle to get in early on big days'}];
/* ---- EDIT ME: spots. face=compass direction the beach looks; swell=[from,to] degrees it accepts;
   tide=[best low,best high] ft; size=[min,good from,good to,max] face ft; q=wave quality 0-1; gain=size boost ---- */
const S=(name,area,lat,lon,type,face,swell,tide,size,q,x={})=>({name,area,lat,lon,type,face,swell,tide,size,q,gain:1,tz:9410230,...x});
const SPOTS=[
// Oregon border to San Francisco. Everything outside San Clemente to the border uses known public breaks with estimated settings.
S('South Beach (Crescent City)','Humboldt / Del Norte',41.738,-124.167,'beach',200,[180,300],[1,5],[1,2,6,8],.68,{tz:9419750}),
S('Trinidad State Beach','Humboldt / Del Norte',41.061,-124.151,'beach',250,[210,320],[1,5],[1.5,2.5,6,8],.66,{tz:9418767}),
S('Camel Rock','Humboldt / Del Norte',41.032,-124.121,'reef',250,[210,320],[1,5],[2,3,8,11],.8,{tz:9418767}),
S('Moonstone Beach','Humboldt / Del Norte',41.029,-124.112,'beach',240,[210,310],[1,5],[1,2,5,7],.64,{tz:9418767,runoff:1}),
S('Samoa / North Jetty','Humboldt / Del Norte',40.768,-124.236,'beach',285,[210,330],[1,5],[2,3.5,8,11],.78,{tz:9418767,heavy:7,note:'Cold, powerful and sharky, with strong rips.'}),
S('Shelter Cove','Mendocino / Lost Coast',40.024,-124.068,'point',190,[170,290],[1,4.5],[2,3,8,11],.78,{tz:9416841,note:'Remote, with a long mountain road in.'}),
S('Virgin Creek','Mendocino / Lost Coast',39.473,-123.805,'beach',275,[220,325],[1,4.5],[1.5,3,7,9],.74,{tz:9416841}),
S('Caspar','Mendocino / Lost Coast',39.361,-123.818,'beach',290,[250,325],[1,4.5],[1.5,2.5,6,8],.66,{tz:9416841}),
S('Big River (Mendocino)','Mendocino / Lost Coast',39.302,-123.795,'beach',265,[220,310],[1,4.5],[1.5,2.5,6,8],.64,{tz:9416841,runoff:1}),
S('Manchester State Beach','Mendocino / Lost Coast',38.980,-123.704,'beach',270,[210,325],[1,4.5],[2,3,7,9],.66,{tz:9416841,note:'Remote, sharky and often windy.'}),
S('Point Arena Cove','Mendocino / Lost Coast',38.914,-123.712,'reef',250,[220,310],[1,4.5],[3,4.5,10,14],.86,{tz:9416841,heavy:7,note:'Rock reefs either side of a cove, with a tight local crowd.'}),
S('Salmon Creek','Marin / Sonoma',38.3567,-123.0688,'beach',270,[210,325],[1,4.5],[1.5,3,7,10],.76,{tz:9415020,note:'Cold and sharky, with strong rips.'}),
S('Doran Beach','Marin / Sonoma',38.312,-123.040,'beach',180,[165,260],[1,4.5],[1,2,5,7],.56,{tz:9415020,gain:.75}),
S('Dillon Beach','Marin / Sonoma',38.250,-122.967,'beach',265,[220,310],[1,4.5],[1.5,2.5,6,8],.66,{tz:9415020,note:'Sharky, near the mouth of Tomales Bay.'}),
S('Bolinas Jetty','Marin / Sonoma',37.9085,-122.6862,'beach',180,[165,265],[1,4.5],[1,1.5,5,7],.68,{tz:9414290,gain:.8,runoff:1,note:'Soft, best on a longer board.'}),
S('Stinson Beach','Marin / Sonoma',37.8975,-122.6431,'beach',215,[180,280],[1,4.5],[1.5,2.5,6,8],.66,{tz:9414290,note:'Sharky, with rips when it is bigger.'}),
S('Rodeo Beach','Marin / Sonoma',37.831,-122.538,'beach',235,[195,295],[1,4.5],[1.5,2.5,7,9],.76,{tz:9414290,note:'Steep and shifty, with rocks at the south end.'}),
S('Fort Point','San Francisco / San Mateo',37.8104,-122.4773,'point',290,[245,290],[0,3.5],[2.5,4,8,11],.72,{tz:9414290,gain:.6,heavy:6,skip:1,note:'Rocks and strong Golden Gate currents. Go only with someone who knows it.'}),
S("Ocean Beach SF - Kelly's Cove",'San Francisco / San Mateo',37.777,-122.5126,'beach',268,[210,315],[1,4.5],[1.5,3,9,14],.84,{tz:9414290,heavy:8,note:'Strong currents and a hard paddle out.'}),
S('Ocean Beach SF - VFW','San Francisco / San Mateo',37.761,-122.5119,'beach',268,[210,315],[1,4.5],[2,3,12,18],.88,{tz:9414290,heavy:8,note:'Strong currents and a hard paddle out.'}),
S('Ocean Beach SF - Sloat','San Francisco / San Mateo',37.7331,-122.506,'beach',265,[210,315],[1,4.5],[2,3,12,18],.88,{tz:9414290,heavy:8,note:'Strong currents and a hard paddle out.'}),
S('Sharp Park','San Francisco / San Mateo',37.6363,-122.4955,'beach',265,[215,315],[1,4.5],[1.5,2.5,6,8],.62,{tz:9414131,note:'Heavy shorebreak and rips.'}),
S('Rockaway','San Francisco / San Mateo',37.6072,-122.4975,'beach',285,[230,315],[1,4.5],[2,3,8,11],.72,{tz:9414131,heavy:7,note:'Rocks on both sides.'}),
S('Linda Mar','San Francisco / San Mateo',37.5965,-122.5054,'beach',295,[235,320],[1,4.5],[1,2,5.5,7.5],.68,{tz:9414131,runoff:1}),
S('Pedro Point','San Francisco / San Mateo',37.5965,-122.5175,'reef',330,[275,325],[1,4],[5,7,14,20],.7,{tz:9414131,skip:1,heavy:8,note:'Only breaks on big swells, off a rocky headland.'}),
S('Montara','San Francisco / San Mateo',37.5488,-122.5145,'beach',265,[215,315],[1,4.5],[1.5,3,7,9],.76,{tz:9414131,heavy:6,note:'Steep and powerful, with strong rips.'}),
S('Mavericks','San Francisco / San Mateo',37.4948,-122.5009,'reef',265,[255,310],[1,5],[14,20,40,60],1,{tz:9414131,skip:1,heavy:8,gain:1.5,note:'Expert big-wave spot. Cold, sharky and dangerous.'}),
S('Half Moon Bay Jetty','San Francisco / San Mateo',37.501,-122.474,'beach',215,[180,285],[1,4.5],[1,2,6,8],.68,{tz:9414131}),
S('Francis Beach','San Francisco / San Mateo',37.467,-122.447,'beach',255,[210,305],[1,4.5],[1.5,2.5,6,8],.7,{tz:9414131,note:'Steep shorebreak and rips.'}),
S('Pescadero','San Francisco / San Mateo',37.265,-122.4135,'beach',265,[210,315],[1,4.5],[1.5,2.5,6,8],.64,{tz:9414131,runoff:1,note:'Often windy, with strong rips.'}),
S('Waddell Creek','Santa Cruz',37.094,-122.278,'beach',235,[195,310],[1,4.5],[1.5,2.5,7,9],.74,{tz:9413450,runoff:1,note:'Windy by midday, when kiters take over.'}),
S('Scott Creek','Santa Cruz',37.041,-122.230,'reef',245,[200,310],[0.5,4],[2,3,9,12],.82,{tz:9413450,runoff:1,note:'Sharky and exposed to wind.'}),
S('Davenport Landing','Santa Cruz',37.024,-122.216,'reef',235,[200,305],[0.5,4],[1.5,3,8,11],.76,{tz:9413450}),
S('Four Mile','Santa Cruz',36.965,-122.121,'point',200,[185,300],[0.5,4],[1.5,3,8,11],.84,{tz:9413450}),
S('Natural Bridges','Santa Cruz',36.950,-122.058,'reef',200,[185,295],[0,3],[2.5,4,9,12],.82,{tz:9413450,heavy:6,note:'Shallow rock shelf.'}),
S('Steamer Lane','Santa Cruz',36.9514,-122.0269,'point',160,[180,300],[0,3.5],[2,3.5,10,15],.96,{tz:9413450,heavy:8,note:'Crowded, with cliffs and rocks inside at high tide.'}),
S("Cowell's",'Santa Cruz',36.9608,-122.0252,'point',150,[180,285],[-1,2.5],[1,1.5,5,7],.72,{tz:9413450,gain:.65,note:'Soft and slow, best on a longer board.'}),
S('Twin Lakes','Santa Cruz',36.962,-121.999,'beach',180,[175,275],[1,4],[1.5,2.5,6,8],.64,{tz:9413450,gain:.8}),
S('26th Avenue','Santa Cruz',36.9595,-121.981,'beach',185,[180,275],[1,4],[1.5,2.5,6,8],.74,{tz:9413450,gain:.85}),
S('Pleasure Point - Sewer Peak','Santa Cruz',36.9554,-121.972,'reef',165,[180,285],[0.5,3.5],[2,3,8,11],.88,{tz:9413450,gain:.85}),
S('Pleasure Point - First Peak','Santa Cruz',36.9565,-121.9706,'point',155,[180,285],[0.5,3.5],[1.5,2.5,8,11],.9,{tz:9413450,gain:.85}),
S('The Hook','Santa Cruz',36.9595,-121.965,'reef',150,[180,280],[0.5,3.5],[1.5,2.5,7,9],.84,{tz:9413450,gain:.8}),
S('Capitola','Santa Cruz',36.9715,-121.9527,'beach',170,[180,265],[0,3],[1,2,5,7],.62,{tz:9413450,gain:.65}),
S('Manresa','Santa Cruz',36.930,-121.861,'beach',230,[195,290],[1,4.5],[1.5,2.5,6,8],.72,{tz:9413450}),
S('Moss Landing','Monterey / Big Sur',36.814,-121.792,'beach',270,[215,315],[1,4.5],[2,3,9,12],.86,{tz:9413450,heavy:7,note:'Powerful and sharky.'}),
S('Marina State Beach','Monterey / Big Sur',36.698,-121.811,'beach',285,[235,320],[1,4.5],[2,3,7,9],.7,{tz:9413450,heavy:6,note:'Heavy shorebreak, strong rips and sharks.'}),
S('Asilomar','Monterey / Big Sur',36.619,-121.942,'beach',285,[225,325],[1,4.5],[1.5,2.5,7,9],.76,{tz:9413450,note:'Rips and scattered rocks.'}),
S('Carmel Beach','Monterey / Big Sur',36.552,-121.931,'beach',260,[210,300],[1,4.5],[1.5,2.5,6,8],.7,{tz:9413450,note:'Heavy shorebreak.'}),
S('Andrew Molera','Monterey / Big Sur',36.281,-121.860,'point',215,[195,290],[1,4],[2,3,8,11],.74,{tz:9413450,runoff:1,note:'Long walk in, remote and often windy.'}),
S('Sand Dollar Beach','Monterey / Big Sur',35.921,-121.472,'beach',240,[195,310],[1,4.5],[1.5,3,7,9],.76,{tz:9413450,note:'Remote. Check that Highway 1 is open.'}),
S('San Simeon Pier','San Luis Obispo',35.641,-121.189,'beach',190,[180,270],[1,4.5],[1.5,2.5,6,8],.6,{tz:9412110,gain:.75}),
S('Pico Creek','San Luis Obispo',35.615,-121.150,'reef',225,[200,300],[1,4],[2,3,8,11],.76,{tz:9412110}),
S('Cayucos Pier','San Luis Obispo',35.4456,-120.9075,'beach',205,[190,290],[1,4.5],[1,2,6,8],.68,{tz:9412110}),
S('Morro Rock','San Luis Obispo',35.374,-120.869,'beach',270,[220,320],[1.5,4.5],[1.5,3,7,9],.82,{tz:9412110}),
S('Avila Beach','San Luis Obispo',35.179,-120.733,'beach',190,[180,255],[1,4.5],[1.5,2.5,5.5,7],.52,{tz:9412110,gain:.7}),
S('Pismo Beach','San Luis Obispo',35.138,-120.645,'beach',260,[210,300],[1,4],[1.5,2.5,6,8],.72,{tz:9412110}),
S('Grover Beach / Oceano','San Luis Obispo',35.121,-120.638,'beach',265,[210,310],[1,4.5],[1.5,2.5,6,8],.66,{tz:9412110}),
S('Jalama','Santa Barbara',34.510,-120.503,'beach',260,[200,320],[1,4],[2,3.5,8,11],.86,{tz:9412110,note:'Remote, sharky and often windy.'}),
S('Refugio','Santa Barbara',34.462,-120.070,'point',195,[245,290],[0.5,3.5],[1,2,6,8],.68,{tz:9411340,gain:.75}),
S('El Capitan','Santa Barbara',34.458,-120.024,'point',200,[248,290],[0,3],[2,3,8,11],.88,{tz:9411340,gain:.85,note:'Needs a solid west swell. Rocky.'}),
S('Sands / Coal Oil Point','Santa Barbara',34.407,-119.879,'reef',225,[235,290],[0.5,3.5],[1.5,2.5,7,9],.74,{tz:9411340}),
S('Campus Point','Santa Barbara',34.404,-119.843,'point',185,[240,285],[0.5,3.5],[1.5,2.5,6,8],.74,{tz:9411340,gain:.8}),
S('Leadbetter','Santa Barbara',34.4015,-119.6985,'point',165,[235,280],[0.5,3.5],[1,2,5,7],.64,{tz:9411340,gain:.7,note:'Soft, best on a longer board.'}),
S('Sandspit','Santa Barbara',34.4042,-119.6889,'point',130,[245,285],[0,3],[3.5,5,9,12],.86,{tz:9411340,gain:.7,heavy:6,note:'Rare, shallow and heavy next to the harbor breakwater. Needs a big west swell.'}),
S("Hammond's Reef",'Santa Barbara',34.416,-119.640,'reef',185,[240,285],[0.5,3.5],[1.5,2.5,7,9],.8,{tz:9411340,gain:.8}),
S('Rincon','Santa Barbara',34.372,-119.478,'point',200,[248,290],[0,3],[2,3,9,13],1,{tz:9411340,runoff:1}),
S('Mondos','Ventura',34.3345,-119.4095,'reef',205,[225,285],[1,4],[1,1.5,5,7],.62,{tz:9411340,gain:.75,note:'Soft and slow, best on a longer board.'}),
S('Pitas Point','Ventura',34.318,-119.388,'point',210,[235,290],[0.5,3.5],[1.5,2.5,7,10],.8,{tz:9411340}),
S('Emma Wood','Ventura',34.289,-119.334,'reef',215,[190,290],[0.5,3.5],[1.5,2.5,7,10],.78,{tz:9411340,note:'Cobblestone and rock bottom.'}),
S('C Street','Ventura',34.273,-119.302,'point',210,[180,290],[1,4],[1.5,2.5,8,11],.84,{tz:9411340}),
S('Oxnard Shores','Ventura',34.190,-119.2455,'beach',240,[190,295],[1,4.5],[1.5,2.5,6,8],.76,{tz:9411340}),
S('Silver Strand (Oxnard)','Ventura',34.153,-119.222,'beach',235,[185,295],[1,4],[2,3,8,11],.86,{tz:9411340,heavy:7,note:'Powerful, with a tight local crowd.'}),
S('Port Hueneme Pier','Ventura',34.141,-119.196,'beach',205,[170,275],[1,4.5],[1.5,2.5,6,8],.74,{tz:9411340}),
S('County Line','Malibu',34.051,-118.963,'point',215,[170,285],[1,4],[1.5,2.5,7,9],.8,{tz:9410840}),
S('Leo Carrillo','Malibu',34.0444,-118.9359,'point',190,[170,275],[1,4],[1.5,2.5,6,8],.74,{tz:9410840}),
S('Zuma','Malibu',34.0165,-118.8235,'beach',215,[170,285],[1.5,4.5],[1.5,2.5,6,8],.72,{tz:9410840,note:'Heavy shorebreak at higher tides.'}),
S('Malibu Third Point','Malibu',34.0325,-118.6835,'point',175,[155,225],[1,4],[1.5,3,8,11],.86,{tz:9410840,runoff:1}),
S('Malibu Second Point','Malibu',34.0333,-118.681,'point',172,[150,220],[1,4],[1.5,3,8,11],.86,{tz:9410840,runoff:1}),
S('Malibu First Point','Malibu',34.034,-118.679,'point',170,[150,215],[1,4],[1.5,2.5,7,9],.9,{tz:9410840}),
S('Big Rock (Malibu)','Malibu',34.0362,-118.608,'reef',180,[165,265],[1,4],[2,3,6,8],.66,{tz:9410840,note:'Rocky, with little beach at high tide.'}),
S('Topanga','Los Angeles',34.0375,-118.5829,'point',185,[170,275],[1,4],[1.5,2.5,7,9],.8,{tz:9410840,runoff:1,note:'Rocky entry.'}),
S('Sunset Point','Los Angeles',34.0375,-118.5575,'point',185,[165,275],[0.5,3.5],[1,2,6,8],.68,{tz:9410840,runoff:1,note:'Soft, best on a longer board.'}),
S('Will Rogers','Los Angeles',34.0345,-118.536,'beach',205,[165,275],[1.5,4.5],[1,2,5,7],.6,{tz:9410840,runoff:1}),
S('Bay Street','Los Angeles',34.0065,-118.4935,'beach',235,[180,285],[1.5,4.5],[1,2,5,7],.66,{tz:9410840,runoff:1}),
S('Venice Breakwater','Los Angeles',33.985,-118.4765,'beach',240,[180,290],[1,4.5],[1.5,2.5,6,8],.72,{tz:9410840}),
S('Dockweiler','Los Angeles',33.930,-118.4385,'beach',250,[190,300],[1.5,4.5],[1.5,2.5,6,8],.68,{tz:9410840}),
S('El Porto','Los Angeles',33.902,-118.424,'beach',255,[235,300],[1.5,4.5],[1.5,2.5,6,8],.75,{tz:9410840}),
S('Manhattan Beach Pier','Los Angeles',33.8838,-118.4145,'beach',250,[190,300],[1.5,4.5],[1.5,2.5,6,8],.72,{tz:9410840}),
S('Hermosa Pier','Los Angeles',33.8618,-118.4035,'beach',250,[190,300],[1.5,4.5],[1.5,2.5,6,8],.72,{tz:9410840}),
S('Redondo Breakwater','Los Angeles',33.852,-118.4025,'beach',260,[245,300],[1,4.5],[3,4.5,12,16],.84,{tz:9410840,heavy:8,note:'Needs a big west swell. Backwash and rocks near the breakwater.'}),
S('Burnout (Avenue I)','Los Angeles',33.819,-118.3915,'beach',260,[215,295],[1.5,4.5],[1.5,2.5,6,8],.7,{tz:9410840}),
S('Torrance Beach','Los Angeles',33.811,-118.3925,'beach',270,[225,300],[1.5,4.5],[1.5,2.5,6,8],.68,{tz:9410840}),
S('Rat Beach','Los Angeles',33.804,-118.395,'beach',290,[240,305],[1.5,4.5],[1,2,5,7],.62,{tz:9410840}),
S("Haggerty's",'Los Angeles',33.7993,-118.405,'reef',320,[260,305],[0.5,3.5],[2.5,4,9,12],.78,{tz:9410840,heavy:7,note:'Rocky, and needs a solid west or northwest swell.'}),
S('Indicator','Los Angeles',33.7838,-118.4240,'reef',285,[240,305],[0.5,3.5],[3,5,12,16],.78,{tz:9410840,skip:1,heavy:7,note:'Cliff access, rocks and a tight local crowd.'}),
S('Lunada Bay','Los Angeles',33.7705,-118.4255,'point',280,[250,305],[0.5,3.5],[4,6,14,20],.92,{tz:9410840,skip:1,heavy:8,note:'Big winter point with cliff access and a history of hostile locals.'}),
S('Seal Beach Pier','Newport / Huntington',33.7385,-118.1075,'beach',215,[165,265],[1,4.5],[1.5,2.5,6,8],.66,{tz:9410660,runoff:1}),
S('Sunset Beach','Newport / Huntington',33.7165,-118.074,'beach',220,[165,280],[1,4.5],[1.5,2.5,6,8],.66,{tz:9410660}),
S('Bolsa Chica','Newport / Huntington',33.690,-118.0475,'beach',220,[165,285],[1,4.5],[1,2,6,8],.68,{tz:9410660}),
S('Goldenwest','Newport / Huntington',33.6665,-118.019,'beach',215,[170,285],[1,4],[1.5,2.5,7,9],.78,{tz:9410660}),
S('Huntington Pier North','Newport / Huntington',33.6565,-118.0055,'beach',215,[170,285],[1,4],[1.5,2.5,7,9],.82,{tz:9410660}),
S('Huntington Pier South','Newport / Huntington',33.6535,-118.002,'beach',215,[170,285],[1,4],[1.5,2.5,7,9],.82,{tz:9410660}),
S('River Jetties','Newport / Huntington',33.629,-117.9585,'beach',215,[170,285],[1,4],[1.5,2.5,6,8],.78,{tz:9410660,runoff:1}),
S('Newport 56th St','Newport / Huntington',33.619,-117.941,'beach',215,[170,285],[1,4],[1.5,2.5,6,8],.82,{tz:9410660}),
S('Blackies (Newport Pier)','Newport / Huntington',33.609,-117.932,'beach',220,[225,290],[1,4.5],[1,2,6,8],.74,{tz:9410660}),
S('The Wedge','Newport / Huntington',33.593,-117.882,'beach',200,[155,215],[1,4],[3,5,12,18],.7,{tz:9410660,skip:1,heavy:5,note:'Dangerous shorebreak, mostly bodysurfed. Boards are restricted at times.'}),
S('Thalia Street','Dana Point / Laguna',33.5375,-117.7815,'reef',225,[170,280],[1,4],[1.5,2.5,6,8],.72,{tz:9410660}),
S('Brooks Street','Dana Point / Laguna',33.534,-117.7785,'reef',220,[165,240],[1,4],[2.5,4,9,12],.82,{tz:9410660,heavy:7,note:'Needs a solid south swell. Tight local crowd.'}),
S('Aliso Beach','Dana Point / Laguna',33.5098,-117.7535,'beach',225,[165,275],[1,4],[1.5,2.5,5,7],.56,{tz:9410660,heavy:4,runoff:1,note:'Heavy shorebreak, mostly skimboarded.'}),
S('Thousand Steps','Dana Point / Laguna',33.4975,-117.742,'beach',225,[165,275],[1,4],[1.5,2.5,5,7],.58,{tz:9410660,heavy:4,note:'Heavy shorebreak and a long staircase.'}),
S('Salt Creek','Dana Point / Laguna',33.476,-117.725,'beach',225,[170,265],[1.5,4.5],[1.5,3,7,10],.86,{tz:9410660}),
S('Strands','Dana Point / Laguna',33.471,-117.7205,'beach',225,[170,275],[1.5,4.5],[1.5,2.5,6,8],.72,{tz:9410660}),
S('Doheny','Dana Point / Laguna',33.460,-117.6855,'point',190,[160,225],[0.5,4],[1,1.5,5,7],.64,{tz:9410660,runoff:1,note:'Soft and slow, best on a longer board.'}),
// San Clemente to the border follows the spot list from the surfcheck watch app; swell, tide and size settings are estimates.
S('204s','San Clemente',33.4419,-117.6478,'beach',225,[170,285],[1.5,4],[1.5,2.5,5.5,7.5],.72),
S('North Beach','San Clemente',33.4315,-117.633,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.66),
S('Linda Lane','San Clemente',33.4226,-117.6235,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.7),
S('San Clemente Pier','San Clemente',33.419,-117.621,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.72),
S('T-Street','San Clemente',33.4159,-117.6178,'reef',225,[170,280],[1,4],[1.5,2.5,6,8],.82),
S('Lost Winds','San Clemente',33.4101,-117.6118,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.72),
S('Riviera','San Clemente',33.408,-117.6101,'beach',225,[170,280],[1.5,4.5],[1,2,5.5,7.5],.74),
S('Calafia','San Clemente',33.4051,-117.607,'beach',225,[170,280],[1.5,4.5],[1,2,5.5,7.5],.72),
S('San Clemente State','San Clemente',33.401,-117.604,'beach',225,[170,280],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Cottons','San Clemente',33.39,-117.599,'point',215,[170,265],[1,4.5],[2.5,4,10,13],.9),
S('Upper Trestles','San Clemente',33.3853,-117.5945,'point',220,[180,285],[1,4.5],[2,3,8,11],.92),
S('Lower Trestles','San Clemente',33.382,-117.59,'point',215,[170,265],[1,4.5],[2,3,8,11],1),
S('Middles','San Clemente',33.38,-117.586,'reef',215,[175,280],[1,4],[1.5,2.5,6,8],.8),
S('Churches','San Clemente',33.3792,-117.5798,'point',210,[170,275],[1,4],[1.5,2.5,7,9],.8),
S('San O - The Point','San Clemente',33.3757,-117.5708,'reef',215,[170,280],[0,3.5],[1,2,6,9],.68,{note:'Soft and slow, best on a longer board.'}),
S("San O - Old Man's",'San Clemente',33.3722,-117.5675,'reef',215,[170,280],[0,4],[1,2,5.5,8],.64,{note:'Soft and slow, best on a longer board.'}),
S('San O - Dogpatch','San Clemente',33.37,-117.5635,'reef',215,[170,280],[0,3.5],[1,1.5,5,7],.6,{note:'Soft and slow, best on a longer board.'}),
S('Oceanside Harbor','Oceanside / Carlsbad',33.204,-117.396,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.8),
S('Oceanside Pier North','Oceanside / Carlsbad',33.1945,-117.386,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.77),
S('Oceanside Pier South','Oceanside / Carlsbad',33.1915,-117.3845,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.77),
S('Tamarack','Oceanside / Carlsbad',33.1457,-117.3461,'beach',240,[185,295],[1.5,4.5],[1,2.5,6,8],.75),
S('Terramar','Oceanside / Carlsbad',33.129,-117.3365,'reef',245,[190,295],[0.5,3.5],[1.5,2.5,7,9],.78),
S('Ponto','Oceanside / Carlsbad',33.0844,-117.3123,'beach',250,[190,300],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Grandview','Encinitas / Cardiff',33.0791,-117.311,'beach',250,[190,300],[1,4],[1.5,2.5,6,8],.78),
S('Leucadia','Encinitas / Cardiff',33.0696,-117.3073,'beach',255,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Beacons','Encinitas / Cardiff',33.065,-117.306,'reef',255,[195,300],[1,4],[1.5,2.5,6,8],.8),
S('Stone Steps','Encinitas / Cardiff',33.0535,-117.3015,'reef',255,[195,300],[1,4],[1.5,2.5,6,8],.76,{note:'Little beach left at high tide.'}),
S('Moonlight Beach','Encinitas / Cardiff',33.0478,-117.298,'beach',255,[195,300],[1.5,4.5],[1,2,5,7],.7),
S('D Street','Encinitas / Cardiff',33.045,-117.2975,'beach',255,[195,300],[1,4],[1.5,2.5,6,8],.76),
S('Boneyards','Encinitas / Cardiff',33.0376,-117.2956,'reef',245,[200,295],[0,3],[2.5,4,8,11],.78,{note:'Rocky, long paddle.'}),
S("Swami's",'Encinitas / Cardiff',33.0344,-117.2932,'point',235,[200,295],[0,3],[2.5,4,9,13],.95),
S('Pipes','Encinitas / Cardiff',33.0262,-117.2885,'reef',250,[195,300],[0.5,3.5],[1.5,2.5,6,9],.78),
S('San Elijo','Encinitas / Cardiff',33.0215,-117.2865,'reef',250,[195,300],[0.5,3.5],[1.5,2.5,6,8],.75),
S('Suckouts','Encinitas / Cardiff',33.0165,-117.2845,'reef',255,[195,300],[1,4],[2,3,7,9],.8,{note:'Shallow and hollow.'}),
S('Cardiff Reef','Encinitas / Cardiff',33.014,-117.284,'reef',255,[195,300],[0,3.5],[1.5,2.5,7,10],.82,{runoff:1}),
S("George's",'Encinitas / Cardiff',33.0105,-117.2815,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.73),
S('Seaside Reef','Encinitas / Cardiff',33.0022,-117.2787,'reef',260,[200,300],[0.5,3.5],[2,3,7,9],.86),
S('Tabletops','Encinitas / Cardiff',32.9979,-117.2765,'reef',260,[200,300],[0,3],[2,3,7,9],.79),
S('Pillbox','Del Mar',32.9912,-117.2745,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Seascape Sur','Del Mar',32.9861,-117.2725,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.74),
S('Del Mar Rivermouth','Del Mar',32.9748,-117.27,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.78,{runoff:1}),
S('Del Mar 25th St','Del Mar',32.9694,-117.2693,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Del Mar 15th St','Del Mar',32.959,-117.27,'reef',260,[195,300],[1,4],[1.5,2.5,6,8],.78),
S('Del Mar 8th St','Del Mar',32.952,-117.267,'reef',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Torrey Pines','Del Mar',32.9315,-117.2621,'beach',265,[195,305],[1,4],[1.5,2.5,6,8],.76,{runoff:1}),
S("Black's",'La Jolla',32.889,-117.254,'beach',265,[195,310],[1,4.5],[2,4,9,13],1,{gain:1.2,heavy:7,note:'Powerful, with a long cliff hike down and back.'}),
S('Scripps Pier','La Jolla',32.866,-117.256,'beach',270,[195,310],[1,4],[1.5,2.5,6,8],.82),
S('La Jolla Shores','La Jolla',32.857,-117.258,'beach',285,[245,310],[1,4],[1,2,5,7],.7,{gain:.85}),
S('Rockpile','La Jolla',32.8512,-117.2735,'reef',320,[270,325],[1,4],[3,4.5,9,12],.72,{heavy:6,note:'Shallow rock reef that needs a solid northwest swell.'}),
S('Boomer Beach','La Jolla',32.8503,-117.2747,'reef',315,[265,325],[1,4],[3,4,8,11],.7,{skip:1,heavy:5,note:'A bodysurfing beach. Check the posted rules before bringing a board.'}),
S('Hospitals','La Jolla',32.8455,-117.279,'reef',285,[230,315],[1,4],[3,4,8,11],.78,{heavy:6,note:'Shallow rock reef.'}),
S('Horseshoe','La Jolla',32.8425,-117.281,'reef',280,[220,310],[1.5,4.5],[3,4,8,11],.84,{heavy:6,note:'Shallow, heavy reef with a local crowd.'}),
S('Marine Street','La Jolla',32.837,-117.2814,'beach',270,[195,310],[1,4],[1.5,2.5,5,7],.6,{heavy:4,note:'Heavy shorebreak, mostly bodysurfed.'}),
S('Windansea','La Jolla',32.830,-117.282,'reef',265,[190,310],[1,4],[2,3.5,8,11],.92,{heavy:7,note:'Shallow reef, heavy shorebreak and a tight local crowd.'}),
S('Big Rock','La Jolla',32.8275,-117.2815,'reef',265,[200,310],[1.5,4.5],[2.5,4,8,10],.86,{heavy:5,note:'Very shallow, hollow left over rock.'}),
S('Bird Rock','La Jolla',32.814,-117.275,'reef',250,[190,300],[1,4],[2,3,7,9],.86,{note:'Rocky entry and exit.'}),
S('PB Point','Pacific / Mission Beach',32.8066,-117.2689,'reef',240,[190,290],[0,3.5],[2,3,8,11],.76,{note:'Rocky entry and exit.'}),
S('Tourmaline','Pacific / Mission Beach',32.805,-117.263,'reef',240,[190,290],[0,3.5],[1,2,6,9],.66,{note:'Soft, best on a longer board.'}),
S('Crystal Pier','Pacific / Mission Beach',32.7961,-117.2575,'beach',262,[195,305],[1.5,4.5],[1,2,5,7],.7),
S('Pacific Beach','Pacific / Mission Beach',32.792,-117.257,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.68),
S('Pacific Beach Drive','Pacific / Mission Beach',32.7906,-117.2554,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.68),
S('Mission Beach','Pacific / Mission Beach',32.770,-117.254,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.7),
S('South Mission Jetty','Pacific / Mission Beach',32.7615,-117.2528,'beach',265,[195,310],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Ocean Beach','Point Loma',32.750,-117.254,'beach',275,[230,310],[1,4],[1.5,2.5,5.5,8],.7,{runoff:1}),
S('Cliffs - Luscombs','Point Loma',32.7215,-117.2568,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Sunset Cliffs','Point Loma',32.720,-117.258,'reef',255,[190,310],[0,3],[2,3.5,8,12],.9,{note:'Exits shrink at high tide. Pick yours before paddling out.'}),
S('Cliffs - Garbage','Point Loma',32.7178,-117.256,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Cliffs - Abs','Point Loma',32.715,-117.2555,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Cliffs - New Break','Point Loma',32.7105,-117.2562,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Long walk in. Exits shrink at high tide.'}),
S("Cliffs - Ralph's",'Point Loma',32.7065,-117.256,'reef',245,[180,300],[0,3],[2.5,4,9,13],.9,{note:'Long paddle or boat in, near a naval base.'}),
S('Zuniga Jetty','South Bay',32.6689,-117.2231,'beach',200,[165,270],[1,4],[2,3,8,11],.76,{skip:1,note:'Boat access, next to a naval base.'}),
S('Coronado Beach','South Bay',32.6832,-117.188,'beach',215,[165,275],[1.5,4.5],[1,2,6,8],.7,{sewage:1}),
S('Silver Strand','South Bay',32.6334,-117.143,'beach',245,[180,290],[1.5,4.5],[1.5,2.5,6,8],.7,{sewage:1}),
S('Imperial Beach Pier','South Bay',32.579,-117.1346,'beach',265,[185,300],[1.5,4.5],[1.5,2.5,6,8],.74,{skip:1,sewage:1}),
S('Tijuana Sloughs','South Bay',32.5565,-117.1325,'reef',260,[185,300],[1,4],[4,6,13,18],.8,{skip:1,sewage:1,heavy:8,note:'Remote big-wave spot, far offshore.'}),
S('Baja Malibu','Baja',32.4185,-117.098,'beach',250,[185,305],[1,4.5],[1.5,3,8,10],.86,{baja:1,note:'Hollow and powerful, inside a gated community.'}),
S('Rosarito Beach','Baja',32.3475,-117.065,'beach',245,[185,300],[1.5,4.5],[1,2,5.5,7.5],.64,{baja:1,runoff:1}),
S('Popotla','Baja',32.2815,-117.036,'beach',245,[185,300],[1,4.5],[1.5,2.5,6,8],.66,{baja:1}),
S('Calafia (Baja)','Baja',32.268,-117.0215,'reef',235,[185,300],[1,4],[1.5,3,7,10],.76,{baja:1,note:'Rocky entry.'}),
S('K-38','Baja',32.2582,-116.9815,'reef',210,[180,300],[1,4],[1.5,3,8,11],.9,{baja:1}),
S('K-39','Baja',32.2562,-116.975,'reef',210,[180,300],[1,4],[1.5,3,7,10],.78,{baja:1,note:'Rocky entry.'}),
S('Las Gaviotas','Baja',32.252,-116.963,'reef',210,[180,295],[1,4],[1.5,2.5,7,9],.78,{baja:1,note:'Inside a private community, so access is limited.'}),
S('La Fonda / K-58','Baja',32.120,-116.885,'beach',250,[185,305],[1,4],[1.5,3,8,11],.86,{baja:1,note:'Strong rips when it is big.'}),
S('La Misión','Baja',32.0896,-116.885,'beach',260,[190,305],[1,4.5],[1.5,2.5,6,8],.7,{baja:1,runoff:1}),
S('Salsipuedes','Baja',31.980,-116.790,'point',250,[210,305],[0,3.5],[2.5,4,10,14],.9,{baja:1,note:'Rocky entry and steep access.'}),
S('San Miguel','Baja',31.901,-116.730,'point',220,[235,295],[0,3],[2,3.5,9,13],.94,{baja:1,runoff:1,note:'Rocky entry.'}),
S('Stacks','Baja',31.900,-116.718,'reef',215,[205,295],[0.5,3.5],[2,3,8,11],.8,{baja:1,runoff:1,note:'Rocky reef.'}),
S("3 M's (Tres Emes)",'Baja',31.8955,-116.7115,'reef',220,[205,295],[0.5,3.5],[2,3,8,10],.8,{baja:1,runoff:1,note:'Rocky reef by the El Sauzal port. Watch the water quality.'}),
S('Todos Santos - Killers','Baja',31.8145,-116.807,'reef',310,[260,320],[1,5],[8,12,35,50],1,{baja:1,skip:1,heavy:8,gain:1.4,note:'Expert big-wave spot. Boat from Ensenada, which the drive time leaves out.'})];
const FIELDS={lat:['Home latitude',32.797],lon:['Home longitude',-117.25],wd:['Weekday max drive (min)',45],we:['Weekend max drive (min)',300],border:['Border crossing allowance (min)',90],leave:['Earliest departure (hour, 0-23)',4]};
// Live stations. Buoys correct swell size; wind stations correct the next few hours within 12 miles.
const BUOYS={'46225':['Torrey Pines',32.933,-117.391,'100'],'46258':['Mission Bay',32.749,-117.502,'220'],'46232':['Point Loma South',32.517,-117.425,'191'],'46224':['Oceanside',33.178,-117.472,'045'],'46277':['Green Beach',33.336,-117.659,'271'],'46253':['San Pedro South',33.576,-118.182,'213'],'46221':['Santa Monica Bay',33.86,-118.641,'028'],'46218':['Harvest',34.452,-120.78,'071'],'46215':['Diablo Canyon',35.204,-120.859,'076'],'46285':['Capistrano Beach',33.445,-117.68,'284'],'46268':['Topanga',34.022,-118.578,'103'],'46286':['Avila Beach',35.164,-120.737,'285'],'46236':['Monterey Bay',36.759,-121.95,'156'],'46237':['San Francisco Bar',37.788,-122.634,'142'],'46214':['Point Reyes',37.944,-123.466,'029'],'46244':['Humboldt',40.896,-124.358,'168']};
const WINDS={LJAC1:['Scripps Pier',32.867,-117.257,9410230],ICAC1:['Santa Monica Pier',34.008,-118.5,9410840],ANVC1:['Arena Cove',38.915,-123.711,9416841],CECC1:['Crescent City',41.746,-124.184,9419750]};
const BUOY_FOR={'San Clemente':'46277','Dana Point / Laguna':'46285','Newport / Huntington':'46253','Los Angeles':'46221','Malibu':'46268','Topanga':'46268','Sunset Point':'46268','Will Rogers':'46268',
 'Jalama':'46218','San Luis Obispo':'46215','Avila Beach':'46286','Pismo Beach':'46286','Grover Beach / Oceano':'46286','Santa Cruz':'46236','Moss Landing':'46236','Marina State Beach':'46236','Asilomar':'46236','Carmel Beach':'46236',
 'San Francisco / San Mateo':'46237','Marin / Sonoma':'46214','Bolinas Jetty':'46237','Stinson Beach':'46237','Rodeo Beach':'46237','Humboldt / Del Norte':'46244',
 'Oceanside / Carlsbad':'46224','Encinitas / Cardiff':'46225','Del Mar':'46225','La Jolla':'46258','Pacific / Mission Beach':'46258','Point Loma':'46258','South Bay':'46232','Baja':'46232','Rockpile':'46225','Boomer Beach':'46225','La Jolla Shores':'46225','Scripps Pier':'46225',"Black's":'46225'};
const $=id=>document.getElementById(id), D=Math.PI/180;
let cfg={time:'any',challenge:false,fav:['Pacific Beach'],home:'Pacific Beach',log:[],boards:null,baja:true,setup:false}; for(const k in FIELDS)cfg[k]=FIELDS[k][1];
// Each person's setup lives on their own device. New visitors start with no boards and an intermediate level.
let isNew=false;try{isNew=!localStorage.surf}catch{}
cfg.level='advanced';if(isNew){cfg.level='intermediate';cfg.boards=[];cfg.fav=[]}
try{Object.assign(cfg,JSON.parse(localStorage.surf||'{}'))}catch{}
// Preferred face heights: [too small, good from, good to, too big], normally and with Challenge me on.
// These only decide which spots are suggested first. They never change a spot's score.
const LEVELS={beginner:['Beginner',[.5,1,3,5],[1,2,4,6]],intermediate:['Intermediate',[1,2,6,10],[2,3.5,8,12]],advanced:['Advanced',[1,3,10,18],[3,6,15,25]]};
function fitOf(s,b){const want=(LEVELS[cfg.level]||LEVELS.advanced)[cfg.challenge?2:1];let f=.2+.8*trap(b.face,want);
 if(s.heavy&&b.face>s.heavy&&cfg.level!=='advanced')f*=.6;if(tooHard(s))f*=.4;return f}
const tooBig=b=>b.face>(LEVELS[cfg.level]||LEVELS.advanced)[cfg.challenge?2:1][2];
const tooHard=s=>cfg.level==='beginner'&&(!!s.heavy||s.type!=='beach'&&!/^Soft/.test(s.note||''));
// These spots were split in two; carry saved choices over.
const OLD={'PB Point / Tourmaline':['Tourmaline','PB Point'],'Huntington Pier':['Huntington Pier South','Huntington Pier North']},renamed=n=>OLD[n]?.[0]||n;
cfg.home=renamed(cfg.home);cfg.fav=[...new Set(cfg.fav.flatMap(n=>OLD[n]||n))];for(const x of cfg.log)x.spot=renamed(x.spot);
cfg.time='any';// a leftover time filter is easy to miss, so it starts fresh each launch
const save=()=>{try{localStorage.surf=JSON.stringify(cfg)}catch{}};
const quiver=()=>cfg.boards||BOARDS;
// Other names people search for.
const AKA={'T-Street':'t street','204s':'204','Upper Trestles':'uppers','Lower Trestles':'lowers','Cottons':'trestles','Middles':'trestles','Churches':'trestles church','San O - The Point':'san onofre',"San O - Old Man's":'san onofre','San O - Dogpatch':'san onofre','PB Point':'pacific beach','Tourmaline':'tourmo pb','Crystal Pier':'pb','Pacific Beach Drive':'pb','Cliffs - Luscombs':'sunset cliffs','Cliffs - Garbage':'sunset cliffs','Cliffs - Abs':'sunset cliffs','Cliffs - New Break':'sunset cliffs',"Cliffs - Ralph's":'sunset cliffs','Imperial Beach Pier':'ib','Coronado Beach':'north island','Pacific Beach':'pb crystal pier','Ocean Beach':'ob','Mission Beach':'mb','Cardiff Reef':'encinitas','Beacons':'leucadia encinitas',"Swami's":'encinitas','C Street':'ventura point california street','El Porto':'manhattan beach','Huntington Pier South':'hb southside','Huntington Pier North':'hb northside','Goldenwest':'huntington hb cliffs','Bolsa Chica':'huntington','River Jetties':'newport santa ana river','Newport 56th St':'56th street','Blackies (Newport Pier)':'beach','The Wedge':'newport beach','Salt Creek':'dana point','Strands':'strand','Thousand Steps':'1000 steps','Topanga':'malibu','Burnout (Avenue I)':'redondo torrance','Rat Beach':'torrance redondo',"Haggerty's":'palos verdes','Indicator':'palos verdes','Lunada Bay':'palos verdes','Bay Street':'santa monica','Will Rogers':'santa monica palisades','Malibu Second Point':'2nd surfrider','Malibu Third Point':'3rd surfrider','Oxnard Shores':'hollywood beach','Rincon':'carpinteria','Campus Point':'isla vista ucsb goleta','Sands / Coal Oil Point':'isla vista goleta devereux',"Hammond's Reef":'montecito','Jalama':'lompoc','Morro Rock':'bay','Pismo Beach':'pier','Pico Creek':'san simeon cambria','Asilomar':'pacific grove','Sand Dollar Beach':'big sur','Manresa':'watsonville la selva',"Cowell's":'cowells','The Hook':'pleasure point','26th Avenue':'pleasure point','Linda Mar':'pacifica','Rockaway':'pacifica','Sharp Park':'pacifica','Pedro Point':'pacifica','Mavericks':'half moon bay pillar point','Half Moon Bay Jetty':'surfers beach princeton','Francis Beach':'half moon bay','Fort Point':'golden gate sf',"Ocean Beach SF - Kelly's Cove":'san francisco ob','Ocean Beach SF - VFW':'san francisco ob','Ocean Beach SF - Sloat':'san francisco ob','Rodeo Beach':'cronkhite','Salmon Creek':'bodega bay','Doran Beach':'bodega bay','Virgin Creek':'fort bragg','Caspar':'fort bragg','Samoa / North Jetty':'eureka','Moonstone Beach':'trinidad','Camel Rock':'trinidad','K-38':'k38 rosarito baja mexico','K-39':'k39 rosarito mexico','Baja Malibu':'tijuana mexico','Rosarito Beach':'mexico','Popotla':'rosarito mexico','Calafia (Baja)':'rosarito mexico','Las Gaviotas':'k41 rosarito mexico','La Fonda / K-58':'k58 k59 alisitos cantamar mexico','La Misión':'mision k55 mexico','Salsipuedes':'ensenada mexico','Stacks':'ensenada mexico','3 M\'s (Tres Emes)':'three emes ensenada mexico','Todos Santos - Killers':'ensenada island mexico','San Miguel':'ensenada baja mexico','Malibu First Point':'surfrider'};
const adiff=(a,b)=>Math.abs((a-b+540)%360-180);
const lerp=(x,a,b,ya,yb)=>x<=a?ya:x>=b?yb:ya+(yb-ya)*(x-a)/(b-a);
const trap=(x,[a,b,c,d])=>x<=a||x>=d?0:x<b?(x-a)/(b-a):x<=c?1:(d-x)/(d-c);
const compass=d=>['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16];
const hr=h=>{h=((Math.round(h*12)/12)%24+24)%24;const m=Math.round(h%1*60),H=Math.floor(h);return (H%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(H<12?'am':'pm')};
const dur=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
// Now counts from where you are once that is known; every other time counts from the starting point in Settings.
let me=null;
const inBaja=p=>p.lat<32.534+(p.lon+117.124)*.0765;
function drive(s){const p=cfg.time==='now'&&me||cfg,a=Math.sin((s.lat-p.lat)*D/2)**2+Math.cos(s.lat*D)*Math.cos(p.lat*D)*Math.sin((s.lon-p.lon)*D/2)**2;
 const road=2*3959*Math.asin(Math.sqrt(a))*1.25;return Math.round((5+road/(28+Math.min(32,road*.8))*60+(!!s.baja!==(p!==cfg&&inBaja(p))?+cfg.border:0))/5)*5}
// Komar-Gaughan breaking height: swell height (ft) + period (s) -> approximate face (ft)
const breaker=(h,t)=>.39*9.81**.2*(t*(h*.3048)**2)**.4/.3048;
function windowFit(dir,[a,b]){const c=(a+b)/2,over=adiff(dir,c)-(b-a)/2;return lerp(over,0,35,1,.1)}
function windFit(s,sp,dir){const off=180-adiff(dir,s.face); // 0 = straight offshore
 if(sp<4)return{f:1,t:'nearly glassy'};
 if(off<=60)return{f:sp<=14?1:lerp(sp,14,28,1,.35),t:'offshore'};
 if(off<=110)return{f:lerp(sp,4,16,.95,.25),t:'cross-shore'};
 return{f:lerp(sp,4,14,.9,.12),t:'onshore'}}
// Learned corrections from session ratings. Each rating stores the correction in effect at the time plus its nudge;
// averaging those with one neutral vote keeps a single rating from swinging a spot too far.
const STEP={q:.25,z:.2};
function tuneOf(name){const l=cfg.log.filter(x=>x.spot===name),avg=k=>Math.max(-.5,Math.min(.5,l.reduce((a,x)=>a+x[k],0)/(l.length+1)));
 const q=avg('q'),z=avg('z');return{n:l.length,q,z,score:Math.exp(q),size:Math.exp(z)}}
function evalHour(s,d,i){const T=tuneOf(s.name);
 const m=d.m.hourly,w=d.w.hourly,parts=[];
 for(const p of ['swell_wave','secondary_swell_wave','wind_wave']){
  const h=m[p+'_height']?.[i],t=m[p+'_peak_period']?.[i]??m[p+'_period']?.[i],dir=m[p+'_direction']?.[i];
  if(h>0&&t>0&&dir!=null)parts.push({h:h*(d.k?.[i]??1),t,dir,f:breaker(h*(d.k?.[i]??1),t)*windowFit(dir,s.swell)*s.gain*T.size})}
 const sp=w.wind_speed_10m[i],wd=w.wind_direction_10m[i],tide=d.tide[m.time[i]],next=d.tide[m.time[i+1]];
 if(!parts.length||sp==null||wd==null)return null;
 const face=Math.hypot(...parts.map(p=>p.f)),main=parts.reduce((a,b)=>b.f>a.f?b:a);
 const period=parts.reduce((a,p)=>a+p.t*p.f**2,0)/(face**2||1);
 // Size ratings fix how big the waves are, not how much swell the spot handles, so its limits scale along.
 const size=trap(face/T.size,s.size),big=face/T.size>s.size[2],wind=windFit(s,sp,wd);
 const miss=tide==null?0:Math.max(s.tide[0]-tide,tide-s.tide[1],0),tf=tide==null?.75:lerp(miss,0,3,1,.25);
 const per=lerp(period,6,13,.45,1);
 let score=100*size**.8*wind.f**.8*tf**(s.type==='beach'?.5:.9)*per**.5*s.q*T.score;
 score=Math.min(100,score);
 return{i,size,big,tf:tf**(s.type==='beach'?.5:.9),per,score,face,main,period,sp,wd,wind,tide,rising:next!=null&&tide!=null?next>tide:null,miss}}
function board(s,b){return quiver().map(x=>({x,v:trap(b.face,x.face)+(b.wind.f>.8?(x.clean||0):0)-(x.types&&!x.types.includes(s.type)?.3:0)})).sort((a,b)=>b.v-a.v)[0]?.x}
// Neighbouring spots within 2 km fall in the same forecast cell, so they share one download.
const POINTS=[];
for(const s of SPOTS){const i=POINTS.findIndex(p=>Math.hypot((p.lat-s.lat)*111,(p.lon-s.lon)*93)<2);s.pt=i<0?POINTS.push({lat:s.lat,lon:s.lon})-1:i}
const LISTKEY=SPOTS.map(s=>s.name+s.pt).join();
