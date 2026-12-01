/* =================== CLASSEMENT et PLUS OU MOINS, plus de listes (v109) ===================
   Plus de sommets et de fleuves (les deux jeux), un nouveau critère de Classement « du nord au sud » (capitales),
   et les événements des lots récents de La Frise dans les classements par date.
   Tout compte à partir du jour de jeu STAT_FROM (le tirage dépend de la taille des listes).
   Altitudes et longueurs : valeurs usuelles ; elles varient un peu selon les sources, d'où l'écart minimum entre deux éléments. */
const STAT_FROM = "2026-12-02";
const PEAKS_MORE = [
  ["Le Cho Oyu", 8188], ["Le Dhaulagiri", 8167], ["Le Manaslu", 8163], ["Le Gasherbrum I", 8080], ["Le Broad Peak", 8051], ["Le Shishapangma", 8027],
  ["Le pic Ismaïl Samani", 7495], ["Le pic Lénine", 7134], ["Le Khan Tengri", 7010], ["Le Sajama", 6542], ["L’Illimani", 6462], ["Le Cotopaxi", 5897],
  ["Le mont Saint-Élie", 5488], ["Le pic Marguerite", 5109], ["Le Weisshorn", 4506], ["Le mont Rainier", 4392], ["Le mont Elgon", 4321], ["Le Mauna Kea", 4207],
  ["La Jungfrau", 4158], ["Le Mulhacén", 3479], ["Le Vignemale", 3298], ["Le pic du Midi de Bigorre", 2876],
  ["Le Triglav", 2864], ["Le Canigou", 2785], ["Le Grand Ballon", 1424], ["Le Snowdon", 1085]
];
const RIVERS_MORE = [
  ["L’Irtych", 4248], ["L’Amou-Daria", 2580], ["Le Murray", 2530], ["Le Syr-Daria", 2212], ["L’Orange", 2200], ["L’Irrawaddy", 2170],
  ["La Kama", 1804], ["Le Dniestr", 1362], ["La Tisza", 965], ["La Dvina occidentale", 1020],
  ["Le Guadalquivir", 657], ["La Moselle", 560], ["La Dordogne", 483], ["La Saône", 480], ["La Weser", 452],
  ["L’Adige", 410], ["La Charente", 381], ["La Somme", 245] 
];
// [capitale, pays, latitude en degrés (positive au nord)]
const CAP_LAT = [
  ["Reykjavik", "ISL", 64.1], ["Helsinki", "FIN", 60.2], ["Oslo", "NOR", 59.9], ["Stockholm", "SWE", 59.3], ["Tallinn", "EST", 59.4], ["Riga", "LVA", 56.9],
  ["Moscou", "RUS", 55.8], ["Copenhague", "DNK", 55.7], ["Vilnius", "LTU", 54.7], ["Minsk", "BLR", 53.9], ["Dublin", "IRL", 53.3], ["Berlin", "DEU", 52.5],
  ["Amsterdam", "NLD", 52.4], ["Varsovie", "POL", 52.2], ["Londres", "GBR", 51.5], ["Bruxelles", "BEL", 50.8], ["Kiev", "UKR", 50.5], ["Prague", "CZE", 50.1],
  ["Paris", "FRA", 48.9], ["Vienne", "AUT", 48.2], ["Budapest", "HUN", 47.5], ["Oulan-Bator", "MNG", 47.9], ["Berne", "CHE", 46.9], ["Bucarest", "ROU", 44.4],
  ["Belgrade", "SRB", 44.8], ["Ottawa", "CAN", 45.4], ["Sofia", "BGR", 42.7], ["Rome", "ITA", 41.9], ["Ankara", "TUR", 39.9], ["Pékin", "CHN", 39.9],
  ["Madrid", "ESP", 40.4], ["Washington", "USA", 38.9], ["Lisbonne", "PRT", 38.7], ["Athènes", "GRC", 38.0], ["Séoul", "KOR", 37.6], ["Tunis", "TUN", 36.8],
  ["Alger", "DZA", 36.7], ["Tokyo", "JPN", 35.7], ["Téhéran", "IRN", 35.7], ["Rabat", "MAR", 34.0], ["Kaboul", "AFG", 34.5], ["Beyrouth", "LBN", 33.9],
  ["Damas", "SYR", 33.5], ["Bagdad", "IRQ", 33.3], ["Le Caire", "EGY", 30.0], ["New Delhi", "IND", 28.6], ["Katmandou", "NPL", 27.7], ["Riyad", "SAU", 24.7],
  ["La Havane", "CUB", 23.1], ["Hanoï", "VNM", 21.0], ["Mexico", "MEX", 19.4], ["Nouakchott", "MRT", 18.1], ["Dakar", "SEN", 14.7], ["Bangkok", "THA", 13.8],
  ["Manille", "PHL", 14.6], ["Niamey", "NER", 13.5], ["Bamako", "MLI", 12.6], ["Ouagadougou", "BFA", 12.4], ["Addis-Abeba", "ETH", 9.0], ["Caracas", "VEN", 10.5],
  ["Abuja", "NGA", 9.1], ["Accra", "GHA", 5.6], ["Bogota", "COL", 4.7], ["Yaoundé", "CMR", 3.9], ["Kuala Lumpur", "MYS", 3.1], ["Kampala", "UGA", 0.3],
  ["Quito", "ECU", -0.2], ["Libreville", "GAB", 0.4], ["Nairobi", "KEN", -1.3], ["Kigali", "RWA", -1.9], ["Kinshasa", "COD", -4.3], ["Jakarta", "IDN", -6.2],
  ["Luanda", "AGO", -8.8], ["Lima", "PER", -12.0], ["Brasilia", "BRA", -15.8], ["Lusaka", "ZMB", -15.4], ["Harare", "ZWE", -17.8],
  ["Antananarivo", "MDG", -18.9], ["Windhoek", "NAM", -22.6], ["Gaborone", "BWA", -24.7], ["Asuncion", "PRY", -25.3], ["Santiago", "CHL", -33.4],
  ["Canberra", "AUS", -35.3], ["Buenos Aires", "ARG", -34.6], ["Montevideo", "URY", -34.9], ["Wellington", "NZL", -41.3]
];
const peaksPool = k => (k >= STAT_FROM ? PEAKS.concat(PEAKS_MORE) : PEAKS);
const riversPool = k => (k >= STAT_FROM ? RIVERS.concat(RIVERS_MORE) : RIVERS);
const capLatItems = d => CAP_LAT.filter(c => CBY[c[1]] && (d === 2 || CBY[c[1]].tier <= 2)).map(c => ({ name: c[0], flag: flagOf(CBY[c[1]]), v: c[2] }));
const latFmt = v => `${String(Math.abs(v).toFixed(1)).replace(".", ",")}° ${v >= 0 ? "N" : "S"}`;
STATS.lat = { label: "Du nord au sud", color: "#2E7D9B", unit: "", q: "le plus au nord" };
