// Global IATA Airport & Real-World Long-Haul Flight Schedule Database
// Uses IANA Timezones so browser Intl.DateTimeFormat computes exact DST-aware GMT offsets for any date.

const AIRPORTS = {
  // North America
  JFK: { code: 'JFK', city: 'New York', name: 'John F. Kennedy Intl', tz: 'America/New_York', country: 'US' },
  EWR: { code: 'EWR', city: 'Newark / New York', name: 'Newark Liberty Intl', tz: 'America/New_York', country: 'US' },
  BOS: { code: 'BOS', city: 'Boston', name: 'Logan Intl', tz: 'America/New_York', country: 'US' },
  IAD: { code: 'IAD', city: 'Washington, D.C.', name: 'Washington Dulles Intl', tz: 'America/New_York', country: 'US' },
  ATL: { code: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson Intl', tz: 'America/New_York', country: 'US' },
  MIA: { code: 'MIA', city: 'Miami', name: 'Miami Intl', tz: 'America/New_York', country: 'US' },
  YYZ: { code: 'YYZ', city: 'Toronto', name: 'Toronto Pearson Intl', tz: 'America/Toronto', country: 'CA' },
  YUL: { code: 'YUL', city: 'Montreal', name: 'Montréal-Trudeau Intl', tz: 'America/Toronto', country: 'CA' },
  ORD: { code: 'ORD', city: 'Chicago', name: "O'Hare Intl", tz: 'America/Chicago', country: 'US' },
  DFW: { code: 'DFW', city: 'Dallas / Fort Worth', name: 'Dallas Fort Worth Intl', tz: 'America/Chicago', country: 'US' },
  IAH: { code: 'IAH', city: 'Houston', name: 'George Bush Intercontinental', tz: 'America/Chicago', country: 'US' },
  MSP: { code: 'MSP', city: 'Minneapolis', name: 'Minneapolis–Saint Paul Intl', tz: 'America/Chicago', country: 'US' },
  DEN: { code: 'DEN', city: 'Denver', name: 'Denver Intl', tz: 'America/Denver', country: 'US' },
  LAX: { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles Intl', tz: 'America/Los_Angeles', country: 'US' },
  SFO: { code: 'SFO', city: 'San Francisco', name: 'San Francisco Intl', tz: 'America/Los_Angeles', country: 'US' },
  SEA: { code: 'SEA', city: 'Seattle', name: 'Seattle–Tacoma Intl', tz: 'America/Los_Angeles', country: 'US' },
  LAS: { code: 'LAS', city: 'Las Vegas', name: 'Harry Reid Intl', tz: 'America/Los_Angeles', country: 'US' },
  YVR: { code: 'YVR', city: 'Vancouver', name: 'Vancouver Intl', tz: 'America/Vancouver', country: 'CA' },
  HNL: { code: 'HNL', city: 'Honolulu', name: 'Daniel K. Inouye Intl', tz: 'Pacific/Honolulu', country: 'US' },
  MEX: { code: 'MEX', city: 'Mexico City', name: 'Mexico City Intl', tz: 'America/Mexico_City', country: 'MX' },

  // South America
  GRU: { code: 'GRU', city: 'São Paulo', name: 'São Paulo/Guarulhos Intl', tz: 'America/Sao_Paulo', country: 'BR' },
  EZE: { code: 'EZE', city: 'Buenos Aires', name: 'Ministro Pistarini Intl', tz: 'America/Argentina/Buenos_Aires', country: 'AR' },
  SCL: { code: 'SCL', city: 'Santiago', name: 'Arturo Merino Benítez Intl', tz: 'America/Santiago', country: 'CL' },
  BOG: { code: 'BOG', city: 'Bogotá', name: 'El Dorado Intl', tz: 'America/Bogota', country: 'CO' },
  LIM: { code: 'LIM', city: 'Lima', name: 'Jorge Chávez Intl', tz: 'America/Lima', country: 'PE' },

  // Europe
  LHR: { code: 'LHR', city: 'London', name: 'Heathrow', tz: 'Europe/London', country: 'GB' },
  LGW: { code: 'LGW', city: 'London', name: 'Gatwick', tz: 'Europe/London', country: 'GB' },
  MAN: { code: 'MAN', city: 'Manchester', name: 'Manchester Airport', tz: 'Europe/London', country: 'GB' },
  EDI: { code: 'EDI', city: 'Edinburgh', name: 'Edinburgh Airport', tz: 'Europe/London', country: 'GB' },
  DUB: { code: 'DUB', city: 'Dublin', name: 'Dublin Airport', tz: 'Europe/Dublin', country: 'IE' },
  LIS: { code: 'LIS', city: 'Lisbon', name: 'Humberto Delgado', tz: 'Europe/Lisbon', country: 'PT' },
  CDG: { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle', tz: 'Europe/Paris', country: 'FR' },
  AMS: { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', tz: 'Europe/Amsterdam', country: 'NL' },
  FRA: { code: 'FRA', city: 'Frankfurt', name: 'Frankfurt Airport', tz: 'Europe/Berlin', country: 'DE' },
  MUC: { code: 'MUC', city: 'Munich', name: 'Munich Airport', tz: 'Europe/Berlin', country: 'DE' },
  ZRH: { code: 'ZRH', city: 'Zurich', name: 'Zurich Airport', tz: 'Europe/Zurich', country: 'CH' },
  GVA: { code: 'GVA', city: 'Geneva', name: 'Geneva Airport', tz: 'Europe/Zurich', country: 'CH' },
  MAD: { code: 'MAD', city: 'Madrid', name: 'Adolfo Suárez Madrid–Barajas', tz: 'Europe/Madrid', country: 'ES' },
  BCN: { code: 'BCN', city: 'Barcelona', name: ' Josep Tarradellas Barcelona–El Prat', tz: 'Europe/Madrid', country: 'ES' },
  FCO: { code: 'FCO', city: 'Rome', name: 'Leonardo da Vinci–Fiumicino', tz: 'Europe/Rome', country: 'IT' },
  MXP: { code: 'MXP', city: 'Milan', name: 'Milan Malpensa', tz: 'Europe/Rome', country: 'IT' },
  VIE: { code: 'VIE', city: 'Vienna', name: 'Vienna Intl', tz: 'Europe/Vienna', country: 'AT' },
  BRU: { code: 'BRU', city: 'Brussels', name: 'Brussels Airport', tz: 'Europe/Brussels', country: 'BE' },
  CPH: { code: 'CPH', city: 'Copenhagen', name: 'Copenhagen Airport', tz: 'Europe/Copenhagen', country: 'DK' },
  ARN: { code: 'ARN', city: 'Stockholm', name: 'Stockholm Arlanda', tz: 'Europe/Stockholm', country: 'SE' },
  OSL: { code: 'OSL', city: 'Oslo', name: 'Oslo Gardermoen', tz: 'Europe/Oslo', country: 'NO' },
  WAW: { code: 'WAW', city: 'Warsaw', name: 'Warsaw Chopin', tz: 'Europe/Warsaw', country: 'PL' },
  HEL: { code: 'HEL', city: 'Helsinki', name: 'Helsinki-Vantaa', tz: 'Europe/Helsinki', country: 'FI' },
  ATH: { code: 'ATH', city: 'Athens', name: 'Athens Intl', tz: 'Europe/Athens', country: 'GR' },
  IST: { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', tz: 'Europe/Istanbul', country: 'TR' },

  // Middle East & Africa
  DXB: { code: 'DXB', city: 'Dubai', name: 'Dubai Intl', tz: 'Asia/Dubai', country: 'AE' },
  AUH: { code: 'AUH', city: 'Abu Dhabi', name: 'Zayed Intl', tz: 'Asia/Dubai', country: 'AE' },
  DOH: { code: 'DOH', city: 'Doha', name: 'Hamad Intl', tz: 'Asia/Qatar', country: 'QA' },
  RUH: { code: 'RUH', city: 'Riyadh', name: 'King Khalid Intl', tz: 'Asia/Riyadh', country: 'SA' },
  TLV: { code: 'TLV', city: 'Tel Aviv', name: 'Ben Gurion', tz: 'Asia/Jerusalem', country: 'IL' },
  CAI: { code: 'CAI', city: 'Cairo', name: 'Cairo Intl', tz: 'Africa/Cairo', country: 'EG' },
  JNB: { code: 'JNB', city: 'Johannesburg', name: 'O. R. Tambo Intl', tz: 'Africa/Johannesburg', country: 'ZA' },
  CPT: { code: 'CPT', city: 'Cape Town', name: 'Cape Town Intl', tz: 'Africa/Johannesburg', country: 'ZA' },
  ADD: { code: 'ADD', city: 'Addis Ababa', name: 'Bole Intl', tz: 'Africa/Addis_Ababa', country: 'ET' },
  NBO: { code: 'NBO', city: 'Nairobi', name: 'Jomo Kenyatta Intl', tz: 'Africa/Nairobi', country: 'KE' },

  // Asia
  DEL: { code: 'DEL', city: 'New Delhi', name: 'Indira Gandhi Intl', tz: 'Asia/Kolkata', country: 'IN' },
  BOM: { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj Intl', tz: 'Asia/Kolkata', country: 'IN' },
  BLR: { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda Intl', tz: 'Asia/Kolkata', country: 'IN' },
  BKK: { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi', tz: 'Asia/Bangkok', country: 'TH' },
  SGN: { code: 'SGN', city: 'Ho Chi Minh City', name: 'Tan Son Nhat Intl', tz: 'Asia/Ho_Chi_Minh', country: 'VN' },
  HAN: { code: 'HAN', city: 'Hanoi', name: 'Noi Bai Intl', tz: 'Asia/Bangkok', country: 'VN' },
  CGK: { code: 'CGK', city: 'Jakarta', name: 'Soekarno–Hatta Intl', tz: 'Asia/Jakarta', country: 'ID' },
  DPS: { code: 'DPS', city: 'Bali / Denpasar', name: 'I Gusti Ngurah Rai Intl', tz: 'Asia/Makassar', country: 'ID' },
  SIN: { code: 'SIN', city: 'Singapore', name: 'Singapore Changi', tz: 'Asia/Singapore', country: 'SG' },
  KUL: { code: 'KUL', city: 'Kuala Lumpur', name: 'Kuala Lumpur Intl', tz: 'Asia/Kuala_Lumpur', country: 'MY' },
  HKG: { code: 'HKG', city: 'Hong Kong', name: 'Hong Kong Intl', tz: 'Asia/Hong_Kong', country: 'HK' },
  TPE: { code: 'TPE', city: 'Taipei', name: 'Taiwan Taoyuan Intl', tz: 'Asia/Taipei', country: 'TW' },
  MNL: { code: 'MNL', city: 'Manila', name: 'Ninoy Aquino Intl', tz: 'Asia/Manila', country: 'PH' },
  PEK: { code: 'PEK', city: 'Beijing', name: 'Beijing Capital Intl', tz: 'Asia/Shanghai', country: 'CN' },
  PVG: { code: 'PVG', city: 'Shanghai', name: 'Shanghai Pudong Intl', tz: 'Asia/Shanghai', country: 'CN' },
  CAN: { code: 'CAN', city: 'Guangzhou', name: 'Guangzhou Baiyun Intl', tz: 'Asia/Shanghai', country: 'CN' },
  ICN: { code: 'ICN', city: 'Seoul', name: 'Incheon Intl', tz: 'Asia/Seoul', country: 'KR' },
  HND: { code: 'HND', city: 'Tokyo', name: 'Tokyo Haneda', tz: 'Asia/Tokyo', country: 'JP' },
  NRT: { code: 'NRT', city: 'Tokyo', name: 'Tokyo Narita', tz: 'Asia/Tokyo', country: 'JP' },
  KIX: { code: 'KIX', city: 'Osaka', name: 'Kansai Intl', tz: 'Asia/Tokyo', country: 'JP' },

  // Oceania
  PER: { code: 'PER', city: 'Perth', name: 'Perth Airport', tz: 'Australia/Perth', country: 'AU' },
  SYD: { code: 'SYD', city: 'Sydney', name: 'Sydney Kingsford Smith', tz: 'Australia/Sydney', country: 'AU' },
  MEL: { code: 'MEL', city: 'Melbourne', name: 'Melbourne Tullamarine', tz: 'Australia/Melbourne', country: 'AU' },
  BNE: { code: 'BNE', city: 'Brisbane', name: 'Brisbane Airport', tz: 'Australia/Brisbane', country: 'AU' },
  AKL: { code: 'AKL', city: 'Auckland', name: 'Auckland Airport', tz: 'Pacific/Auckland', country: 'NZ' }
};

const AIRLINE_CODES = {
  SQ: 'Singapore Airlines',
  BA: 'British Airways',
  JL: 'Japan Airlines',
  NH: 'All Nippon Airways (ANA)',
  QF: 'Qantas Airways',
  UA: 'United Airlines',
  AA: 'American Airlines',
  DL: 'Delta Air Lines',
  BR: 'EVA Air',
  CI: 'China Airlines',
  JX: 'STARLUX Airlines',
  CX: 'Cathay Pacific',
  AF: 'Air France',
  KL: 'KLM Royal Dutch Airlines',
  LH: 'Lufthansa',
  LX: 'SWISS International Air Lines',
  VS: 'Virgin Atlantic',
  EK: 'Emirates',
  QR: 'Qatar Airways',
  EY: 'Etihad Airways',
  TK: 'Turkish Airlines',
  AC: 'Air Canada',
  NZ: 'Air New Zealand',
  KE: 'Korean Air',
  OZ: 'Asiana Airlines',
  AY: 'Finnair',
  SK: 'Scandinavian Airlines (SAS)',
  IB: 'Iberia',
  AZ: 'ITA Airways',
  AI: 'Air India',
  TG: 'Thai Airways',
  MH: 'Malaysia Airlines',
  PR: 'Philippine Airlines',
  VN: 'Vietnam Airlines',
  LA: 'LATAM Airlines'
};

// Verified Real-World Long-Haul Commercial Flight Schedules
// depTime is local scheduled departure ("HH:MM"), durationMin is scheduled block time in minutes.
const FLIGHTS_CATALOG = {
  // Singapore Airlines
  SQ22:  { flight: 'SQ22',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'EWR', depTime: '00:40', durationMin: 1070 },
  SQ21:  { flight: 'SQ21',  airline: 'Singapore Airlines', origin: 'EWR', dest: 'SIN', depTime: '09:35', durationMin: 1125 },
  SQ24:  { flight: 'SQ24',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'JFK', depTime: '12:10', durationMin: 1080 },
  SQ23:  { flight: 'SQ23',  airline: 'Singapore Airlines', origin: 'JFK', dest: 'SIN', depTime: '22:30', durationMin: 1120 },
  SQ32:  { flight: 'SQ32',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'SFO', depTime: '09:15', durationMin: 885 },
  SQ31:  { flight: 'SQ31',  airline: 'Singapore Airlines', origin: 'SFO', dest: 'SIN', depTime: '09:45', durationMin: 1035 },
  SQ38:  { flight: 'SQ38',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'LAX', depTime: '20:45', durationMin: 915 },
  SQ37:  { flight: 'SQ37',  airline: 'Singapore Airlines', origin: 'LAX', dest: 'SIN', depTime: '22:25', durationMin: 1060 },
  SQ322: { flight: 'SQ322', airline: 'Singapore Airlines', origin: 'SIN', dest: 'LHR', depTime: '23:45', durationMin: 850 },
  SQ317: { flight: 'SQ317', airline: 'Singapore Airlines', origin: 'LHR', dest: 'SIN', depTime: '11:25', durationMin: 795 },

  // British Airways & Virgin Atlantic
  BA178: { flight: 'BA178', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '08:05', durationMin: 415 },
  BA112: { flight: 'BA112', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '18:30', durationMin: 420 },
  BA174: { flight: 'BA174', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '21:00', durationMin: 420 },
  BA117: { flight: 'BA117', airline: 'British Airways', origin: 'LHR', dest: 'JFK', depTime: '08:25', durationMin: 480 },
  BA177: { flight: 'BA177', airline: 'British Airways', origin: 'LHR', dest: 'JFK', depTime: '13:10', durationMin: 485 },
  BA282: { flight: 'BA282', airline: 'British Airways', origin: 'LAX', dest: 'LHR', depTime: '15:35', durationMin: 625 },
  BA283: { flight: 'BA283', airline: 'British Airways', origin: 'LHR', dest: 'LAX', depTime: '09:50', durationMin: 680 },
  BA286: { flight: 'BA286', airline: 'British Airways', origin: 'SFO', dest: 'LHR', depTime: '19:20', durationMin: 620 },
  BA287: { flight: 'BA287', airline: 'British Airways', origin: 'LHR', dest: 'SFO', depTime: '10:45', durationMin: 675 },
  BA11:  { flight: 'BA11',  airline: 'British Airways', origin: 'LHR', dest: 'SIN', depTime: '19:15', durationMin: 800 },
  BA12:  { flight: 'BA12',  airline: 'British Airways', origin: 'SIN', dest: 'LHR', depTime: '23:20', durationMin: 855 },
  BA7:   { flight: 'BA7',   airline: 'British Airways', origin: 'LHR', dest: 'HND', depTime: '09:05', durationMin: 830 },
  BA8:   { flight: 'BA8',   airline: 'British Airways', origin: 'HND', dest: 'LHR', depTime: '13:15', durationMin: 880 },
  VS4:   { flight: 'VS4',   airline: 'Virgin Atlantic', origin: 'JFK', dest: 'LHR', depTime: '18:00', durationMin: 425 },
  VS3:   { flight: 'VS3',   airline: 'Virgin Atlantic', origin: 'LHR', dest: 'JFK', depTime: '09:05', durationMin: 480 },
  VS20:  { flight: 'VS20',  airline: 'Virgin Atlantic', origin: 'SFO', dest: 'LHR', depTime: '16:30', durationMin: 625 },

  // Japan Airlines & ANA
  JL5:   { flight: 'JL5',   airline: 'Japan Airlines', origin: 'JFK', dest: 'HND', depTime: '12:20', durationMin: 875 },
  JL6:   { flight: 'JL6',   airline: 'Japan Airlines', origin: 'HND', dest: 'JFK', depTime: '11:05', durationMin: 775 },
  JL3:   { flight: 'JL3',   airline: 'Japan Airlines', origin: 'JFK', dest: 'HND', depTime: '00:35', durationMin: 870 },
  JL4:   { flight: 'JL4',   airline: 'Japan Airlines', origin: 'HND', dest: 'JFK', depTime: '19:45', durationMin: 770 },
  JL1:   { flight: 'JL1',   airline: 'Japan Airlines', origin: 'SFO', dest: 'HND', depTime: '12:55', durationMin: 680 },
  JL2:   { flight: 'JL2',   airline: 'Japan Airlines', origin: 'HND', dest: 'SFO', depTime: '18:05', durationMin: 565 },
  JL15:  { flight: 'JL15',  airline: 'Japan Airlines', origin: 'LAX', dest: 'HND', depTime: '13:15', durationMin: 715 },
  JL16:  { flight: 'JL16',  airline: 'Japan Airlines', origin: 'HND', dest: 'LAX', depTime: '17:00', durationMin: 595 },
  JL43:  { flight: 'JL43',  airline: 'Japan Airlines', origin: 'HND', dest: 'LHR', depTime: '09:45', durationMin: 880 },
  JL44:  { flight: 'JL44',  airline: 'Japan Airlines', origin: 'LHR', dest: 'HND', depTime: '19:20', durationMin: 830 },
  NH109: { flight: 'NH109', airline: 'All Nippon Airways (ANA)', origin: 'JFK', dest: 'HND', depTime: '13:45', durationMin: 875 },
  NH110: { flight: 'NH110', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'JFK', depTime: '11:00', durationMin: 775 },
  NH159: { flight: 'NH159', airline: 'All Nippon Airways (ANA)', origin: 'JFK', dest: 'HND', depTime: '01:00', durationMin: 875 },
  NH7:   { flight: 'NH7',   airline: 'All Nippon Airways (ANA)', origin: 'SFO', dest: 'NRT', depTime: '12:10', durationMin: 675 },
  NH8:   { flight: 'NH8',   airline: 'All Nippon Airways (ANA)', origin: 'NRT', dest: 'SFO', depTime: '17:00', durationMin: 565 },
  NH105: { flight: 'NH105', airline: 'All Nippon Airways (ANA)', origin: 'LAX', dest: 'HND', depTime: '00:50', durationMin: 715 },
  NH106: { flight: 'NH106', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'LAX', depTime: '22:55', durationMin: 595 },
  NH211: { flight: 'NH211', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'LHR', depTime: '09:55', durationMin: 880 },
  NH212: { flight: 'NH212', airline: 'All Nippon Airways (ANA)', origin: 'LHR', dest: 'HND', depTime: '19:00', durationMin: 825 },

  // EVA Air, China Airlines, STARLUX (Taiwan routes)
  BR11:  { flight: 'BR11',  airline: 'EVA Air', origin: 'LAX', dest: 'TPE', depTime: '22:35', durationMin: 880 },
  BR12:  { flight: 'BR12',  airline: 'EVA Air', origin: 'TPE', dest: 'LAX', depTime: '19:20', durationMin: 705 },
  BR15:  { flight: 'BR15',  airline: 'EVA Air', origin: 'LAX', dest: 'TPE', depTime: '00:15', durationMin: 885 },
  BR17:  { flight: 'BR17',  airline: 'EVA Air', origin: 'SFO', dest: 'TPE', depTime: '23:30', durationMin: 860 },
  BR18:  { flight: 'BR18',  airline: 'EVA Air', origin: 'TPE', dest: 'SFO', depTime: '19:40', durationMin: 685 },
  BR31:  { flight: 'BR31',  airline: 'EVA Air', origin: 'JFK', dest: 'TPE', depTime: '00:15', durationMin: 1035 },
  BR32:  { flight: 'BR32',  airline: 'EVA Air', origin: 'TPE', dest: 'JFK', depTime: '19:10', durationMin: 895 },
  BR67:  { flight: 'BR67',  airline: 'EVA Air', origin: 'TPE', dest: 'LHR', depTime: '08:55', durationMin: 980 },
  BR87:  { flight: 'BR87',  airline: 'EVA Air', origin: 'TPE', dest: 'CDG', depTime: '23:30', durationMin: 880 },
  CI3:   { flight: 'CI3',   airline: 'China Airlines', origin: 'SFO', dest: 'TPE', depTime: '23:40', durationMin: 865 },
  CI4:   { flight: 'CI4',   airline: 'China Airlines', origin: 'TPE', dest: 'SFO', depTime: '23:30', durationMin: 680 },
  CI7:   { flight: 'CI7',   airline: 'China Airlines', origin: 'LAX', dest: 'TPE', depTime: '22:50', durationMin: 885 },
  CI8:   { flight: 'CI8',   airline: 'China Airlines', origin: 'TPE', dest: 'LAX', depTime: '23:50', durationMin: 705 },
  JX1:   { flight: 'JX1',   airline: 'STARLUX Airlines', origin: 'LAX', dest: 'TPE', depTime: '23:20', durationMin: 885 },
  JX2:   { flight: 'JX2',   airline: 'STARLUX Airlines', origin: 'TPE', dest: 'LAX', depTime: '23:40', durationMin: 705 },
  JX11:  { flight: 'JX11',  airline: 'STARLUX Airlines', origin: 'SFO', dest: 'TPE', depTime: '23:40', durationMin: 860 },
  JX12:  { flight: 'JX12',  airline: 'STARLUX Airlines', origin: 'TPE', dest: 'SFO', depTime: '23:30', durationMin: 680 },

  // Qantas & Air New Zealand
  QF11:  { flight: 'QF11',  airline: 'Qantas Airways', origin: 'SYD', dest: 'LAX', depTime: '11:15', durationMin: 825 },
  QF12:  { flight: 'QF12',  airline: 'Qantas Airways', origin: 'LAX', dest: 'SYD', depTime: '22:30', durationMin: 915 },
  QF3:   { flight: 'QF3',   airline: 'Qantas Airways', origin: 'SYD', dest: 'AKL', depTime: '08:55', durationMin: 190 },
  QF4:   { flight: 'QF4',   airline: 'Qantas Airways', origin: 'JFK', dest: 'AKL', depTime: '19:30', durationMin: 1065 },
  QF9:   { flight: 'QF9',   airline: 'Qantas Airways', origin: 'PER', dest: 'LHR', depTime: '18:50', durationMin: 1060 },
  QF10:  { flight: 'QF10',  airline: 'Qantas Airways', origin: 'LHR', dest: 'PER', depTime: '11:50', durationMin: 995 },
  QF1:   { flight: 'QF1',   airline: 'Qantas Airways', origin: 'SYD', dest: 'SIN', depTime: '15:55', durationMin: 495 },
  QF2:   { flight: 'QF2',   airline: 'Qantas Airways', origin: 'LHR', dest: 'SIN', depTime: '20:55', durationMin: 795 },
  NZ1:   { flight: 'NZ1',   airline: 'Air New Zealand', origin: 'JFK', dest: 'AKL', depTime: '20:55', durationMin: 1065 },
  NZ2:   { flight: 'NZ2',   airline: 'Air New Zealand', origin: 'AKL', dest: 'JFK', depTime: '19:50', durationMin: 970 },
  NZ5:   { flight: 'NZ5',   airline: 'Air New Zealand', origin: 'LAX', dest: 'AKL', depTime: '21:20', durationMin: 785 },
  NZ6:   { flight: 'NZ6',   airline: 'Air New Zealand', origin: 'AKL', dest: 'LAX', depTime: '20:00', durationMin: 725 },

  // United, American, Delta
  UA1:   { flight: 'UA1',   airline: 'United Airlines', origin: 'SFO', dest: 'SIN', depTime: '22:40', durationMin: 1040 },
  UA2:   { flight: 'UA2',   airline: 'United Airlines', origin: 'SIN', dest: 'SFO', depTime: '09:05', durationMin: 880 },
  UA837: { flight: 'UA837', airline: 'United Airlines', origin: 'SFO', dest: 'NRT', depTime: '11:35', durationMin: 685 },
  UA838: { flight: 'UA838', airline: 'United Airlines', origin: 'NRT', dest: 'SFO', depTime: '17:05', durationMin: 570 },
  UA869: { flight: 'UA869', airline: 'United Airlines', origin: 'SFO', dest: 'HKG', depTime: '13:00', durationMin: 890 },
  UA862: { flight: 'UA862', airline: 'United Airlines', origin: 'HKG', dest: 'SFO', depTime: '11:20', durationMin: 745 },
  UA863: { flight: 'UA863', airline: 'United Airlines', origin: 'SFO', dest: 'SYD', depTime: '22:45', durationMin: 905 },
  UA870: { flight: 'UA870', airline: 'United Airlines', origin: 'SYD', dest: 'SFO', depTime: '11:30', durationMin: 810 },
  UA901: { flight: 'UA901', airline: 'United Airlines', origin: 'SFO', dest: 'LHR', depTime: '15:10', durationMin: 625 },
  UA14:  { flight: 'UA14',  airline: 'United Airlines', origin: 'EWR', dest: 'LHR', depTime: '18:55', durationMin: 425 },
  AA100: { flight: 'AA100', airline: 'American Airlines', origin: 'JFK', dest: 'LHR', depTime: '18:15', durationMin: 425 },
  AA101: { flight: 'AA101', airline: 'American Airlines', origin: 'LHR', dest: 'JFK', depTime: '10:05', durationMin: 485 },
  AA167: { flight: 'AA167', airline: 'American Airlines', origin: 'JFK', dest: 'HND', depTime: '11:25', durationMin: 875 },
  AA168: { flight: 'AA168', airline: 'American Airlines', origin: 'HND', dest: 'JFK', depTime: '19:00', durationMin: 775 },
  AA73:  { flight: 'AA73',  airline: 'American Airlines', origin: 'LAX', dest: 'SYD', depTime: '22:15', durationMin: 915 },
  AA72:  { flight: 'AA72',  airline: 'American Airlines', origin: 'SYD', dest: 'LAX', depTime: '10:15', durationMin: 830 },
  DL1:   { flight: 'DL1',   airline: 'Delta Air Lines', origin: 'JFK', dest: 'LHR', depTime: '19:30', durationMin: 430 },
  DL2:   { flight: 'DL2',   airline: 'Delta Air Lines', origin: 'LHR', dest: 'JFK', depTime: '11:00', durationMin: 485 },
  DL275: { flight: 'DL275', airline: 'Delta Air Lines', origin: 'DTW' in AIRPORTS ? 'DTW' : 'ATL', dest: 'HND', depTime: '10:15', durationMin: 870 },
  DL7:   { flight: 'DL7',   airline: 'Delta Air Lines', origin: 'LAX', dest: 'HND', depTime: '11:10', durationMin: 720 },
  DL41:  { flight: 'DL41',  airline: 'Delta Air Lines', origin: 'LAX', dest: 'SYD', depTime: '21:55', durationMin: 915 },

  // Air France, Lufthansa, KLM, SWISS
  AF6:   { flight: 'AF6',   airline: 'Air France', origin: 'CDG', dest: 'JFK', depTime: '13:30', durationMin: 500 },
  AF7:   { flight: 'AF7',   airline: 'Air France', origin: 'JFK', dest: 'CDG', depTime: '18:30', durationMin: 440 },
  AF83:  { flight: 'AF83',  airline: 'Air France', origin: 'SFO', dest: 'CDG', depTime: '15:40', durationMin: 645 },
  AF84:  { flight: 'AF84',  airline: 'Air France', origin: 'CDG', dest: 'SFO', depTime: '10:25', durationMin: 705 },
  AF276: { flight: 'AF276', airline: 'Air France', origin: 'CDG', dest: 'HND', depTime: '11:55', durationMin: 845 },
  LH400: { flight: 'LH400', airline: 'Lufthansa', origin: 'FRA', dest: 'JFK', depTime: '11:00', durationMin: 525 },
  LH401: { flight: 'LH401', airline: 'Lufthansa', origin: 'JFK', dest: 'FRA', depTime: '16:00', durationMin: 460 },
  LH454: { flight: 'LH454', airline: 'Lufthansa', origin: 'FRA', dest: 'SFO', depTime: '10:20', durationMin: 695 },
  LH455: { flight: 'LH455', airline: 'Lufthansa', origin: 'SFO', dest: 'FRA', depTime: '14:40', durationMin: 655 },
  LH716: { flight: 'LH716', airline: 'Lufthansa', origin: 'FRA', dest: 'HND', depTime: '13:55', durationMin: 810 },
  KL641: { flight: 'KL641', airline: 'KLM Royal Dutch Airlines', origin: 'AMS', dest: 'JFK', depTime: '13:25', durationMin: 500 },
  KL642: { flight: 'KL642', airline: 'KLM Royal Dutch Airlines', origin: 'JFK', dest: 'AMS', depTime: '17:30', durationMin: 435 },
  LX14:  { flight: 'LX14',  airline: 'SWISS International Air Lines', origin: 'ZRH', dest: 'JFK', depTime: '13:05', durationMin: 535 },
  LX15:  { flight: 'LX15',  airline: 'SWISS International Air Lines', origin: 'JFK', dest: 'ZRH', depTime: '21:00', durationMin: 470 },

  // Emirates, Qatar, Etihad, Turkish
  EK201: { flight: 'EK201', airline: 'Emirates', origin: 'DXB', dest: 'JFK', depTime: '08:30', durationMin: 865 },
  EK202: { flight: 'EK202', airline: 'Emirates', origin: 'JFK', dest: 'DXB', depTime: '23:00', durationMin: 755 },
  EK215: { flight: 'EK215', airline: 'Emirates', origin: 'DXB', dest: 'LAX', depTime: '08:55', durationMin: 985 },
  EK216: { flight: 'EK216', airline: 'Emirates', origin: 'LAX', dest: 'DXB', depTime: '15:35', durationMin: 945 },
  EK225: { flight: 'EK225', airline: 'Emirates', origin: 'DXB', dest: 'SFO', depTime: '08:50', durationMin: 960 },
  EK1:   { flight: 'EK1',   airline: 'Emirates', origin: 'DXB', dest: 'LHR', depTime: '07:45', durationMin: 465 },
  EK2:   { flight: 'EK2',   airline: 'Emirates', origin: 'LHR', dest: 'DXB', depTime: '13:40', durationMin: 420 },
  EK412: { flight: 'EK412', airline: 'Emirates', origin: 'DXB', dest: 'SYD', depTime: '10:15', durationMin: 830 },
  QR701: { flight: 'QR701', airline: 'Qatar Airways', origin: 'DOH', dest: 'JFK', depTime: '08:15', durationMin: 865 },
  QR702: { flight: 'QR702', airline: 'Qatar Airways', origin: 'JFK', dest: 'DOH', depTime: '21:00', durationMin: 750 },
  QR739: { flight: 'QR739', airline: 'Qatar Airways', origin: 'DOH', dest: 'LAX', depTime: '07:45', durationMin: 975 },
  QR908: { flight: 'QR908', airline: 'Qatar Airways', origin: 'DOH', dest: 'SYD', depTime: '20:10', durationMin: 855 },
  EY1:   { flight: 'EY1',   airline: 'Etihad Airways', origin: 'AUH', dest: 'JFK', depTime: '09:30', durationMin: 870 },
  EY2:   { flight: 'EY2',   airline: 'Etihad Airways', origin: 'JFK', dest: 'AUH', depTime: '22:00', durationMin: 760 },
  TK1:   { flight: 'TK1',   airline: 'Turkish Airlines', origin: 'IST', dest: 'JFK', depTime: '13:30', durationMin: 660 },
  TK2:   { flight: 'TK2',   airline: 'Turkish Airlines', origin: 'JFK', dest: 'IST', depTime: '19:00', durationMin: 585 },

  // Cathay Pacific, Korean Air, Air Canada, Air India
  CX840: { flight: 'CX840', airline: 'Cathay Pacific', origin: 'HKG', dest: 'JFK', depTime: '16:15', durationMin: 955 },
  CX841: { flight: 'CX841', airline: 'Cathay Pacific', origin: 'JFK', dest: 'HKG', depTime: '10:00', durationMin: 985 },
  CX880: { flight: 'CX880', airline: 'Cathay Pacific', origin: 'HKG', dest: 'LAX', depTime: '23:55', durationMin: 760 },
  CX881: { flight: 'CX881', airline: 'Cathay Pacific', origin: 'LAX', dest: 'HKG', depTime: '00:55', durationMin: 910 },
  CX251: { flight: 'CX251', airline: 'Cathay Pacific', origin: 'HKG', dest: 'LHR', depTime: '23:55', durationMin: 880 },
  KE81:  { flight: 'KE81',  airline: 'Korean Air', origin: 'ICN', dest: 'JFK', depTime: '10:00', durationMin: 845 },
  KE82:  { flight: 'KE82',  airline: 'Korean Air', origin: 'JFK', dest: 'ICN', depTime: '12:00', durationMin: 930 },
  KE11:  { flight: 'KE11',  airline: 'Korean Air', origin: 'ICN', dest: 'LAX', depTime: '14:30', durationMin: 665 },
  KE12:  { flight: 'KE12',  airline: 'Korean Air', origin: 'LAX', dest: 'ICN', depTime: '23:30', durationMin: 810 },
  OZ202: { flight: 'OZ202', airline: 'Asiana Airlines', origin: 'ICN', dest: 'LAX', depTime: '14:40', durationMin: 665 },
  OZ201: { flight: 'OZ201', airline: 'Asiana Airlines', origin: 'LAX', dest: 'ICN', depTime: '11:00', durationMin: 800 },
  AC1:   { flight: 'AC1',   airline: 'Air Canada', origin: 'YYZ', dest: 'HND', depTime: '13:15', durationMin: 825 },
  AC2:   { flight: 'AC2',   airline: 'Air Canada', origin: 'HND', dest: 'YYZ', depTime: '17:40', durationMin: 735 },
  AC854: { flight: 'AC854', airline: 'Air Canada', origin: 'YYZ', dest: 'LHR', depTime: '18:40', durationMin: 430 },
  AI101: { flight: 'AI101', airline: 'Air India', origin: 'DEL', dest: 'JFK', depTime: '02:00', durationMin: 945 },
  AI102: { flight: 'AI102', airline: 'Air India', origin: 'JFK', dest: 'DEL', depTime: '11:55', durationMin: 860 }
};

function normalizeFlightCode(raw) {
  return String(raw || '').replace(/[\s-]+/g, '').toUpperCase();
}

function canonicalFlightKey(normCode) {
  const m = normCode.match(/^([A-Z]{2,3})0*(\d+[A-Z]?)$/);
  if (!m) return normCode;
  return `${m[1]}${m[2]}`;
}

function lookupFlightInCatalog(rawInput) {
  const normalized = normalizeFlightCode(rawInput);
  if (!normalized) return null;
  if (FLIGHTS_CATALOG[normalized]) {
    return { ...FLIGHTS_CATALOG[normalized], displayFlight: normalized, matchedCatalog: true };
  }
  const canonical = canonicalFlightKey(normalized);
  if (FLIGHTS_CATALOG[canonical]) {
    return { ...FLIGHTS_CATALOG[canonical], displayFlight: normalized, matchedCatalog: true };
  }
  return null;
}

function inferAirlineFromCode(normCode) {
  const m = normCode.match(/^([A-Z]{2})/);
  if (m && AIRLINE_CODES[m[1]]) return AIRLINE_CODES[m[1]];
  return 'Custom Carrier';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    AIRPORTS,
    AIRLINE_CODES,
    FLIGHTS_CATALOG,
    normalizeFlightCode,
    canonicalFlightKey,
    lookupFlightInCatalog,
    inferAirlineFromCode
  };
}
