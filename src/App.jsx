import { useState, useEffect, useCallback, useRef } from "react";

const BASE_URL = "https://latest.currency-api.pages.dev/v1/currencies";
const cityImg = (q) => `https://source.unsplash.com/featured/600x400/?${encodeURIComponent(q)}`;
const fallbackImg = (name) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return `https://picsum.photos/seed/${h}/600/400`;
};

function useIsMobile() {
  const [m, setM] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const fn = () => setM(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return m;
}

const COUNTRY_DATA = {
  USD:{code:"US",name:"United States",capital:"Washington D.C.",emoji:"🦅",theme:{bg:"#050d1f",accent:"#B22234",secondary:"#3C3B6E"},history:"The United States declared independence in 1776, becoming one of the world's first modern democracies. Born from thirteen British colonies, it expanded westward, survived a devastating Civil War (1861–1865) that abolished slavery, and emerged as an industrial giant. The 20th century saw America lead two World Wars, pioneer the Space Race, and become the world's dominant economic and cultural superpower. Silicon Valley's tech revolution cemented its global influence into the 21st century.",places:["Statue of Liberty, NY","Grand Canyon, AZ","Yellowstone NP","Times Square, NY","Golden Gate Bridge","White House, D.C.","Hollywood Sign, LA","Niagara Falls, NY","Las Vegas Strip","Central Park, NY","Mount Rushmore","Disney World, FL","Empire State Building","Yosemite NP","Kennedy Space Center","Alcatraz Island, SF","National Mall, D.C.","Zion NP, Utah","Millennium Park, Chicago","Pike Place Market, Seattle"],cities:[{name:"New York",q:"new york manhattan skyline night"},{name:"Los Angeles",q:"los angeles skyline california sunset"},{name:"Chicago",q:"chicago skyline night lake michigan"},{name:"San Francisco",q:"san francisco golden gate bridge fog"},{name:"Las Vegas",q:"las vegas strip night lights neon"},{name:"Miami",q:"miami beach ocean art deco"},{name:"Seattle",q:"seattle space needle cityscape"},{name:"Washington DC",q:"washington dc capitol reflecting pool"},{name:"New Orleans",q:"new orleans french quarter bourbon street"},{name:"Houston",q:"houston texas downtown skyline"},{name:"Boston",q:"boston massachusetts city harbor"},{name:"Denver",q:"denver colorado mountains city"},{name:"Nashville",q:"nashville tennessee broadway music"},{name:"Austin",q:"austin texas downtown congress avenue"},{name:"Atlanta",q:"atlanta georgia skyline peach"},{name:"San Diego",q:"san diego bay harbor california"},{name:"Portland",q:"portland oregon bridges willamette"},{name:"Phoenix",q:"phoenix arizona desert saguaro"},{name:"Minneapolis",q:"minneapolis minnesota skyline winter"},{name:"Detroit",q:"detroit michigan renaissance center"}],food:["Hamburger","Hot Dog","BBQ Ribs","Apple Pie","Clam Chowder","Buffalo Wings","Mac & Cheese","Lobster Roll"],culture:"American culture is defined by individualism, innovation, and an extraordinary capacity to absorb global influences. Jazz, blues, rock 'n' roll, and hip-hop were born on American soil. Hollywood shaped the global imagination for over a century. The 'American Dream' drives its immigrant-powered society. Sports like baseball, American football, and basketball are national rituals. Its universities attract the world's brightest minds, and tech companies from Apple to Google define how billions live.",flights:[{hub:"John F. Kennedy (JFK), New York",airlines:["Delta","American Airlines","JetBlue","United","Air India"]},{hub:"LAX, Los Angeles",airlines:["United","Southwest","Alaska Airlines","Delta"]},{hub:"O'Hare (ORD), Chicago",airlines:["American Airlines","United","Spirit"]}]},
  INR:{code:"IN",name:"India",capital:"New Delhi",emoji:"🪷",theme:{bg:"#0a1a08",accent:"#FF9933",secondary:"#138808"},history:"India is one of the world's oldest civilizations, with history stretching over 5,000 years to the Indus Valley Civilization (2500 BC). Ancient India gave humanity zero, the decimal system, yoga, chess, and Sanskrit literature. The Mughal Empire (1526–1857) created the Taj Mahal. British colonization (1858–1947) left lasting institutional imprints. Independence in 1947, led by Gandhi's nonviolent resistance, inspired liberation movements globally. Today India is the world's largest democracy and one of the fastest-growing major economies.",places:["Taj Mahal, Agra","Red Fort, Delhi","Qutub Minar, Delhi","India Gate, Delhi","Hawa Mahal, Jaipur","Amber Fort, Jaipur","Mysore Palace","Gateway of India, Mumbai","Varanasi Ghats","Golden Temple, Amritsar","Hampi Ruins, Karnataka","Ellora Caves, Maharashtra","Ajanta Caves","Backwaters of Kerala","Mehrangarh Fort, Jodhpur","Sundarbans, West Bengal","Valley of Flowers","Khajuraho Temples","Konark Sun Temple","Charminar, Hyderabad"],cities:[{name:"Mumbai",q:"mumbai india marine drive night"},{name:"Delhi",q:"delhi india gate red fort city"},{name:"Bangalore",q:"bangalore india garden city tech"},{name:"Jaipur",q:"jaipur rajasthan pink city hawa mahal"},{name:"Kolkata",q:"kolkata howrah bridge victoria memorial"},{name:"Hyderabad",q:"hyderabad charminar india city"},{name:"Chennai",q:"chennai marina beach india"},{name:"Varanasi",q:"varanasi ghats ganges sunrise ritual"},{name:"Agra",q:"agra taj mahal india dawn"},{name:"Udaipur",q:"udaipur lake palace rajasthan"},{name:"Mysore",q:"mysore palace karnataka illuminated"},{name:"Kochi",q:"kochi kerala backwaters fishing nets"},{name:"Amritsar",q:"amritsar golden temple sacred"},{name:"Jodhpur",q:"jodhpur blue city mehrangarh"},{name:"Darjeeling",q:"darjeeling tea hills mountains"},{name:"Goa",q:"goa beach sunset india palm"},{name:"Leh Ladakh",q:"leh ladakh mountains monastery"},{name:"Rishikesh",q:"rishikesh ganges yoga bridge"},{name:"Pune",q:"pune india shaniwar wada city"},{name:"Ahmedabad",q:"ahmedabad sabarmati india heritage"}],food:["Biryani","Butter Chicken","Dal Makhani","Samosa","Dosa","Paneer Tikka","Chole Bhature","Rogan Josh"],culture:"India's culture is one of humanity's most ancient tapestries. Classical dance forms — Bharatanatyam, Kathak, Odissi — carry stories of gods and mortals. Bollywood produces more films than any industry globally. Festivals like Diwali, Holi, and Eid unite a staggeringly diverse nation. Yoga and Ayurveda have swept the globe. India's linguistic diversity — 22 official languages — reflects a mosaic of civilizations layered over millennia.",flights:[{hub:"Indira Gandhi Intl (DEL), New Delhi",airlines:["Air India","IndiGo","Vistara","Emirates"]},{hub:"Chhatrapati Shivaji (BOM), Mumbai",airlines:["IndiGo","Air India","SpiceJet","GoAir"]},{hub:"Kempegowda (BLR), Bangalore",airlines:["IndiGo","Air India Express","AirAsia India"]}]},
  JPY:{code:"JP",name:"Japan",capital:"Tokyo",emoji:"⛩️",theme:{bg:"#1a0808",accent:"#BC002D",secondary:"#ddd"},history:"Japan's recorded history begins 660 BC. The Heian Period (794–1185) produced the world's first novel — The Tale of Genji. The feudal samurai era was defined by warrior codes and civil wars. The Meiji Restoration (1868) dramatically modernized Japan within decades. WWII devastation led to Japan's miraculous postwar economic revival. Today Japan leads in robotics, automotive technology, and cultural exports.",places:["Mount Fuji","Fushimi Inari Shrine, Kyoto","Shibuya Crossing, Tokyo","Senso-ji Temple, Asakusa","Hiroshima Peace Memorial","Osaka Castle","Arashiyama Bamboo Grove","Tokyo Skytree","Nijo Castle, Kyoto","Itsukushima Shrine, Miyajima","Himeji Castle","Nikko Shrines","Yakushima Island","Kenroku-en Garden","Tsukiji Market, Tokyo","Hokkaido Lavender Fields","Ise Grand Shrine","Okinawa Shuri Castle","Nara Deer Park","Osaka Dotonbori"],cities:[{name:"Tokyo",q:"tokyo shibuya skyline night neon"},{name:"Kyoto",q:"kyoto temple autumn leaves sakura"},{name:"Osaka",q:"osaka dotonbori night lights canal"},{name:"Hiroshima",q:"hiroshima peace memorial japan river"},{name:"Nara",q:"nara deer todai-ji temple japan"},{name:"Sapporo",q:"sapporo snow festival winter japan"},{name:"Fukuoka",q:"fukuoka japan canal city bay"},{name:"Nagoya",q:"nagoya castle japan city"},{name:"Yokohama",q:"yokohama bay chinatown night japan"},{name:"Nikko",q:"nikko toshogu shrine japan cedar"},{name:"Hakone",q:"hakone mount fuji reflection lake"},{name:"Kanazawa",q:"kanazawa kenroku garden japan"},{name:"Kamakura",q:"kamakura great buddha japan temple"},{name:"Okinawa",q:"okinawa shuri castle beach japan"},{name:"Kobe",q:"kobe japan harbor night ship"},{name:"Sendai",q:"sendai japan tanabata festival"},{name:"Nagasaki",q:"nagasaki japan harbor city peace"},{name:"Takayama",q:"takayama japan old town sanmachi"},{name:"Beppu",q:"beppu japan hot springs onsen steam"},{name:"Matsuyama",q:"matsuyama castle ehime japan"}],food:["Sushi","Ramen","Tempura","Tonkatsu","Yakitori","Udon","Matcha Sweets","Takoyaki"],culture:"Japanese culture is a breathtaking balance between ancient and ultramodern. Tea ceremony, ikebana, and kabuki theater are living arts. Concepts like wabi-sabi (beauty in imperfection) and ikigai (reason for being) have inspired global movements. Anime, manga, Nintendo, and J-pop project extraordinary soft power worldwide.",flights:[{hub:"Narita Intl (NRT), Tokyo",airlines:["Japan Airlines","ANA","Air Japan","Zipair"]},{hub:"Haneda (HND), Tokyo",airlines:["ANA","JAL","Peach Aviation","Jetstar Japan"]},{hub:"Kansai Intl (KIX), Osaka",airlines:["Peach Aviation","JAL","ANA","Jetstar"]}]},
  GBP:{code:"GB",name:"United Kingdom",capital:"London",emoji:"👑",theme:{bg:"#07070f",accent:"#CF142B",secondary:"#00247D"},history:"Britain's history is an epic of island resilience and global ambition. Roman conquest (43 AD), Viking raids, and the Norman Conquest of 1066 forged a hybrid civilization. The Magna Carta (1215) planted seeds of constitutional democracy. The British Empire at its height controlled a quarter of the world's land. The Industrial Revolution (1760s) began in Britain, transforming global civilization.",places:["Big Ben & Westminster","Buckingham Palace, London","Tower of London","Stonehenge, Wiltshire","Edinburgh Castle, Scotland","Roman Baths, Bath","Giant's Causeway","Blenheim Palace","Windsor Castle","York Minster","Hadrian's Wall","Lake District","Cotswolds Villages","Brighton Pavilion","Chatsworth House","Loch Ness, Scotland","Snowdonia, Wales","The British Museum","Kew Gardens","Shakespeare's Birthplace"],cities:[{name:"London",q:"london tower bridge thames night"},{name:"Edinburgh",q:"edinburgh castle scotland cityscape"},{name:"Manchester",q:"manchester england city canal"},{name:"Bath",q:"bath roman england georgian architecture"},{name:"Oxford",q:"oxford university spires england"},{name:"Cambridge",q:"cambridge university river punting"},{name:"Bristol",q:"bristol clifton suspension bridge"},{name:"Liverpool",q:"liverpool waterfront albert dock england"},{name:"York",q:"york minster england medieval walls"},{name:"Glasgow",q:"glasgow scotland city architecture"},{name:"Brighton",q:"brighton pier england seaside"},{name:"Stratford",q:"stratford upon avon shakespeare england"},{name:"Durham",q:"durham cathedral england river"},{name:"Inverness",q:"inverness scotland highlands castle"},{name:"Cardiff",q:"cardiff wales castle bay"},{name:"Belfast",q:"belfast northern ireland titanic"},{name:"Stonehenge",q:"stonehenge wiltshire england ancient"},{name:"Cotswolds",q:"cotswolds england village honey stone"},{name:"Lake District",q:"lake district windermere england mountains"},{name:"St Andrews",q:"st andrews scotland golf cathedral"}],food:["Fish & Chips","Full English Breakfast","Chicken Tikka Masala","Sunday Roast","Sticky Toffee Pudding","Welsh Rarebit","Cornish Pasty","Eton Mess"],culture:"British culture is a paradox of tradition and irreverence. The monarchy, parliament, and Oxford coexist with the Sex Pistols, Monty Python, and the Premier League. Shakespeare, Dickens, the Beatles, and the Rolling Stones are among humanity's greatest cultural exports. British humor — dry, self-deprecating, absurdist — is a survival mechanism cultivated over centuries.",flights:[{hub:"Heathrow (LHR), London",airlines:["British Airways","Virgin Atlantic","Air India","United"]},{hub:"Gatwick (LGW), London",airlines:["easyJet","British Airways","TUI","Ryanair"]},{hub:"Manchester (MAN)",airlines:["Jet2","easyJet","TUI","Ryanair"]}]},
  EUR:{code:"EU",name:"Eurozone",capital:"Brussels / Frankfurt",emoji:"⭐",theme:{bg:"#070a18",accent:"#FFD700",secondary:"#003399"},history:"The Euro (€) was introduced in 1999 and issued as cash in 2002 across 12 nations — now 20 EU member states. Born from the dream of European unity following two World Wars, the European project began with the 1951 Coal and Steel Community. The Maastricht Treaty (1992) formally established the European Union. Today the Eurozone represents the world's second-largest economy.",places:["Eiffel Tower, Paris","Colosseum, Rome","Acropolis, Athens","Sagrada Familia, Barcelona","Brandenburger Tor, Berlin","Rijksmuseum, Amsterdam","Prague Old Town Square","Vienna Schönbrunn Palace","Brussels Grand Place","Amalfi Coast, Italy","Santorini, Greece","Rhine Valley Castles","Vatican City, Rome","Anne Frank House","Alhambra, Granada","Dubrovnik Old Town","Hallstatt, Austria","Keukenhof Gardens","Pompeii, Italy","Mont Saint-Michel"],cities:[{name:"Paris",q:"paris eiffel tower seine night lights"},{name:"Rome",q:"rome colosseum italy forum ancient"},{name:"Barcelona",q:"barcelona sagrada familia spain gaudi"},{name:"Amsterdam",q:"amsterdam canals netherlands bikes tulips"},{name:"Berlin",q:"berlin germany brandenburger tor night"},{name:"Vienna",q:"vienna austria schonbrunn palace"},{name:"Prague",q:"prague old town square charles bridge"},{name:"Athens",q:"athens acropolis parthenon greece"},{name:"Dublin",q:"dublin ireland temple bar city"},{name:"Lisbon",q:"lisbon portugal tram alfama tejo"},{name:"Milan",q:"milan duomo italy fashion"},{name:"Madrid",q:"madrid spain plaza mayor gran via"},{name:"Budapest",q:"budapest hungary parliament danube night"},{name:"Florence",q:"florence italy duomo arno ponte vecchio"},{name:"Santorini",q:"santorini greece white blue caldera"},{name:"Venice",q:"venice italy gondola canal grand"},{name:"Dubrovnik",q:"dubrovnik croatia old city walls adriatic"},{name:"Bruges",q:"bruges belgium canal medieval"},{name:"Amalfi",q:"amalfi coast italy cliffs sea"},{name:"Porto",q:"porto portugal douro ribeira wine"}],food:["Croissant (France)","Pasta Carbonara (Italy)","Paella (Spain)","Wiener Schnitzel (Austria)","Moules-Frites (Belgium)","Souvlaki (Greece)","Stroopwafel (Netherlands)","Goulash (Hungary)"],culture:"European culture is the cradle of Western civilization — philosophy from Athens, law from Rome, the Renaissance from Florence, Enlightenment from Paris. The continent produced Beethoven, Mozart, Shakespeare, Michelangelo, Einstein, and Picasso. Today Europe leads in social democracy, work-life balance, environmental policy, and high-speed rail.",flights:[{hub:"Charles de Gaulle (CDG), Paris",airlines:["Air France","easyJet","Lufthansa","Air India"]},{hub:"Frankfurt (FRA)",airlines:["Lufthansa","Eurowings","Ryanair","Emirates"]},{hub:"Amsterdam Schiphol (AMS)",airlines:["KLM","easyJet","Transavia","Air India"]}]},
  CAD:{code:"CA",name:"Canada",capital:"Ottawa",emoji:"🍁",theme:{bg:"#0a0505",accent:"#FF0000",secondary:"#ffffff"},history:"Canada's Indigenous peoples inhabited the land for over 15,000 years before European contact. Confederation in 1867 united four provinces. The 20th century saw Canada fight in both World Wars and emerge as a prosperous, multicultural nation. The Charter of Rights (1982) made Canada a model for inclusive nationhood.",places:["Niagara Falls, Ontario","Banff National Park, Alberta","CN Tower, Toronto","Old Quebec City","Stanley Park, Vancouver","Jasper National Park","Whistler Mountain, BC","Cape Breton Highlands","Peggy's Cove, Nova Scotia","Rideau Canal, Ottawa","Parliament Hill, Ottawa","Nahanni National Park","Churchill (polar bears)","Prince Edward Island","Algonquin Park, Ontario","Quebec Carnival","Butchart Gardens, Victoria","Icefields Parkway, Alberta","Bay of Fundy","Aurora Borealis, Yukon"],cities:[{name:"Toronto",q:"toronto canada cn tower skyline lake"},{name:"Vancouver",q:"vancouver canada mountains harbor skyline"},{name:"Montreal",q:"montreal canada old port notre dame"},{name:"Quebec City",q:"quebec city canada chateau frontenac snow"},{name:"Calgary",q:"calgary canada city mountains stampede"},{name:"Ottawa",q:"ottawa canada parliament hill tulips"},{name:"Banff",q:"banff national park canada lake louise rockies"},{name:"Whistler",q:"whistler canada ski resort mountains"},{name:"Halifax",q:"halifax nova scotia canada harbor"},{name:"Victoria",q:"victoria british columbia canada harbor"},{name:"Niagara Falls",q:"niagara falls canada waterfall mist"},{name:"Edmonton",q:"edmonton canada river valley city"},{name:"Winnipeg",q:"winnipeg canada exchange district winter"},{name:"Jasper",q:"jasper national park canada rockies lake"},{name:"Kelowna",q:"kelowna okanagan canada vineyards lake"},{name:"Kingston",q:"kingston ontario canada lake castle"},{name:"St. John's",q:"st johns newfoundland canada colorful row houses"},{name:"Fredericton",q:"fredericton new brunswick canada river"},{name:"Whitehorse",q:"whitehorse yukon canada northern lights aurora"},{name:"Churchill",q:"churchill manitoba canada polar bear tundra"}],food:["Poutine","Nanaimo Bar","Butter Tart","Montreal Smoked Meat","Tourtière","Maple Syrup","BeaverTails Pastry","Lobster Roll (Maritime)"],culture:"Canadian identity is built on multicultural pluralism, vast wilderness, and a gentle national humility. Ice hockey is a spiritual experience; the Stanley Cup is Canada's holy grail. Indigenous cultures — Cree, Ojibwe, Haida, Inuit — are undergoing a powerful renaissance. Canadian literature (Atwood, Munro) and comedy punch far above weight.",flights:[{hub:"Pearson (YYZ), Toronto",airlines:["Air Canada","WestJet","Porter Airlines","Air India"]},{hub:"Vancouver (YVR)",airlines:["Air Canada","WestJet","Air Transat","Flair"]},{hub:"Montreal (YUL)",airlines:["Air Canada","Air Transat","Corsair","Porter"]}]},
  AUD:{code:"AU",name:"Australia",capital:"Canberra",emoji:"🦘",theme:{bg:"#0d0a00",accent:"#FFCD00",secondary:"#00843D"},history:"Aboriginal Australians have lived on the continent for at least 65,000 years. British colonization began with the First Fleet in 1788. The gold rushes of the 1850s transformed the economy. Federation in 1901 created the Commonwealth. Today Australia is a prosperous democracy with one of the world's highest living standards.",places:["Sydney Opera House","Uluru (Ayers Rock), NT","Great Barrier Reef, QLD","Sydney Harbour Bridge","Daintree Rainforest","The Twelve Apostles, VIC","Kakadu National Park","Bondi Beach, Sydney","Great Ocean Road, VIC","Fraser Island (K'gari)","Cradle Mountain, Tasmania","Fremantle, WA","Whitsunday Islands","Rottnest Island, WA","Cape Tribulation","Kangaroo Island, SA","Kings Canyon, NT","Coober Pedy, SA","Blue Mountains, NSW","Port Arthur Historic Site"],cities:[{name:"Sydney",q:"sydney opera house harbour bridge night"},{name:"Melbourne",q:"melbourne australia flinders street tram"},{name:"Brisbane",q:"brisbane australia story bridge city"},{name:"Perth",q:"perth australia kings park skyline"},{name:"Adelaide",q:"adelaide australia botanic gardens city"},{name:"Cairns",q:"cairns queensland australia reef marina"},{name:"Darwin",q:"darwin northern territory australia sunset"},{name:"Hobart",q:"hobart tasmania australia waterfront"},{name:"Gold Coast",q:"gold coast australia beach surfers paradise"},{name:"Canberra",q:"canberra australia parliament war memorial"},{name:"Byron Bay",q:"byron bay australia lighthouse beach"},{name:"Broome",q:"broome western australia cable beach sunset"},{name:"Alice Springs",q:"alice springs outback australia uluru"},{name:"Noosa",q:"noosa queensland australia national park beach"},{name:"Ballarat",q:"ballarat victoria australia gold rush heritage"},{name:"Townsville",q:"townsville queensland australia strand beach"},{name:"Port Douglas",q:"port douglas queensland australia reef"},{name:"Fremantle",q:"fremantle western australia port markets"},{name:"Launceston",q:"launceston tasmania australia gorge"},{name:"Whitsundays",q:"whitsunday islands queensland australia sailing"}],food:["Vegemite Toast","Meat Pie","Pavlova","Lamington","Tim Tam","Barramundi","Flat White Coffee","ANZAC Biscuits"],culture:"Australian culture is forged by vast space, blazing sun, and an egalitarian 'no tall poppies' ethos. The beach is a way of life. Cricket, AFL, and rugby are tribal devotions. Indigenous art — dot paintings, bark art, songlines — is one of the world's most ancient artistic traditions. Melbourne's café culture has influenced coffee preparation worldwide.",flights:[{hub:"Sydney (SYD)",airlines:["Qantas","Jetstar","Virgin Australia","Singapore Airlines"]},{hub:"Melbourne (MEL)",airlines:["Qantas","Jetstar","Tiger Air","Emirates"]},{hub:"Brisbane (BNE)",airlines:["Qantas","Jetstar","Virgin Australia","Scoot"]}]},
  CNY:{code:"CN",name:"China",capital:"Beijing",emoji:"🐉",theme:{bg:"#1a0505",accent:"#DE2910",secondary:"#FFDE00"},history:"Chinese civilization spans over 4,000 years. The Qin unification (221 BC) created China's first empire. The Tang and Song dynasties were golden ages of art and invention. The Silk Road connected China to the world. After the Qing dynasty's fall (1912) and civil war, the People's Republic was founded in 1949. Today China is the world's second-largest economy.",places:["Great Wall of China","Forbidden City, Beijing","West Lake, Hangzhou","Terracotta Army, Xi'an","Li River, Guilin","Yellow Mountains (Huangshan)","Potala Palace, Lhasa","Summer Palace, Beijing","Three Gorges, Yangtze","Zhangjiajie National Forest","The Bund, Shanghai","Leshan Giant Buddha","Mount Emei, Sichuan","Dunhuang Mogao Caves","Lijiang Old Town","Tianmen Mountain, Hunan","Chengdu Giant Panda Base","Jiuzhaigou Valley","Qinghai Lake","Chengde Mountain Resort"],cities:[{name:"Beijing",q:"beijing china forbidden city tiananmen"},{name:"Shanghai",q:"shanghai china bund pudong skyline"},{name:"Guangzhou",q:"guangzhou china canton tower skyline"},{name:"Chengdu",q:"chengdu china panda sichuan city"},{name:"Xi'an",q:"xian china city wall terracotta"},{name:"Hangzhou",q:"hangzhou west lake china fog"},{name:"Guilin",q:"guilin li river karst china mountains"},{name:"Lhasa",q:"lhasa potala palace tibet china"},{name:"Suzhou",q:"suzhou gardens china canals"},{name:"Shenzhen",q:"shenzhen china modern skyline tech"},{name:"Zhangjiajie",q:"zhangjiajie china floating mountains cloud"},{name:"Lijiang",q:"lijiang old town china yunnan"},{name:"Qingdao",q:"qingdao china german colonial beach"},{name:"Dalian",q:"dalian china coast city square"},{name:"Harbin",q:"harbin ice festival china winter"},{name:"Kunming",q:"kunming spring city yunnan china flower"},{name:"Nanjing",q:"nanjing china ancient wall city"},{name:"Chongqing",q:"chongqing china mountainous city river mist"},{name:"Wuhan",q:"wuhan china yellow crane tower yangtze"},{name:"Hong Kong",q:"hong kong victoria harbour night skyline"}],food:["Peking Duck","Dim Sum","Kung Pao Chicken","Sweet & Sour Pork","Hot Pot (Sichuan)","Xiaolongbao","Mapo Tofu","Char Siu BBQ"],culture:"Chinese culture is one of humanity's most deep-rooted civilizations, built on Confucian values of harmony, family, education, and respect for elders. Calligraphy, poetry, ink painting, and opera represent thousands of years of artistic refinement. The Chinese New Year is the world's largest annual human migration. Traditional Chinese medicine has spread globally.",flights:[{hub:"Beijing Capital (PEK)",airlines:["Air China","China Eastern","Hainan Airlines","Air India"]},{hub:"Shanghai Pudong (PVG)",airlines:["China Eastern","Air China","Cathay Pacific","Emirates"]},{hub:"Guangzhou (CAN)",airlines:["China Southern","Xiamen Air","Shenzhen Airlines"]}]},
  AED:{code:"AE",name:"UAE",capital:"Abu Dhabi",emoji:"🌆",theme:{bg:"#080a04",accent:"#00732F",secondary:"#FF0000"},history:"The United Arab Emirates was formed on December 2, 1971, when seven Trucial States united under one federation. The region was historically a major pearl fishing and trading center. Oil discovery in the 1950s transformed these fishing villages into one of the world's wealthiest nations within a single generation. Under Sheikh Zayed's vision, the UAE became a global hub for finance, tourism, and aviation.",places:["Burj Khalifa, Dubai","Palm Jumeirah, Dubai","Sheikh Zayed Grand Mosque","Burj Al Arab, Dubai","Dubai Mall","Dubai Frame","Louvre Abu Dhabi","Ferrari World, Abu Dhabi","Dubai Creek","Gold Souk, Dubai","Al Fahidi Historic District","Liwa Oasis, Abu Dhabi","Jebel Jais (UAE's highest peak)","Dubai Opera House","Yas Island, Abu Dhabi","Spice Souk, Dubai","Hatta Mountains","Fujairah Fort","Al Ain Oasis","Museum of the Future, Dubai"],cities:[{name:"Dubai",q:"dubai burj khalifa skyline desert night"},{name:"Abu Dhabi",q:"abu dhabi sheikh zayed mosque uae"},{name:"Sharjah",q:"sharjah uae culture arts heritage"},{name:"Ajman",q:"ajman uae corniche beach"},{name:"Ras Al Khaimah",q:"ras al khaimah uae mountains jebel"},{name:"Fujairah",q:"fujairah uae mountains coast"},{name:"Al Ain",q:"al ain uae oasis gardens heritage"},{name:"Dubai Marina",q:"dubai marina uae yacht waterway towers"},{name:"Downtown Dubai",q:"downtown dubai fountain mall night"},{name:"Palm Jumeirah",q:"palm jumeirah dubai aerial island"},{name:"Dubai Creek",q:"dubai creek gold souk abra boat"},{name:"Deira",q:"deira dubai spice souk traditional"},{name:"Jumeirah",q:"jumeirah beach dubai mosque coastline"},{name:"DIFC",q:"difc dubai financial centre architecture"},{name:"Madinat Jumeirah",q:"madinat jumeirah dubai resort canal"},{name:"Hatta",q:"hatta dam mountains uae dubai"},{name:"Liwa",q:"liwa oasis abu dhabi desert dunes"},{name:"Louvre AUH",q:"louvre abu dhabi museum island dome"},{name:"Yas Island",q:"yas island abu dhabi formula 1 ferrari"},{name:"Desert Safari",q:"dubai desert safari dunes sunset camp"}],food:["Shawarma","Al Harees","Luqaimat","Machboos","Hummus","Chebab (Emirati Pancakes)","Saffron Rice","Mehalabiya"],culture:"Emirati culture is rooted in Bedouin traditions of hospitality, generosity, and poetry, now fused with a global cosmopolitan identity. Falconry, recognized by UNESCO, is the sport of kings. The call to prayer structures daily life. Traditional dress — white kandura for men, abaya for women — coexists with designer fashion in mega-malls. The Expo 2020 Dubai showcased the UAE's ambition to be a global meeting point of civilizations.",flights:[{hub:"Dubai Intl (DXB)",airlines:["Emirates","flydubai","Air Arabia","Air India"]},{hub:"Abu Dhabi (AUH)",airlines:["Etihad Airways","Air Arabia Abu Dhabi","IndiGo"]},{hub:"Sharjah (SHJ)",airlines:["Air Arabia","FlyNas","Pegasus Airlines"]}]},
  SGD:{code:"SG",name:"Singapore",capital:"Singapore City",emoji:"🦁",theme:{bg:"#050a15",accent:"#EF3340",secondary:"#FFFFFF"},history:"Singapore's modern story begins with Sir Stamford Raffles founding a British trading post in 1819. Its strategic position made it Britain's most important Asian port. After independence from Britain and brief merger with Malaysia, Singapore became an independent republic in 1965. Under Lee Kuan Yew's leadership, it transformed from a poor island into one of the world's wealthiest nations.",places:["Marina Bay Sands","Gardens by the Bay","Sentosa Island","Merlion Park","Orchard Road","Chinatown","Little India","Hawker Centre Culture","Singapore Botanic Gardens","Universal Studios Singapore","Night Safari, Singapore Zoo","Clarke Quay","Kampong Glam (Arab Quarter)","Jewel Changi Airport","ArtScience Museum","Pulau Ubin Island","Fort Canning Park","Haw Par Villa","Sri Mariamman Temple","Sultan Mosque"],cities:[{name:"Marina Bay",q:"singapore marina bay sands night lights"},{name:"Gardens Bay",q:"singapore gardens by the bay supertrees"},{name:"Chinatown",q:"singapore chinatown temple buddha tooth"},{name:"Little India",q:"singapore little india mustafa colorful"},{name:"Sentosa",q:"sentosa island singapore beach resort"},{name:"Orchard Rd",q:"singapore orchard road shopping night"},{name:"Clarke Quay",q:"clarke quay singapore river night bars"},{name:"Kampong Glam",q:"kampong glam singapore arab street mosque"},{name:"Jurong West",q:"jurong west singapore housing skyline"},{name:"Changi Airport",q:"changi airport singapore jewel waterfall"},{name:"Buona Vista",q:"buona vista singapore one north tech"},{name:"Tiong Bahru",q:"tiong bahru singapore vintage estate coffee"},{name:"Dempsey Hill",q:"dempsey hill singapore colonial green"},{name:"East Coast",q:"east coast park singapore beach cycling"},{name:"Punggol",q:"punggol singapore waterway eco town"},{name:"Woodlands",q:"woodlands causeway singapore malaysia border"},{name:"Tanjong Pagar",q:"tanjong pagar singapore skyscrapers"},{name:"Bishan",q:"bishan singapore park river nature"},{name:"Bukit Timah",q:"bukit timah singapore nature reserve hill"},{name:"Pulau Ubin",q:"pulau ubin singapore island nature"}],food:["Hainanese Chicken Rice","Chilli Crab","Laksa","Char Kway Teow","Satay","Nasi Lemak","Roti Prata","Bak Kut Teh"],culture:"Singaporean culture is the world's most successful multicultural experiment — Chinese, Malay, Indian, and Eurasian traditions coexist. Hawker culture (UNESCO-listed) is the great social equalizer. Singlish — a joyful creole of English, Hokkien, Malay, and Tamil — is the unofficial national language. Singapore's cleanliness, safety, and efficiency are legendary.",flights:[{hub:"Changi Airport (SIN)",airlines:["Singapore Airlines","Scoot","Jetstar Asia","Air India"]}]},
  BRL:{code:"BR",name:"Brazil",capital:"Brasília",emoji:"🌴",theme:{bg:"#011500",accent:"#009C3B",secondary:"#FFDF00"},history:"Indigenous peoples inhabited Brazil for thousands of years before Portuguese explorer Pedro Álvares Cabral arrived in 1500. Three centuries of Portuguese colonization shaped the country's mixed culture. Brazil declared independence in 1822. Brasília was created as the new capital in 1960. Today Brazil is one of the world's largest economies navigating complex development and rainforest preservation.",places:["Christ the Redeemer, Rio","Iguazu Falls, Paraná","Amazon Rainforest","Sugarloaf Mountain, Rio","Carnival at Sambadrome","Lençóis Maranhenses NP","Fernando de Noronha Islands","Pantanal Wetlands","Chapada Diamantina, Bahia","Ouro Preto Historic Town","Copacabana Beach, Rio","Pelourinho, Salvador","Bonito Eco Tourism","Inhotim Open-Air Museum","Jalapão, Tocantins","Ilha Grande, Rio","São Paulo Paulista Avenue","Maracanã Stadium, Rio","Alter do Chão, Pará","Gramado, Rio Grande do Sul"],cities:[{name:"Rio de Janeiro",q:"rio de janeiro christ redeemer sugarloaf"},{name:"São Paulo",q:"sao paulo brazil skyline paulista"},{name:"Salvador",q:"salvador bahia brazil pelourinho colorful"},{name:"Manaus",q:"manaus amazon brazil theater river"},{name:"Fortaleza",q:"fortaleza brazil beach sand dunes"},{name:"Recife",q:"recife brazil beach old town"},{name:"Curitiba",q:"curitiba brazil urban design park"},{name:"Porto Alegre",q:"porto alegre brazil gaucho south"},{name:"Florianópolis",q:"florianopolis brazil island beach"},{name:"Brasília",q:"brasilia brazil national congress cathedral"},{name:"Iguazu Falls",q:"iguazu falls brazil waterfall rainbow"},{name:"Ouro Preto",q:"ouro preto brazil colonial gold church"},{name:"Natal",q:"natal brazil dunes beach coast"},{name:"Belém",q:"belem amazon brazil market"},{name:"João Pessoa",q:"joao pessoa brazil beach easternmost"},{name:"Gramado",q:"gramado rio grande sul brazil german"},{name:"Bonito",q:"bonito mato grosso sul brazil crystal river"},{name:"Fernando Noronha",q:"fernando de noronha brazil island beach"},{name:"Lençóis",q:"lencois maranhenses brazil dunes lagoons"},{name:"Pantanal",q:"pantanal brazil jaguar wetlands wildlife"}],food:["Feijoada","Churrasco","Pão de Queijo","Açaí Bowl","Coxinha","Brigadeiro","Moqueca (Fish Stew)","Caipirinha"],culture:"Brazilian culture is an electric fusion of Indigenous, African, and European influences. Carnival — Rio's Sambadrome spectacle — is the greatest party on Earth. Samba and bossa nova revolutionized global music. Football is not a sport in Brazil — it's a national religion; the Maracanã its cathedral. Brazilian hospitality is legendary worldwide.",flights:[{hub:"Guarulhos (GRU), São Paulo",airlines:["LATAM","Gol","Azul","Air France"]},{hub:"Rio Galeão (GIG), Rio de Janeiro",airlines:["LATAM","Gol","Azul","Emirates"]},{hub:"Brasília (BSB)",airlines:["Gol","Azul","LATAM"]}]},
  ZAR:{code:"ZA",name:"South Africa",capital:"Pretoria",emoji:"🌿",theme:{bg:"#010805",accent:"#007A4D",secondary:"#FFB81C"},history:"South Africa's history begins with the San people, among the world's oldest cultures. Dutch settlers arrived at the Cape in 1652. The apartheid system of racial segregation (1948–1994) became one of history's great moral crises. Nelson Mandela's release (1990) and the first democratic elections (1994) represented one of history's most celebrated peaceful transitions.",places:["Table Mountain, Cape Town","Kruger National Park","Cape of Good Hope","Robben Island","Drakensberg Mountains","Victoria & Alfred Waterfront","Garden Route, Western Cape","Blyde River Canyon","Soweto, Johannesburg","Boulders Beach (Penguins)","Stellenbosch Wine Region","Addo Elephant Park","iSimangaliso Wetland Park","Hluhluwe-iMfolozi Park","Kgalagadi Transfrontier Park","Pilanesberg National Park","uKhahlamba Drakensberg Park","Valley of Desolation","Mapungubwe National Park","Sterkfontein Caves"],cities:[{name:"Cape Town",q:"cape town table mountain south africa"},{name:"Johannesburg",q:"johannesburg skyline south africa city"},{name:"Durban",q:"durban south africa beach golden mile"},{name:"Pretoria",q:"pretoria jacaranda south africa city"},{name:"Stellenbosch",q:"stellenbosch wine south africa vineyard mountains"},{name:"Knysna",q:"knysna south africa heads lagoon garden route"},{name:"Hermanus",q:"hermanus whale watching south africa coast"},{name:"Plettenberg Bay",q:"plettenberg bay south africa beach lagoon"},{name:"Bloemfontein",q:"bloemfontein south africa roses city"},{name:"Kimberley",q:"kimberley big hole diamonds south africa"},{name:"Pilanesberg",q:"pilanesberg national park south africa safari"},{name:"Kruger",q:"kruger park south africa safari elephant sunset"},{name:"Soweto",q:"soweto south africa vilakazi street church"},{name:"Franschhoek",q:"franschhoek south africa wine mountains french"},{name:"George",q:"george garden route south africa"},{name:"East London",q:"east london south africa beach city"},{name:"Rustenburg",q:"rustenburg south africa platinum city"},{name:"Mossel Bay",q:"mossel bay south africa coast lighthouse"},{name:"Graskop",q:"graskop blyde canyon south africa panorama"},{name:"Port Elizabeth",q:"gqeberha port elizabeth south africa beach"}],food:["Braai (BBQ)","Bobotie","Bunny Chow","Biltong","Boerewors","Malva Pudding","Melktert (Milk Tart)","Chakalaka"],culture:"South Africa's culture is as diverse as its 11 official languages. Ubuntu (I am because we are) is the nation's moral philosophy. The Zulu, Xhosa, Sotho cultures retain vibrant traditions in music, dance, and art. South African jazz, township house music (kwaito), and Afrikaans folk music all coexist in this remarkable rainbow nation.",flights:[{hub:"OR Tambo (JNB), Johannesburg",airlines:["South African Airways","Kulula","FlySafair","Air India"]},{hub:"Cape Town (CPT)",airlines:["South African Airways","FlySafair","Mango","British Airways"]},{hub:"Durban (DUR)",airlines:["FlySafair","South African Airways","Airlink"]}]},
  MXN:{code:"MX",name:"Mexico",capital:"Mexico City",emoji:"🌮",theme:{bg:"#0a1300",accent:"#006847",secondary:"#CE1126"},history:"Mexico is home to the Olmec, Maya, and Aztec civilizations. The Aztec capital Tenochtitlan was one of the world's largest cities when Cortés arrived in 1519. Spanish colonization (1521–1821) forged a mestizo culture. The Mexican Revolution (1910–1920) shaped the modern state. Today Mexico is Latin America's second-largest economy and a cultural powerhouse.",places:["Chichen Itza, Yucatán","Teotihuacan Pyramids","Palenque, Chiapas","Copper Canyon","Cenotes of Yucatán","Oaxacan Ruins of Monte Albán","Frida Kahlo Museum","Tulum Ruins, Quintana Roo","Guadalajara Historic Center","Monarch Butterfly Sanctuary","Zócalo, Mexico City","Guanajuato Historic City","Sumidero Canyon, Chiapas","Mariachis of Plaza Garibaldi","Hierve el Agua, Oaxaca","El Tajín, Veracruz","Uxmal, Yucatán","Cholula Church & Pyramid","Xochimilco Floating Gardens","Baja California Whale Watching"],cities:[{name:"Mexico City",q:"mexico city cdmx zocalo palacio night"},{name:"Cancún",q:"cancun mexico beach turquoise caribbean"},{name:"Guadalajara",q:"guadalajara jalisco mexico tequila cathedral"},{name:"Oaxaca",q:"oaxaca mexico colorful colonial market"},{name:"Monterrey",q:"monterrey mexico mountains cerro silla city"},{name:"Puebla",q:"puebla mexico tiles talavera church"},{name:"San Cristóbal",q:"san cristobal de las casas chiapas mexico"},{name:"Guanajuato",q:"guanajuato mexico colorful hillside city"},{name:"Tulum",q:"tulum ruins mexico caribbean turquoise"},{name:"Merida",q:"merida yucatan mexico colonial white city"},{name:"Puerto Vallarta",q:"puerto vallarta mexico beach malecon"},{name:"San Miguel",q:"san miguel de allende mexico church colorful"},{name:"Copper Canyon",q:"copper canyon chihuahua mexico train"},{name:"Taxco",q:"taxco mexico silver church hillside"},{name:"Teotihuacan",q:"teotihuacan pyramids mexico sun moon"},{name:"Chichen Itza",q:"chichen itza pyramid yucatan mexico"},{name:"Playa del Carmen",q:"playa del carmen mexico beach 5th avenue"},{name:"Loreto",q:"loreto baja california sur mexico sea cortez"},{name:"Zacatecas",q:"zacatecas mexico silver mine cathedral"},{name:"Queretaro",q:"queretaro mexico aqueduct colonial city"}],food:["Tacos al Pastor","Mole Negro","Chiles en Nogada","Pozole","Tamales","Guacamole","Elotes (Street Corn)","Churros con Chocolate"],culture:"Mexican culture is one of the world's most vibrant. Día de los Muertos is perhaps the world's most profound celebration of mortality and memory. Mariachi music, Diego Rivera, and Frida Kahlo gave the world a politically charged artistic vision. Mexican cuisine — UNESCO-listed — is a complex symphony of chilies, corn, chocolate, and spice that influenced the entire world.",flights:[{hub:"AICM (MEX), Mexico City",airlines:["Aeroméxico","Volaris","VivaAerobus","Interjet"]},{hub:"Cancún (CUN)",airlines:["Aeroméxico","Volaris","United","Delta"]},{hub:"Guadalajara (GDL)",airlines:["Aeroméxico","VivaAerobus","Volaris"]}]},
  KRW:{code:"KR",name:"South Korea",capital:"Seoul",emoji:"🌸",theme:{bg:"#050010",accent:"#003478",secondary:"#CD2E3A"},history:"The Korean Peninsula has been inhabited for over 700,000 years. The Joseon Dynasty (1392–1897) shaped Korea's Confucian culture and created Hangul, the phonetic Korean alphabet, in 1443. Japanese annexation (1910–1945) was a defining trauma. The Korean War (1950–1953) divided the peninsula. South Korea's 'Miracle on the Han River' saw it transform from one of the world's poorest nations to the 12th-largest economy within 50 years.",places:["Gyeongbokgung Palace, Seoul","Jeju Island Hallasan","Bukchon Hanok Village, Seoul","DMZ (Demilitarized Zone)","Changdeokgung Palace","Seoraksan National Park","Busan Gamcheon Culture Village","N Seoul Tower (Namsan)","Hwaseong Fortress, Suwon","Jeonju Hanok Village","Haeinsa Temple","Boseong Green Tea Fields","Dongdaemun Design Plaza","Jogyesa Buddhist Temple","Seokguram Grotto & Bulguksa Temple","Gangnam District, Seoul","Myeongdong Shopping, Seoul","Lotte World Tower, Seoul","Andong Hahoe Folk Village","Dadohaehaesang National Park"],cities:[{name:"Seoul",q:"seoul korea gyeongbokgung palace night"},{name:"Busan",q:"busan korea gamcheon village beach port"},{name:"Jeju",q:"jeju island korea hallasan waterfalls"},{name:"Gyeongju",q:"gyeongju korea ancient capital tumuli"},{name:"Jeonju",q:"jeonju hanok village korea traditional"},{name:"Incheon",q:"incheon korea songdo smart city skyline"},{name:"Suwon",q:"suwon hwaseong fortress korea wall"},{name:"Andong",q:"andong hahoe village korea autumn"},{name:"Sokcho",q:"sokcho seoraksan korea national park"},{name:"Gangneung",q:"gangneung korea coffee beach east sea"},{name:"Gwangju",q:"gwangju korea asia culture city biennale"},{name:"Daejeon",q:"daejeon korea science expoworld city"},{name:"Daegu",q:"daegu korea dongseongno city modern"},{name:"Chuncheon",q:"chuncheon korea lake water spring"},{name:"Boseong",q:"boseong green tea fields plantation korea"},{name:"Yeosu",q:"yeosu korea sea bridge maritime night"},{name:"Ulsan",q:"ulsan korea industrial city coast"},{name:"Namhae",q:"namhae island korea german village"},{name:"Damyang",q:"damyang bamboo korea metasequoia road"},{name:"Tongyeong",q:"tongyeong korea marina city south sea"}],food:["Kimchi","Bibimbap","Korean BBQ (KBBQ)","Tteokbokki","Bibim Naengmyeon","Samgyeopsal","Japchae","Haemul Pajeon"],culture:"South Korean culture is one of the 21st century's great success stories. K-pop groups like BTS and BLACKPINK command billion-strong global fandoms. Films like Parasite won the first non-English Best Picture Oscar. Korean skincare (K-beauty) transformed the global cosmetics industry. Confucian values of education, respect, and diligence coexist with a fierce, irreverent youth culture rewriting global entertainment.",flights:[{hub:"Incheon (ICN), Seoul",airlines:["Korean Air","Asiana Airlines","Jin Air","Air India"]},{hub:"Gimpo (GMP), Seoul",airlines:["Korean Air","Asiana","T'way Air","Jeju Air"]},{hub:"Busan (PUS)",airlines:["Korean Air","Asiana","Air Busan","Jin Air"]}]},
  NZD:{code:"NZ",name:"New Zealand",capital:"Wellington",emoji:"🥝",theme:{bg:"#000a0d",accent:"#00B5C5",secondary:"#BB0000"},history:"Māori peoples settled New Zealand (Aotearoa) about 700 years ago, navigating across the Pacific from Eastern Polynesia. British colonization accelerated after the Treaty of Waitangi (1840). New Zealand was the first country in the world to give women the right to vote (1893). The Lord of the Rings trilogy made NZ's landscapes internationally famous. Today it's a progressive, outdoor-oriented democracy undergoing a deep reckoning with its Māori heritage.",places:["Fiordland/Milford Sound","Tongariro Alpine Crossing","Bay of Islands","Rotorua Geothermal & Māori Culture","Abel Tasman National Park","Franz Josef Glacier","Waitomo Glowworm Caves","Queenstown Adventure Capital","Mount Cook (Aoraki) NP","Hobbiton, Matamata","Te Papa Museum, Wellington","Cape Reinga","Coromandel Peninsula","Marlborough Sounds","Wai-O-Tapu Thermal Wonderland","Cathedral Cove, Hahei","Lake Tekapo Stargazing","Dunedin's Otago Peninsula","Fox Glacier, Westland","Stewart Island (Rakiura)"],cities:[{name:"Auckland",q:"auckland new zealand sky tower harbour"},{name:"Wellington",q:"wellington new zealand harbour te papa"},{name:"Queenstown",q:"queenstown new zealand adventure lake mountains"},{name:"Christchurch",q:"christchurch new zealand city cathedral"},{name:"Rotorua",q:"rotorua new zealand geothermal maori"},{name:"Dunedin",q:"dunedin new zealand train station scotland"},{name:"Hamilton",q:"hamilton new zealand waikato river gardens"},{name:"Milford Sound",q:"milford sound new zealand fiord mitre peak"},{name:"Taupo",q:"taupo lake new zealand volcanic island"},{name:"Nelson",q:"nelson new zealand sunshine golden bay"},{name:"Wanaka",q:"wanaka lake southern alps new zealand willow"},{name:"Napier",q:"napier art deco new zealand hawkes bay"},{name:"Bay of Islands",q:"bay of islands new zealand beach sailboat"},{name:"Kaikoura",q:"kaikoura new zealand whale watching sea"},{name:"Invercargill",q:"invercargill southland new zealand heritage"},{name:"Tauranga",q:"tauranga mount maunganui beach new zealand"},{name:"Palmerston North",q:"palmerston north new zealand square city"},{name:"Franz Josef",q:"franz josef glacier new zealand rainforest"},{name:"Fox Glacier",q:"fox glacier westland new zealand ice"},{name:"Abel Tasman",q:"abel tasman national park new zealand beach kayak"}],food:["Hangi (Earth Oven)","Pavlova","Lamb Roast","Green-Lipped Mussels","Hokey Pokey Ice Cream","Whitebait Fritters","Rewena Bread","Flat White Coffee"],culture:"New Zealand's culture is defined by its Māori heritage and Pacific identity. The haka war dance, tā moko facial tattoos, and wharenui meeting houses are living traditions. The All Blacks rugby team is arguably the most successful sports team in history. Kiwis are defined by modesty, outdoor adventure, environmental consciousness, and black-humored resilience.",flights:[{hub:"Auckland (AKL)",airlines:["Air New Zealand","Qantas","Jetstar","Singapore Airlines"]},{hub:"Christchurch (CHC)",airlines:["Air New Zealand","Jetstar","Singapore Airlines"]},{hub:"Wellington (WLG)",airlines:["Air New Zealand","Jetstar","Sounds Air"]}]},
  THB:{code:"TH",name:"Thailand",capital:"Bangkok",emoji:"🐘",theme:{bg:"#0f0800",accent:"#A51931",secondary:"#F4BC00"},history:"Thailand — the 'Land of the Free' — is the only Southeast Asian nation never colonized by a European power. The Sukhothai Kingdom (1238–1438) established Thai culture and the Thai script. Bangkok was founded as the capital in 1782. King Chulalongkorn modernized Thailand while fending off colonial pressures. Today Thailand is Southeast Asia's second-largest economy and a globally beloved tourist destination.",places:["Wat Phra Kaew (Emerald Buddha)","Grand Palace, Bangkok","Doi Inthanon NP, Chiang Mai","Maya Bay (The Beach), Ko Phi Phi","Chiang Mai Old City","Sukhothai Historical Park","Ayutthaya Historical Park","Phang Nga Bay (James Bond Island)","Elephant Sanctuaries, Chiang Rai","Wat Arun (Temple of Dawn)","Floating Markets, Bangkok","Ko Samui & Ko Tao Islands","Khao Sok National Park","White Temple (Wat Rong Khun)","Erawan National Park","Chatuchak Weekend Market","Pai Canyon & Waterfalls","Similan Islands NP","Kanchanaburi Bridge over Kwai","Railay Beach, Krabi"],cities:[{name:"Bangkok",q:"bangkok thailand temple grand palace wat"},{name:"Chiang Mai",q:"chiang mai thailand temple mountains"},{name:"Phuket",q:"phuket thailand beach island bay"},{name:"Ko Samui",q:"ko samui thailand beach palm coconut"},{name:"Pattaya",q:"pattaya thailand beach city coast"},{name:"Hua Hin",q:"hua hin thailand beach palace resort"},{name:"Ayutthaya",q:"ayutthaya thailand ancient ruins temple"},{name:"Krabi",q:"krabi thailand limestone cliffs beach"},{name:"Chiang Rai",q:"chiang rai thailand white temple blue temple"},{name:"Ko Phi Phi",q:"ko phi phi thailand turquoise beach island"},{name:"Pai",q:"pai northern thailand valley mountains"},{name:"Kanchanaburi",q:"kanchanaburi bridge river kwai thailand"},{name:"Sukhothai",q:"sukhothai thailand ancient kingdom ruins"},{name:"Ko Lanta",q:"ko lanta thailand island beach"},{name:"Khao Yai",q:"khao yai national park thailand jungle"},{name:"Phang Nga",q:"phang nga bay thailand james bond island"},{name:"Railay Beach",q:"railay beach krabi thailand kayak limestone"},{name:"Mae Hong Son",q:"mae hong son thailand mountains border myanmar"},{name:"Lampang",q:"lampang thailand horse cart temple"},{name:"Ko Chang",q:"ko chang trat thailand island jungle beach"}],food:["Pad Thai","Tom Yum Kung","Green Curry","Som Tum (Papaya Salad)","Massaman Curry","Mango Sticky Rice","Khao Man Gai","Thai Basil Chicken"],culture:"Thai culture is built on the twin pillars of Buddhism and the monarchy, both treated with enormous respect. The 'wai' greeting conveys profound layers of social hierarchy. Thai festivals are world-famous: Songkran (Thai New Year water festival) turns streets into a nationwide water fight. Thai massage, recognized by UNESCO, has 2,500-year-old roots in Ayurvedic medicine.",flights:[{hub:"Suvarnabhumi (BKK), Bangkok",airlines:["Thai Airways","Bangkok Airways","Nok Air","Air India"]},{hub:"Don Mueang (DMK), Bangkok",airlines:["AirAsia","Nok Air","Lion Air","Scoot"]},{hub:"Phuket (HKT)",airlines:["Bangkok Airways","Thai Airways","AirAsia","Jetstar Asia"]}]},
  TRY:{code:"TR",name:"Turkey",capital:"Ankara",emoji:"🕌",theme:{bg:"#0a0000",accent:"#E30A17",secondary:"#FFFFFF"},history:"Turkey straddles two continents and 10,000 years of history. Anatolia was home to the Hittite Empire, Troy, and some of humanity's earliest cities. Constantinople (modern Istanbul) was the Roman Empire's second capital. The Ottoman Empire (1299–1922) at its zenith controlled vast territories from Vienna to Baghdad. Mustafa Kemal Atatürk founded the modern secular Republic of Turkey in 1923, implementing sweeping reforms including the Latin alphabet and women's suffrage.",places:["Hagia Sophia, Istanbul","Cappadocia Fairy Chimneys","Blue Mosque (Sultanahmet)","Topkapi Palace, Istanbul","Ephesus Ancient City","Pamukkale Thermal Pools","Galata Tower, Istanbul","Mount Ararat","Ani Ruins, Kars","Sumela Monastery, Trabzon","Lycian Coast & Ölüdeniz","Troy Archaeological Site","Hierapolis, Pamukkale","Göbekli Tepe (World's Oldest Temple)","Bosphorus Strait, Istanbul","Grand Bazaar, Istanbul","Nemrut Mountain (Giant Heads)","Dolmabahçe Palace","Safranbolu Historic Town","Myra Rock Tombs, Antalya"],cities:[{name:"Istanbul",q:"istanbul turkey bosphorus hagia sophia night"},{name:"Cappadocia",q:"cappadocia turkey hot air balloon fairy chimneys"},{name:"Antalya",q:"antalya turkey old town harbor mediterranean"},{name:"Izmir",q:"izmir turkey kordon seafront bay"},{name:"Bodrum",q:"bodrum turkey aegean sea castle"},{name:"Ankara",q:"ankara turkey ataturk mausoleum city"},{name:"Pamukkale",q:"pamukkale turkey cotton castle white thermal"},{name:"Ephesus",q:"ephesus turkey ancient ruins library celsus"},{name:"Trabzon",q:"trabzon turkey sumela monastery black sea"},{name:"Göreme",q:"goreme cappadocia turkey cave churches"},{name:"Ölüdeniz",q:"oludeniz turkey turquoise beach lagoon paraglide"},{name:"Kusadasi",q:"kusadasi turkey aegean cruise port"},{name:"Bursa",q:"bursa turkey green mosque silk ottoman"},{name:"Konya",q:"konya turkey rumi dervish whirling"},{name:"Marmaris",q:"marmaris turkey marina bay aegean"},{name:"Kayseri",q:"kayseri turkey erciyes mountain city"},{name:"Safranbolu",q:"safranbolu turkey ottoman wooden house village"},{name:"Alanya",q:"alanya turkey castle cliffs beach coast"},{name:"Sumela",q:"sumela monastery trabzon turkey cliff valley"},{name:"Nemrut",q:"nemrut mountain turkey giant heads sunrise"}],food:["Döner Kebab","Baklava","İskender Kebap","Meze Platter","Köfte","Menemen (Eggs)","Lahmacun","Simit (Sesame Bread)"],culture:"Turkish culture is the living inheritance of Byzantine, Ottoman, and Anatolian civilizations. Turkish hospitality is legendary — refusing tea is almost impossible. The tea ritual (çay) and coffee culture (UNESCO-listed) structure daily social life. Whirling dervishes and the haunting call to prayer echo from minarets. Istanbul's position as a meeting of two worlds makes it one of humanity's most extraordinary cities.",flights:[{hub:"Istanbul Airport (IST)",airlines:["Turkish Airlines","Pegasus Airlines","SunExpress","Air India"]},{hub:"Sabiha Gökçen (SAW), Istanbul",airlines:["Pegasus Airlines","Corendon","Wizz Air"]},{hub:"Antalya (AYT)",airlines:["Turkish Airlines","Pegasus","SunExpress","Corendon"]}]},
  SAR:{code:"SA",name:"Saudi Arabia",capital:"Riyadh",emoji:"🌙",theme:{bg:"#040a00",accent:"#006C35",secondary:"#FFFFFF"},history:"The Arabian Peninsula is the birthplace of Islam (610 AD). The Prophet Muhammad united warring Arab tribes; within a century the Islamic Caliphate stretched from Spain to Central Asia. The modern Kingdom of Saudi Arabia was established in 1932. Oil discovery in 1938 transformed the desert kingdom into one of the world's wealthiest nations. Saudi Vision 2030, launched in 2016, aims to diversify the economy beyond oil and open the country to tourism.",places:["Masjid al-Haram, Mecca","Al-Masjid an-Nabawi, Medina","Al-Hijr (Madain Saleh)","Edge of the World (Jebel Fihrayn)","Diriyah (first Saudi capital)","Kingdom Centre Tower, Riyadh","Al-Ula Ancient City & Rock Art","Asir National Park","Red Sea coastline & coral reefs","Farasan Islands (Red Sea)","Al-Ahsa Oasis (UNESCO)","Rijal Almaa Heritage Village","Jeddah Historic District (Al-Balad)","Tabuk Mountains","Al Wahbah Volcanic Crater","Masmak Fortress, Riyadh","Taif (City of Roses)","Empty Quarter (Rub' al Khali)","Qaisumah Oasis","Shaqra Historical Village"],cities:[{name:"Riyadh",q:"riyadh saudi arabia kingdom centre skyline"},{name:"Jeddah",q:"jeddah saudi arabia corniche red sea"},{name:"Mecca",q:"mecca saudi arabia grand mosque kaaba"},{name:"Medina",q:"medina saudi arabia prophet mosque nabawi"},{name:"Al-Ula",q:"al ula saudi arabia ancient rock nabataean"},{name:"Diriyah",q:"diriyah riyadh saudi arabia old town mud"},{name:"NEOM",q:"neom saudi arabia futuristic project coast"},{name:"Tabuk",q:"tabuk mountains saudi arabia canyon wadi"},{name:"Asir",q:"asir mountains saudi arabia cloud green terraces"},{name:"Dammam",q:"dammam saudi arabia eastern province sea"},{name:"Abha",q:"abha asir region saudi arabia cool mountains"},{name:"Taif",q:"taif saudi arabia roses mountains orchards"},{name:"Madain Saleh",q:"madain saleh hegra petra nabataean tombs"},{name:"Farasan Islands",q:"farasan islands red sea saudi arabia beach"},{name:"Al Ahsa",q:"al ahsa oasis eastern saudi arabia palm"},{name:"Buraydah",q:"buraydah qassim saudi arabia city market"},{name:"Yanbu",q:"yanbu saudi arabia port red sea beach"},{name:"Red Sea Coast",q:"saudi arabia red sea coast coral reef diving"},{name:"Empty Quarter",q:"empty quarter rub al khali saudi dunes sunset"},{name:"Edge of World",q:"jebel fihrayn edge of the world riyadh"}],food:["Kabsa (National Dish)","Mandi (Slow-cooked Lamb)","Jareesh (Wheat Porridge)","Saleeg (White Rice)","Harees","Mutabbaq (Stuffed Pancake)","Samboosa","Arabic Coffee & Dates"],culture:"Saudi culture is shaped by Islam, Bedouin traditions, and rapid modernization under Vision 2030. Hospitality (karam) is a fundamental value — guests must be offered coffee and dates. Arabic calligraphy is a revered art form. Women now drive, attend concerts, and participate visibly in public life following 2017 reforms. The Empty Quarter — the world's largest unbroken sand desert — shapes the Arab imagination.",flights:[{hub:"King Abdulaziz (JED), Jeddah",airlines:["Saudia","Flyadeal","Flynas","Air India"]},{hub:"King Khalid (RUH), Riyadh",airlines:["Saudia","Flynas","Flyadeal","Emirates"]},{hub:"King Fahd (DMM), Dammam",airlines:["Saudia","Flynas","Oman Air"]}]},
};

const CURRENCY_LIST = Object.keys(COUNTRY_DATA);

// ─── AI CITY INFO ──────────────────────────────────────────────────────────────
function AICityInfo({ city, countryName, theme }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true); setError(null); setInfo(null);
    fetch("https://api.anthropic.com/v1/messages", {
      method:"POST", signal:ctrl.signal,
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        model:"claude-sonnet-4-20250514", max_tokens:1000,
        messages:[{role:"user",content:`Give a rich Wikipedia-style overview of ${city.name}, ${countryName}. Return ONLY valid JSON (no markdown fences) with: intro (2-3 sentence overview), population (string), geography (string), attractions (array of {name,fact} with top 3 sights), culturalFact (a surprising insider fact).`}]
      })
    })
    .then(r=>r.json())
    .then(data=>{ const t=data.content?.[0]?.text||""; setInfo(JSON.parse(t.replace(/```json|```/g,"").trim())); })
    .catch(e=>{ if(e.name!=="AbortError") setError("Could not load AI insights."); })
    .finally(()=>setLoading(false));
    return ()=>ctrl.abort();
  }, [city.name, countryName]);

  const p={padding:"0 18px 18px"};
  if(loading) return <div style={{...p,textAlign:"center",color:"rgba(255,255,255,0.42)",fontSize:13,paddingTop:14}}><span style={{display:"inline-block",width:15,height:15,border:`2px solid ${theme.accent}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.7s linear infinite",marginRight:8,verticalAlign:"middle"}}/>Loading AI city insights…</div>;
  if(error) return <p style={{...p,color:"rgba(255,255,255,0.28)",fontSize:12,paddingTop:10}}>{error}</p>;
  if(!info) return null;
  return (
    <div style={p}>
      <div style={{background:`${theme.accent}12`,border:`1px solid ${theme.accent}25`,borderRadius:12,padding:"11px 13px",marginBottom:9}}>
        <p style={{fontSize:13,color:"rgba(255,255,255,0.83)",lineHeight:1.68,margin:0}}>{info.intro}</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:9}}>
        {[{l:"Population",v:info.population},{l:"Geography",v:info.geography}].map((item,i)=>(
          <div key={i} style={{background:"rgba(255,255,255,0.05)",borderRadius:11,padding:"9px 11px"}}>
            <p style={{fontSize:10,color:"rgba(255,255,255,0.36)",textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 3px"}}>{item.l}</p>
            <p style={{fontSize:12,color:"rgba(255,255,255,0.8)",margin:0,lineHeight:1.4}}>{item.v}</p>
          </div>
        ))}
      </div>
      {info.attractions?.length>0&&(
        <div style={{marginBottom:9}}>
          <p style={{fontSize:10,color:"rgba(255,255,255,0.36)",textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 6px"}}>Must-See Attractions</p>
          {info.attractions.map((a,i)=>(
            <div key={i} style={{display:"flex",gap:7,marginBottom:5,alignItems:"flex-start"}}>
              <span style={{color:theme.accent,fontSize:11,flexShrink:0,lineHeight:"17px"}}>◆</span>
              <p style={{fontSize:12,color:"rgba(255,255,255,0.78)",margin:0,lineHeight:1.5}}><strong style={{color:"#fff"}}>{a.name}</strong> — {a.fact}</p>
            </div>
          ))}
        </div>
      )}
      {info.culturalFact&&(
        <div style={{background:`${theme.secondary}16`,border:`1px solid ${theme.secondary}25`,borderLeft:`3px solid ${theme.secondary}`,borderRadius:"0 11px 11px 0",padding:"9px 11px"}}>
          <p style={{fontSize:10,color:"rgba(255,255,255,0.36)",textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 3px"}}>Did You Know?</p>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.83)",margin:0,lineHeight:1.6}}>{info.culturalFact}</p>
        </div>
      )}
    </div>
  );
}

// ─── CITY MODAL ────────────────────────────────────────────────────────────────
function CityModal({ city, theme, countryName, onClose }) {
  const [imgErr,setImgErr]=useState(false);
  const isMobile=useIsMobile();
  const src=imgErr?fallbackImg(city.name):cityImg(city.q);
  const imgH=isMobile?200:260;

  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:999,display:"flex",alignItems:isMobile?"flex-end":"center",justifyContent:"center",padding:isMobile?0:20,background:"rgba(0,0,0,0.87)",backdropFilter:"blur(14px)"}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:540,borderRadius:isMobile?"22px 22px 0 0":26,overflow:"hidden",border:`2px solid ${theme.accent}55`,boxShadow:`0 0 50px ${theme.accent}28,0 30px 60px rgba(0,0,0,0.9)`,maxHeight:isMobile?"90vh":"87vh",overflowY:"auto",background:"#0a0a0a",WebkitOverflowScrolling:"touch"}}>
        <div style={{background:`radial-gradient(circle at 50% 0%,${theme.accent}20 0%,#0a0a0a 60%)`}}>
          {/* Image */}
          <div style={{position:"relative",height:imgH}}>
            <img src={src} alt={city.name} onError={()=>setImgErr(true)} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.95) 0%,rgba(0,0,0,0.08) 52%,transparent 100%)"}}/>
            <svg viewBox={`0 0 540 ${imgH}`} preserveAspectRatio="none" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",opacity:0.12}}>
              <ellipse cx="270" cy={imgH/2} rx="75" ry={imgH*0.47} fill="none" stroke={theme.accent} strokeWidth="1.5"/>
              <ellipse cx="270" cy={imgH/2} rx="155" ry={imgH*0.47} fill="none" stroke={theme.accent} strokeWidth="1"/>
              <ellipse cx="270" cy={imgH/2} rx="235" ry={imgH*0.47} fill="none" stroke={theme.accent} strokeWidth="0.7"/>
              <line x1="0" y1={imgH*0.25} x2="540" y2={imgH*0.25} stroke={theme.accent} strokeWidth="0.7"/>
              <line x1="0" y1={imgH*0.5} x2="540" y2={imgH*0.5} stroke={theme.accent} strokeWidth="1"/>
              <line x1="0" y1={imgH*0.75} x2="540" y2={imgH*0.75} stroke={theme.accent} strokeWidth="0.7"/>
            </svg>
            <button onClick={onClose} style={{position:"absolute",top:11,right:11,width:32,height:32,borderRadius:"50%",background:"rgba(0,0,0,0.65)",backdropFilter:"blur(4px)",border:"none",color:"#fff",fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
            <div style={{position:"absolute",top:11,left:11,padding:"5px 11px",borderRadius:18,background:`${theme.accent}cc`,color:"#fff",fontSize:11,fontWeight:700}}>{countryName}</div>
            <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"16px 18px"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:2}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:theme.accent,boxShadow:`0 0 7px ${theme.accent}`}}/>
                <span style={{fontSize:10,letterSpacing:"0.12em",textTransform:"uppercase",color:"rgba(255,255,255,0.45)"}}>City Explorer</span>
              </div>
              <div style={{fontSize:isMobile?26:32,fontWeight:900,color:"#fff",textShadow:`0 0 32px ${theme.accent}45`,letterSpacing:"-0.02em"}}>{city.name}</div>
            </div>
          </div>
          {/* Action Buttons */}
          <div style={{display:"flex",gap:7,padding:"13px 18px 5px",flexWrap:"wrap"}}>
            {[
              {href:`https://en.wikipedia.org/wiki/${encodeURIComponent(city.name)}`,label:"📖 Wikipedia",pr:true},
              {href:`https://www.google.com/search?q=${encodeURIComponent(city.name+" "+countryName+" travel guide")}`,label:"🌐 Google"},
              {href:`https://www.google.com/maps/search/${encodeURIComponent(city.name+" "+countryName)}`,label:"📍 Maps"},
            ].map((btn,i)=>(
              <a key={i} href={btn.href} target="_blank" rel="noopener noreferrer"
                style={{display:"flex",alignItems:"center",gap:5,padding:"7px 15px",borderRadius:28,background:btn.pr?theme.accent:"rgba(255,255,255,0.08)",border:btn.pr?"none":"1px solid rgba(255,255,255,0.16)",color:"#fff",textDecoration:"none",fontSize:12,fontWeight:btn.pr?700:400}}>
                {btn.label}
              </a>
            ))}
          </div>
          <AICityInfo city={city} countryName={countryName} theme={theme}/>
        </div>
      </div>
    </div>
  );
}

// ─── CITY TILE ─────────────────────────────────────────────────────────────────
function CityTile({ city, theme, onClick }) {
  const [src,setSrc]=useState(cityImg(city.q));
  const [loaded,setLoaded]=useState(false);
  const [err,setErr]=useState(false);
  const [hover,setHover]=useState(false);
  return (
    <div onClick={onClick} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
      style={{position:"relative",borderRadius:13,overflow:"hidden",height:100,border:`1px solid ${theme.accent}${hover?"50":"20"}`,cursor:"pointer",background:"#111",transform:hover?"scale(1.04)":"scale(1)",transition:"transform 0.2s,border-color 0.2s",flexShrink:0}}>
      {!loaded&&<div style={{position:"absolute",inset:0,background:`linear-gradient(135deg,${theme.accent}20,${theme.secondary}10)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🏙️</div>}
      <img src={src} alt={city.name} loading="lazy"
        onLoad={()=>setLoaded(true)}
        onError={()=>{if(!err){setErr(true);setSrc(fallbackImg(city.name));}}}
        style={{width:"100%",height:"100%",objectFit:"cover",display:"block",opacity:loaded?1:0,transition:"opacity 0.4s"}}/>
      <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.88) 0%,transparent 55%)"}}/>
      {hover&&<div style={{position:"absolute",inset:0,background:`${theme.accent}1e`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>🤖</div>}
      <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"6px 8px"}}>
        <p style={{fontSize:11,fontWeight:700,color:"#fff",margin:0,lineHeight:1.2,textShadow:"0 1px 4px rgba(0,0,0,0.9)"}}>{city.name}</p>
      </div>
    </div>
  );
}

// ─── CITIES SECTION ────────────────────────────────────────────────────────────
function CitiesSection({ cities, theme, countryName }) {
  const [sel,setSel]=useState(null);
  const isMobile=useIsMobile();
  return (
    <div>
      <p style={{fontSize:11,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:11,color:"rgba(255,255,255,0.4)"}}>🏙️ Cities · tap for AI city guide</p>
      <div style={{display:"grid",gap:8,gridTemplateColumns:`repeat(auto-fill,minmax(${isMobile?110:130}px,1fr))`}}>
        {cities.map((city,i)=><CityTile key={i} city={city} theme={theme} onClick={()=>setSel(city)}/>)}
      </div>
      {sel&&<CityModal city={sel} theme={theme} countryName={countryName} onClose={()=>setSel(null)}/>}
    </div>
  );
}

// ─── INFO SECTIONS ─────────────────────────────────────────────────────────────
const labelStyle={fontSize:11,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:11,color:"rgba(255,255,255,0.4)"};

function PlacesSection({places,theme}){return(<div><p style={labelStyle}>🏛️ Famous Places</p><div style={{display:"grid",gap:7,gridTemplateColumns:"repeat(auto-fill,minmax(185px,1fr))"}}>{places.map((p,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:7,padding:"8px 12px",borderRadius:10,fontSize:13,color:"#fff",background:`${theme.accent}10`,border:`1px solid ${theme.accent}20`}}><span style={{color:theme.accent,fontSize:10,flexShrink:0}}>◆</span>{p}</div>)}</div></div>);}

function HistorySection({history,theme}){return(<div><p style={labelStyle}>📜 Country History</p><div style={{padding:"17px 20px",borderRadius:15,fontSize:15,lineHeight:1.85,background:`${theme.accent}0e`,border:`1px solid ${theme.accent}22`,borderLeft:`4px solid ${theme.accent}`,color:"rgba(255,255,255,0.84)"}}>{history}</div></div>);}

function FoodSection({food,theme}){return(<div><p style={labelStyle}>🍽️ Iconic Dishes</p><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{food.map((d,i)=><div key={i} style={{padding:"8px 16px",borderRadius:11,fontSize:13,fontWeight:600,color:"#fff",background:`${theme.accent}18`,border:`1px solid ${theme.accent}32`}}>{d}</div>)}</div></div>);}

function CultureSection({culture,theme}){return(<div><p style={labelStyle}>🎭 Culture & Heritage</p><div style={{padding:"17px 20px",borderRadius:15,fontSize:15,lineHeight:1.85,background:`${theme.secondary}0e`,border:`1px solid ${theme.secondary}25`,borderLeft:`4px solid ${theme.secondary}`,color:"rgba(255,255,255,0.84)"}}>{culture}</div></div>);}

function FlightsSection({flights,theme,countryName}){return(<div><p style={labelStyle}>✈️ Airports & Airlines — {countryName}</p><div style={{display:"flex",flexDirection:"column",gap:9}}>{flights.map((f,i)=><div key={i} style={{padding:"13px 16px",borderRadius:13,background:"rgba(255,255,255,0.04)",border:`1px solid ${theme.accent}26`}}><div style={{display:"flex",alignItems:"center",gap:7,fontWeight:700,fontSize:13,color:"#fff",marginBottom:8}}>🛫 {f.hub}</div><div style={{display:"flex",flexWrap:"wrap",gap:5}}>{f.airlines.map((a,j)=><span key={j} style={{padding:"3px 11px",borderRadius:18,fontSize:12,color:"#fff",background:`${theme.accent}18`,border:`1px solid ${theme.accent}2e`}}>{a}</span>)}</div></div>)}<div style={{padding:"9px 13px",borderRadius:11,fontSize:12,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.09)",color:"rgba(255,255,255,0.45)",lineHeight:1.7}}>💡 From India: Search on Google Flights, Skyscanner, or MakeMyTrip. Best hubs: DEL, BOM, BLR.</div></div></div>);}

// ─── CURRENCY CONVERTER ────────────────────────────────────────────────────────
function CurrencyConverter({ theme }) {
  const [from,setFrom]=useState("USD");
  const [to,setTo]=useState("INR");
  const [amt,setAmt]=useState("1");
  const [rate,setRate]=useState(null);
  const [loading,setLoading]=useState(false);
  const fetchRate=useCallback(async()=>{setLoading(true);try{const res=await fetch(`${BASE_URL}/${from.toLowerCase()}.json`);const data=await res.json();setRate(data[from.toLowerCase()][to.toLowerCase()]);}catch{setRate(null);}finally{setLoading(false);}}, [from,to]);
  useEffect(()=>{fetchRate();},[fetchRate]);
  const conv=rate?(parseFloat(amt||1)*rate).toFixed(2):null;
  return (
    <div style={{borderRadius:20,padding:"18px",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.09)"}}>
      <p style={{fontSize:11,letterSpacing:"0.1em",textTransform:"uppercase",margin:"0 0 11px",color:"rgba(255,255,255,0.33)"}}>💱 Currency Converter</p>
      <div style={{display:"flex",gap:9,marginBottom:11,flexWrap:"wrap",alignItems:"flex-end"}}>
        {[{label:"From",val:from,set:setFrom},{label:"To",val:to,set:setTo}].map((f,i)=>(
          <div key={i} style={{flex:1,minWidth:130}}>
            <p style={{fontSize:10,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:5,color:"rgba(255,255,255,0.36)"}}>{f.label}</p>
            <div style={{position:"relative"}}>
              <img src={`https://flagsapi.com/${COUNTRY_DATA[f.val].code}/flat/32.png`} alt="" style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",width:21,height:14,objectFit:"cover",borderRadius:2,zIndex:1}}/>
              <select value={f.val} onChange={e=>f.set(e.target.value)} style={{width:"100%",paddingLeft:38,paddingRight:9,paddingTop:9,paddingBottom:9,borderRadius:11,color:"#fff",fontSize:13,cursor:"pointer",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.11)",appearance:"none"}}>
                {CURRENCY_LIST.map(c=><option key={c} value={c}>{c} — {COUNTRY_DATA[c].name}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:8}}>
        <input type="number" value={amt} onChange={e=>setAmt(e.target.value)} style={{flex:1,padding:"10px 13px",borderRadius:11,color:"#fff",fontSize:17,fontWeight:700,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.11)"}}/>
        <button onClick={fetchRate} style={{padding:"10px 16px",borderRadius:11,color:"#fff",fontWeight:800,fontSize:13,cursor:"pointer",border:"none",background:theme.accent,flexShrink:0}}>⇄ Go</button>
      </div>
      <div style={{marginTop:9,padding:"10px 14px",borderRadius:11,fontSize:16,fontWeight:800,background:`${theme.accent}16`,border:`1px solid ${theme.accent}32`,color:theme.accent}}>
        {loading?"Fetching…":conv?`${parseFloat(amt||1).toLocaleString()} ${from} = ${conv} ${to}`:"Rate unavailable"}
      </div>
      {rate&&!loading&&<p style={{fontSize:10,textAlign:"right",marginTop:4,color:"rgba(255,255,255,0.26)"}}>1 {from} = {rate.toFixed(6)} {to}</p>}
    </div>
  );
}

// ─── COUNTRY PANEL ─────────────────────────────────────────────────────────────
const TABS=[{k:"cities",l:"🏙️ Cities"},{k:"places",l:"🏛️ Places"},{k:"history",l:"📜 History"},{k:"food",l:"🍽️ Food"},{k:"culture",l:"🎭 Culture"},{k:"flights",l:"✈️ Flights"}];

function CountryPanel({ curr, theme }) {
  const [tab,setTab]=useState("cities");
  const isMobile=useIsMobile();
  const d=COUNTRY_DATA[curr];
  useEffect(()=>setTab("cities"),[curr]);
  return (
    <div style={{borderRadius:20,overflow:"hidden",marginTop:13,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)"}}>
      <div style={{padding:`${isMobile?12:17}px ${isMobile?13:20}px ${isMobile?11:13}px`,borderBottom:"1px solid rgba(255,255,255,0.07)",background:`linear-gradient(135deg,${theme.accent}15,${theme.secondary}0d)`}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
          <img src={`https://flagsapi.com/${d.code}/flat/64.png`} alt={d.name} style={{width:isMobile?40:50,height:isMobile?27:35,objectFit:"cover",borderRadius:6,boxShadow:`0 3px 14px ${theme.accent}38`,flexShrink:0}}/>
          <div style={{minWidth:0}}>
            <h2 style={{fontSize:isMobile?17:21,fontWeight:900,color:"#fff",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name} {d.emoji}</h2>
            <p style={{fontSize:11,color:"rgba(255,255,255,0.4)",margin:"3px 0 0"}}>Capital: {d.capital} · {curr}</p>
          </div>
        </div>
        <div style={{display:"flex",gap:5,overflowX:"auto",paddingBottom:2,scrollbarWidth:"none",WebkitOverflowScrolling:"touch"}}>
          {TABS.map(t=>(
            <button key={t.k} onClick={()=>setTab(t.k)} style={{padding:`${isMobile?"5px 10px":"5px 13px"}`,borderRadius:28,border:"none",cursor:"pointer",fontSize:isMobile?10:12,fontWeight:tab===t.k?700:400,background:tab===t.k?theme.accent:"rgba(255,255,255,0.07)",color:tab===t.k?"#fff":"rgba(255,255,255,0.5)",transition:"all 0.16s",whiteSpace:"nowrap",flexShrink:0}}>
              {t.l}
            </button>
          ))}
        </div>
      </div>
      <div style={{padding:isMobile?13:20}}>
        {tab==="cities"&&<CitiesSection cities={d.cities} theme={theme} countryName={d.name}/>}
        {tab==="places"&&<PlacesSection places={d.places} theme={theme}/>}
        {tab==="history"&&<HistorySection history={d.history} theme={theme}/>}
        {tab==="food"&&<FoodSection food={d.food} theme={theme}/>}
        {tab==="culture"&&<CultureSection culture={d.culture} theme={theme}/>}
        {tab==="flights"&&<FlightsSection flights={d.flights} theme={theme} countryName={d.name}/>}
      </div>
    </div>
  );
}

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────
function Sidebar({ selected, setSelected, theme }) {
  return (
    <div style={{borderRadius:22,padding:9,position:"sticky",top:16,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)"}}>
      <p style={{fontSize:10,letterSpacing:"0.1em",textTransform:"uppercase",paddingLeft:3,marginBottom:7,color:"rgba(255,255,255,0.27)"}}>Currencies ({CURRENCY_LIST.length})</p>
      <div style={{display:"flex",flexDirection:"column",gap:3,overflowY:"auto",maxHeight:"80vh",scrollbarWidth:"none"}}>
        {CURRENCY_LIST.map(curr=>{
          const c=COUNTRY_DATA[curr];const active=selected===curr;
          return (
            <button key={curr} onClick={()=>setSelected(curr)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:12,cursor:"pointer",textAlign:"left",width:"100%",background:active?`${theme.accent}16`:"transparent",border:active?`1.5px solid ${theme.accent}`:"1.5px solid transparent",color:"#fff",transition:"all 0.16s"}}>
              <img src={`https://flagsapi.com/${c.code}/flat/32.png`} alt={c.name} style={{width:24,height:16,objectFit:"cover",borderRadius:3,flexShrink:0}}/>
              <div style={{minWidth:0,flex:1}}>
                <p style={{fontWeight:700,fontSize:11,margin:0}}>{curr}</p>
                <p style={{fontSize:10,margin:0,color:"rgba(255,255,255,0.37)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</p>
              </div>
              <span style={{fontSize:14,flexShrink:0}}>{c.emoji}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── MOBILE DRAWER ─────────────────────────────────────────────────────────────
function MobileDrawer({ selected, setSelected, theme, onClose }) {
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:900,background:"rgba(0,0,0,0.7)",backdropFilter:"blur(8px)"}}>
      <div onClick={e=>e.stopPropagation()} style={{position:"absolute",bottom:0,left:0,right:0,borderRadius:"20px 20px 0 0",background:"#0d0d0d",border:`1px solid ${theme.accent}28`,borderBottom:"none",maxHeight:"78vh",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"11px 15px",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <p style={{fontSize:13,fontWeight:700,color:"#fff",margin:0}}>Select Country / Currency</p>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"#fff",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
        <div style={{overflowY:"auto",padding:8,flex:1,scrollbarWidth:"none",WebkitOverflowScrolling:"touch"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
            {CURRENCY_LIST.map(curr=>{
              const c=COUNTRY_DATA[curr];const active=selected===curr;
              return (
                <button key={curr} onClick={()=>{setSelected(curr);onClose();}} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 11px",borderRadius:12,cursor:"pointer",textAlign:"left",background:active?`${theme.accent}1e`:"rgba(255,255,255,0.05)",border:active?`1.5px solid ${theme.accent}`:"1.5px solid transparent",color:"#fff",transition:"all 0.14s"}}>
                  <img src={`https://flagsapi.com/${c.code}/flat/32.png`} alt={c.name} style={{width:24,height:16,objectFit:"cover",borderRadius:3,flexShrink:0}}/>
                  <div style={{minWidth:0,flex:1}}>
                    <p style={{fontWeight:700,fontSize:11,margin:0}}>{curr}</p>
                    <p style={{fontSize:10,margin:0,color:"rgba(255,255,255,0.36)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [selected,setSelected]=useState("USD");
  const [drawerOpen,setDrawerOpen]=useState(false);
  const isMobile=useIsMobile();
  const theme=COUNTRY_DATA[selected].theme;
  const d=COUNTRY_DATA[selected];

  return (
    <div style={{minHeight:"100vh",color:"#fff",fontFamily:"'Inter',system-ui,sans-serif",background:theme.bg,transition:"background 0.9s ease"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;height:3px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.14);border-radius:3px;}
        select option{background:#1a1a2e;color:#fff;}
        a{transition:opacity 0.2s;}a:hover{opacity:0.82;}
        @keyframes spin{to{transform:rotate(360deg);}}
        button:active{transform:scale(0.97);}
        input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;}
        input[type=number]{-moz-appearance:textfield;}
      `}</style>

      {/* MOBILE STICKY HEADER */}
      {isMobile&&(
        <div style={{position:"sticky",top:0,zIndex:100,background:`${theme.bg}f0`,backdropFilter:"blur(14px)",borderBottom:`1px solid ${theme.accent}1e`,padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <p style={{fontSize:10,fontWeight:700,color:theme.accent,margin:0,letterSpacing:"0.12em",textTransform:"uppercase"}}>World Explorer</p>
            <p style={{fontSize:14,fontWeight:900,color:"#fff",margin:0}}>Discover the World</p>
          </div>
          <button onClick={()=>setDrawerOpen(true)} style={{display:"flex",alignItems:"center",gap:7,padding:"7px 13px",borderRadius:28,border:`1.5px solid ${theme.accent}48`,background:`${theme.accent}14`,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700}}>
            <img src={`https://flagsapi.com/${d.code}/flat/32.png`} alt="" style={{width:20,height:13,objectFit:"cover",borderRadius:2}}/>
            {selected} {d.emoji} <span style={{fontSize:9,color:"rgba(255,255,255,0.45)"}}>▼</span>
          </button>
        </div>
      )}

      <div style={{maxWidth:1200,margin:"0 auto",padding:`0 ${isMobile?12:16}px`}}>
        {/* DESKTOP HEADER */}
        {!isMobile&&(
          <header style={{textAlign:"center",paddingTop:38,paddingBottom:20}}>
            <div style={{display:"inline-block",padding:"4px 16px",borderRadius:28,marginBottom:11,fontSize:11,letterSpacing:"0.15em",textTransform:"uppercase",background:`${theme.accent}1c`,border:`1px solid ${theme.accent}40`,color:theme.accent}}>
              World Currency & Culture Explorer
            </div>
            <h1 style={{fontSize:"clamp(24px,4vw,44px)",fontWeight:900,margin:"0 0 6px",lineHeight:1.1,background:`linear-gradient(135deg,#fff 40%,${theme.accent})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",transition:"all 0.6s"}}>
              Discover the World
            </h1>
            <p style={{fontSize:13,color:"rgba(255,255,255,0.33)"}}>
              Live exchange rates · {CURRENCY_LIST.length} countries · 20 cities per country · AI city guides · Culture · Flights
            </p>
          </header>
        )}

        {/* MOBILE SUBHEADER */}
        {isMobile&&<p style={{fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",padding:"12px 0 6px",margin:0}}>{CURRENCY_LIST.length} countries · AI city guides · Live rates</p>}

        {/* LAYOUT */}
        {isMobile ? (
          <div style={{display:"flex",flexDirection:"column",gap:13,paddingBottom:28}}>
            <CurrencyConverter theme={theme}/>
            <CountryPanel curr={selected} theme={theme}/>
          </div>
        ):(
          <div style={{display:"grid",gap:15,gridTemplateColumns:"220px 1fr",alignItems:"start",paddingBottom:28}}>
            <Sidebar selected={selected} setSelected={setSelected} theme={theme}/>
            <div>
              <CurrencyConverter theme={theme}/>
              <CountryPanel curr={selected} theme={theme}/>
            </div>
          </div>
        )}

        <footer style={{textAlign:"center",padding:"20px 0",fontSize:10,borderTop:"1px solid rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.17)"}}>
          Rates via currency-api.pages.dev · Flags via flagsapi.com · Photos via Unsplash · AI via Claude
        </footer>
      </div>

      {/* MOBILE DRAWER */}
      {isMobile&&drawerOpen&&<MobileDrawer selected={selected} setSelected={setSelected} theme={theme} onClose={()=>setDrawerOpen(false)}/>}
    </div>
  );
}
