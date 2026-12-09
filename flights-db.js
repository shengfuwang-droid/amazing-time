// Global IATA Airport Database, Verified Flight Catalog & Live CORS Flight Route Fetcher
// Exports cleanly onto both browser globalThis/window and Node CommonJS module.exports.

(function (root) {
  const AIRPORTS = {
    // North America
    JFK: { code: 'JFK', city: 'New York', name: 'John F. Kennedy Intl', tz: 'America/New_York', country: 'US' },
    EWR: { code: 'EWR', city: 'Newark / New York', name: 'Newark Liberty Intl', tz: 'America/New_York', country: 'US' },
    LGA: { code: 'LGA', city: 'New York', name: 'LaGuardia', tz: 'America/New_York', country: 'US' },
    BOS: { code: 'BOS', city: 'Boston', name: 'Logan Intl', tz: 'America/New_York', country: 'US' },
    IAD: { code: 'IAD', city: 'Washington, D.C.', name: 'Washington Dulles Intl', tz: 'America/New_York', country: 'US' },
    DCA: { code: 'DCA', city: 'Washington, D.C.', name: 'Ronald Reagan National', tz: 'America/New_York', country: 'US' },
    BWI: { code: 'BWI', city: 'Baltimore', name: 'Baltimore/Washington Intl', tz: 'America/New_York', country: 'US' },
    PHL: { code: 'PHL', city: 'Philadelphia', name: 'Philadelphia Intl', tz: 'America/New_York', country: 'US' },
    CLT: { code: 'CLT', city: 'Charlotte', name: 'Charlotte Douglas Intl', tz: 'America/New_York', country: 'US' },
    ATL: { code: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson Intl', tz: 'America/New_York', country: 'US' },
    RDU: { code: 'RDU', city: 'Raleigh / Durham', name: 'Raleigh–Durham Intl', tz: 'America/New_York', country: 'US' },
    MCO: { code: 'MCO', city: 'Orlando', name: 'Orlando Intl', tz: 'America/New_York', country: 'US' },
    TPA: { code: 'TPA', city: 'Tampa', name: 'Tampa Intl', tz: 'America/New_York', country: 'US' },
    FLL: { code: 'FLL', city: 'Fort Lauderdale', name: 'Fort Lauderdale–Hollywood Intl', tz: 'America/New_York', country: 'US' },
    MIA: { code: 'MIA', city: 'Miami', name: 'Miami Intl', tz: 'America/New_York', country: 'US' },
    DTW: { code: 'DTW', city: 'Detroit', name: 'Detroit Metropolitan', tz: 'America/Detroit', country: 'US' },
    YYZ: { code: 'YYZ', city: 'Toronto', name: 'Toronto Pearson Intl', tz: 'America/Toronto', country: 'CA' },
    YUL: { code: 'YUL', city: 'Montreal', name: 'Montréal-Trudeau Intl', tz: 'America/Toronto', country: 'CA' },
    YOW: { code: 'YOW', city: 'Ottawa', name: 'Ottawa Macdonald–Cartier', tz: 'America/Toronto', country: 'CA' },
    ORD: { code: 'ORD', city: 'Chicago', name: "O'Hare Intl", tz: 'America/Chicago', country: 'US' },
    MDW: { code: 'MDW', city: 'Chicago', name: 'Chicago Midway Intl', tz: 'America/Chicago', country: 'US' },
    MSP: { code: 'MSP', city: 'Minneapolis', name: 'Minneapolis–Saint Paul Intl', tz: 'America/Chicago', country: 'US' },
    BNA: { code: 'BNA', city: 'Nashville', name: 'Nashville Intl', tz: 'America/Chicago', country: 'US' },
    DFW: { code: 'DFW', city: 'Dallas / Fort Worth', name: 'Dallas Fort Worth Intl', tz: 'America/Chicago', country: 'US' },
    IAH: { code: 'IAH', city: 'Houston', name: 'George Bush Intercontinental', tz: 'America/Chicago', country: 'US' },
    AUS: { code: 'AUS', city: 'Austin', name: 'Austin–Bergstrom Intl', tz: 'America/Chicago', country: 'US' },
    DEN: { code: 'DEN', city: 'Denver', name: 'Denver Intl', tz: 'America/Denver', country: 'US' },
    SLC: { code: 'SLC', city: 'Salt Lake City', name: 'Salt Lake City Intl', tz: 'America/Denver', country: 'US' },
    YYC: { code: 'YYC', city: 'Calgary', name: 'Calgary Intl', tz: 'America/Edmonton', country: 'CA' },
    YEG: { code: 'YEG', city: 'Edmonton', name: 'Edmonton Intl', tz: 'America/Edmonton', country: 'CA' },
    PHX: { code: 'PHX', city: 'Phoenix', name: 'Phoenix Sky Harbor Intl', tz: 'America/Phoenix', country: 'US' },
    LAX: { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles Intl', tz: 'America/Los_Angeles', country: 'US' },
    ONT: { code: 'ONT', city: 'Ontario / LA', name: 'Ontario Intl', tz: 'America/Los_Angeles', country: 'US' },
    SNA: { code: 'SNA', city: 'Orange County', name: 'John Wayne Airport', tz: 'America/Los_Angeles', country: 'US' },
    SAN: { code: 'SAN', city: 'San Diego', name: 'San Diego Intl', tz: 'America/Los_Angeles', country: 'US' },
    SFO: { code: 'SFO', city: 'San Francisco', name: 'San Francisco Intl', tz: 'America/Los_Angeles', country: 'US' },
    SJC: { code: 'SJC', city: 'San Jose', name: 'San Jose Mineta Intl', tz: 'America/Los_Angeles', country: 'US' },
    OAK: { code: 'OAK', city: 'Oakland', name: 'Oakland Intl', tz: 'America/Los_Angeles', country: 'US' },
    PDX: { code: 'PDX', city: 'Portland', name: 'Portland Intl', tz: 'America/Los_Angeles', country: 'US' },
    SEA: { code: 'SEA', city: 'Seattle', name: 'Seattle–Tacoma Intl', tz: 'America/Los_Angeles', country: 'US' },
    LAS: { code: 'LAS', city: 'Las Vegas', name: 'Harry Reid Intl', tz: 'America/Los_Angeles', country: 'US' },
    YVR: { code: 'YVR', city: 'Vancouver', name: 'Vancouver Intl', tz: 'America/Vancouver', country: 'CA' },
    ANC: { code: 'ANC', city: 'Anchorage', name: 'Ted Stevens Anchorage Intl', tz: 'America/Anchorage', country: 'US' },
    HNL: { code: 'HNL', city: 'Honolulu', name: 'Daniel K. Inouye Intl', tz: 'Pacific/Honolulu', country: 'US' },
    OGG: { code: 'OGG', city: 'Maui', name: 'Kahului Airport', tz: 'Pacific/Honolulu', country: 'US' },
    MEX: { code: 'MEX', city: 'Mexico City', name: 'Mexico City Intl', tz: 'America/Mexico_City', country: 'MX' },
    CUN: { code: 'CUN', city: 'Cancún', name: 'Cancún Intl', tz: 'America/Cancun', country: 'MX' },
    GDL: { code: 'GDL', city: 'Guadalajara', name: 'Guadalajara Intl', tz: 'America/Mexico_City', country: 'MX' },
    PTY: { code: 'PTY', city: 'Panama City', name: 'Tocumen Intl', tz: 'America/Panama', country: 'PA' },

    // South America
    GRU: { code: 'GRU', city: 'São Paulo', name: 'São Paulo/Guarulhos Intl', tz: 'America/Sao_Paulo', country: 'BR' },
    GIG: { code: 'GIG', city: 'Rio de Janeiro', name: 'Galeão Intl', tz: 'America/Sao_Paulo', country: 'BR' },
    EZE: { code: 'EZE', city: 'Buenos Aires', name: 'Ministro Pistarini Intl', tz: 'America/Argentina/Buenos_Aires', country: 'AR' },
    SCL: { code: 'SCL', city: 'Santiago', name: 'Arturo Merino Benítez Intl', tz: 'America/Santiago', country: 'CL' },
    BOG: { code: 'BOG', city: 'Bogotá', name: 'El Dorado Intl', tz: 'America/Bogota', country: 'CO' },
    LIM: { code: 'LIM', city: 'Lima', name: 'Jorge Chávez Intl', tz: 'America/Lima', country: 'PE' },

    // Europe
    LHR: { code: 'LHR', city: 'London', name: 'Heathrow', tz: 'Europe/London', country: 'GB' },
    LGW: { code: 'LGW', city: 'London', name: 'Gatwick', tz: 'Europe/London', country: 'GB' },
    STN: { code: 'STN', city: 'London', name: 'Stansted', tz: 'Europe/London', country: 'GB' },
    MAN: { code: 'MAN', city: 'Manchester', name: 'Manchester Airport', tz: 'Europe/London', country: 'GB' },
    EDI: { code: 'EDI', city: 'Edinburgh', name: 'Edinburgh Airport', tz: 'Europe/London', country: 'GB' },
    DUB: { code: 'DUB', city: 'Dublin', name: 'Dublin Airport', tz: 'Europe/Dublin', country: 'IE' },
    KEF: { code: 'KEF', city: 'Reykjavik', name: 'Keflavík Intl', tz: 'Atlantic/Reykjavik', country: 'IS' },
    LIS: { code: 'LIS', city: 'Lisbon', name: 'Humberto Delgado', tz: 'Europe/Lisbon', country: 'PT' },
    OPO: { code: 'OPO', city: 'Porto', name: 'Francisco Sá Carneiro', tz: 'Europe/Lisbon', country: 'PT' },
    CDG: { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle', tz: 'Europe/Paris', country: 'FR' },
    ORY: { code: 'ORY', city: 'Paris', name: 'Paris Orly', tz: 'Europe/Paris', country: 'FR' },
    NCE: { code: 'NCE', city: 'Nice', name: "Nice Côte d'Azur", tz: 'Europe/Paris', country: 'FR' },
    AMS: { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', tz: 'Europe/Amsterdam', country: 'NL' },
    BRU: { code: 'BRU', city: 'Brussels', name: 'Brussels Airport', tz: 'Europe/Brussels', country: 'BE' },
    FRA: { code: 'FRA', city: 'Frankfurt', name: 'Frankfurt Airport', tz: 'Europe/Berlin', country: 'DE' },
    MUC: { code: 'MUC', city: 'Munich', name: 'Munich Airport', tz: 'Europe/Berlin', country: 'DE' },
    BER: { code: 'BER', city: 'Berlin', name: 'Berlin Brandenburg', tz: 'Europe/Berlin', country: 'DE' },
    DUS: { code: 'DUS', city: 'Düsseldorf', name: 'Düsseldorf Airport', tz: 'Europe/Berlin', country: 'DE' },
    HAM: { code: 'HAM', city: 'Hamburg', name: 'Hamburg Airport', tz: 'Europe/Berlin', country: 'DE' },
    ZRH: { code: 'ZRH', city: 'Zurich', name: 'Zurich Airport', tz: 'Europe/Zurich', country: 'CH' },
    GVA: { code: 'GVA', city: 'Geneva', name: 'Geneva Airport', tz: 'Europe/Zurich', country: 'CH' },
    VIE: { code: 'VIE', city: 'Vienna', name: 'Vienna Intl', tz: 'Europe/Vienna', country: 'AT' },
    PRG: { code: 'PRG', city: 'Prague', name: 'Václav Havel Prague', tz: 'Europe/Prague', country: 'CZ' },
    BUD: { code: 'BUD', city: 'Budapest', name: 'Budapest Ferenc Liszt', tz: 'Europe/Budapest', country: 'HU' },
    WAW: { code: 'WAW', city: 'Warsaw', name: 'Warsaw Chopin', tz: 'Europe/Warsaw', country: 'PL' },
    MAD: { code: 'MAD', city: 'Madrid', name: 'Adolfo Suárez Madrid–Barajas', tz: 'Europe/Madrid', country: 'ES' },
    BCN: { code: 'BCN', city: 'Barcelona', name: 'Barcelona–El Prat', tz: 'Europe/Madrid', country: 'ES' },
    FCO: { code: 'FCO', city: 'Rome', name: 'Leonardo da Vinci–Fiumicino', tz: 'Europe/Rome', country: 'IT' },
    MXP: { code: 'MXP', city: 'Milan', name: 'Milan Malpensa', tz: 'Europe/Rome', country: 'IT' },
    VCE: { code: 'VCE', city: 'Venice', name: 'Venice Marco Polo', tz: 'Europe/Rome', country: 'IT' },
    CPH: { code: 'CPH', city: 'Copenhagen', name: 'Copenhagen Airport', tz: 'Europe/Copenhagen', country: 'DK' },
    ARN: { code: 'ARN', city: 'Stockholm', name: 'Stockholm Arlanda', tz: 'Europe/Stockholm', country: 'SE' },
    OSL: { code: 'OSL', city: 'Oslo', name: 'Oslo Gardermoen', tz: 'Europe/Oslo', country: 'NO' },
    HEL: { code: 'HEL', city: 'Helsinki', name: 'Helsinki-Vantaa', tz: 'Europe/Helsinki', country: 'FI' },
    ATH: { code: 'ATH', city: 'Athens', name: 'Athens Intl', tz: 'Europe/Athens', country: 'GR' },
    IST: { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', tz: 'Europe/Istanbul', country: 'TR' },

    // Middle East & Africa
    DXB: { code: 'DXB', city: 'Dubai', name: 'Dubai Intl', tz: 'Asia/Dubai', country: 'AE' },
    AUH: { code: 'AUH', city: 'Abu Dhabi', name: 'Zayed Intl', tz: 'Asia/Dubai', country: 'AE' },
    DOH: { code: 'DOH', city: 'Doha', name: 'Hamad Intl', tz: 'Asia/Qatar', country: 'QA' },
    RUH: { code: 'RUH', city: 'Riyadh', name: 'King Khalid Intl', tz: 'Asia/Riyadh', country: 'SA' },
    JED: { code: 'JED', city: 'Jeddah', name: 'King Abdulaziz Intl', tz: 'Asia/Riyadh', country: 'SA' },
    AMM: { code: 'AMM', city: 'Amman', name: 'Queen Alia Intl', tz: 'Asia/Amman', country: 'JO' },
    TLV: { code: 'TLV', city: 'Tel Aviv', name: 'Ben Gurion', tz: 'Asia/Jerusalem', country: 'IL' },
    CAI: { code: 'CAI', city: 'Cairo', name: 'Cairo Intl', tz: 'Africa/Cairo', country: 'EG' },
    CMN: { code: 'CMN', city: 'Casablanca', name: 'Mohammed V Intl', tz: 'Africa/Casablanca', country: 'MA' },
    ADD: { code: 'ADD', city: 'Addis Ababa', name: 'Bole Intl', tz: 'Africa/Addis_Ababa', country: 'ET' },
    NBO: { code: 'NBO', city: 'Nairobi', name: 'Jomo Kenyatta Intl', tz: 'Africa/Nairobi', country: 'KE' },
    JNB: { code: 'JNB', city: 'Johannesburg', name: 'O. R. Tambo Intl', tz: 'Africa/Johannesburg', country: 'ZA' },
    CPT: { code: 'CPT', city: 'Cape Town', name: 'Cape Town Intl', tz: 'Africa/Johannesburg', country: 'ZA' },

    // Asia
    DEL: { code: 'DEL', city: 'New Delhi', name: 'Indira Gandhi Intl', tz: 'Asia/Kolkata', country: 'IN' },
    BOM: { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj Intl', tz: 'Asia/Kolkata', country: 'IN' },
    BLR: { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda Intl', tz: 'Asia/Kolkata', country: 'IN' },
    HYD: { code: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi Intl', tz: 'Asia/Kolkata', country: 'IN' },
    MAA: { code: 'MAA', city: 'Chennai', name: 'Chennai Intl', tz: 'Asia/Kolkata', country: 'IN' },
    CMB: { code: 'CMB', city: 'Colombo', name: 'Bandaranaike Intl', tz: 'Asia/Colombo', country: 'LK' },
    MLE: { code: 'MLE', city: 'Malé', name: 'Velana Intl', tz: 'Indian/Maldives', country: 'MV' },
    BKK: { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi', tz: 'Asia/Bangkok', country: 'TH' },
    DMK: { code: 'DMK', city: 'Bangkok', name: 'Don Mueang Intl', tz: 'Asia/Bangkok', country: 'TH' },
    HKT: { code: 'HKT', city: 'Phuket', name: 'Phuket Intl', tz: 'Asia/Bangkok', country: 'TH' },
    CNX: { code: 'CNX', city: 'Chiang Mai', name: 'Chiang Mai Intl', tz: 'Asia/Bangkok', country: 'TH' },
    SGN: { code: 'SGN', city: 'Ho Chi Minh City', name: 'Tan Son Nhat Intl', tz: 'Asia/Ho_Chi_Minh', country: 'VN' },
    HAN: { code: 'HAN', city: 'Hanoi', name: 'Noi Bai Intl', tz: 'Asia/Bangkok', country: 'VN' },
    DAD: { code: 'DAD', city: 'Da Nang', name: 'Da Nang Intl', tz: 'Asia/Ho_Chi_Minh', country: 'VN' },
    CGK: { code: 'CGK', city: 'Jakarta', name: 'Soekarno–Hatta Intl', tz: 'Asia/Jakarta', country: 'ID' },
    DPS: { code: 'DPS', city: 'Bali / Denpasar', name: 'I Gusti Ngurah Rai Intl', tz: 'Asia/Makassar', country: 'ID' },
    SIN: { code: 'SIN', city: 'Singapore', name: 'Singapore Changi', tz: 'Asia/Singapore', country: 'SG' },
    KUL: { code: 'KUL', city: 'Kuala Lumpur', name: 'Kuala Lumpur Intl', tz: 'Asia/Kuala_Lumpur', country: 'MY' },
    PEN: { code: 'PEN', city: 'Penang', name: 'Penang Intl', tz: 'Asia/Kuala_Lumpur', country: 'MY' },
    MNL: { code: 'MNL', city: 'Manila', name: 'Ninoy Aquino Intl', tz: 'Asia/Manila', country: 'PH' },
    CEB: { code: 'CEB', city: 'Cebu', name: 'Mactan–Cebu Intl', tz: 'Asia/Manila', country: 'PH' },
    HKG: { code: 'HKG', city: 'Hong Kong', name: 'Hong Kong Intl', tz: 'Asia/Hong_Kong', country: 'HK' },
    MFM: { code: 'MFM', city: 'Macau', name: 'Macau Intl', tz: 'Asia/Macau', country: 'MO' },
    TPE: { code: 'TPE', city: 'Taipei', name: 'Taiwan Taoyuan Intl', tz: 'Asia/Taipei', country: 'TW' },
    TSA: { code: 'TSA', city: 'Taipei', name: 'Taipei Songshan', tz: 'Asia/Taipei', country: 'TW' },
    KHH: { code: 'KHH', city: 'Kaohsiung', name: 'Kaohsiung Intl', tz: 'Asia/Taipei', country: 'TW' },
    RMQ: { code: 'RMQ', city: 'Taichung', name: 'Taichung Intl', tz: 'Asia/Taipei', country: 'TW' },
    PEK: { code: 'PEK', city: 'Beijing', name: 'Beijing Capital Intl', tz: 'Asia/Shanghai', country: 'CN' },
    PKX: { code: 'PKX', city: 'Beijing', name: 'Beijing Daxing Intl', tz: 'Asia/Shanghai', country: 'CN' },
    PVG: { code: 'PVG', city: 'Shanghai', name: 'Shanghai Pudong Intl', tz: 'Asia/Shanghai', country: 'CN' },
    SHA: { code: 'SHA', city: 'Shanghai', name: 'Shanghai Hongqiao Intl', tz: 'Asia/Shanghai', country: 'CN' },
    CAN: { code: 'CAN', city: 'Guangzhou', name: 'Guangzhou Baiyun Intl', tz: 'Asia/Shanghai', country: 'CN' },
    SZX: { code: 'SZX', city: 'Shenzhen', name: 'Shenzhen Baoan Intl', tz: 'Asia/Shanghai', country: 'CN' },
    CTU: { code: 'CTU', city: 'Chengdu', name: 'Chengdu Shuangliu', tz: 'Asia/Shanghai', country: 'CN' },
    XMN: { code: 'XMN', city: 'Xiamen', name: 'Xiamen Gaoqi Intl', tz: 'Asia/Shanghai', country: 'CN' },
    ICN: { code: 'ICN', city: 'Seoul', name: 'Incheon Intl', tz: 'Asia/Seoul', country: 'KR' },
    GMP: { code: 'GMP', city: 'Seoul', name: 'Gimpo Intl', tz: 'Asia/Seoul', country: 'KR' },
    PUS: { code: 'PUS', city: 'Busan', name: 'Gimhae Intl', tz: 'Asia/Seoul', country: 'KR' },
    HND: { code: 'HND', city: 'Tokyo', name: 'Tokyo Haneda', tz: 'Asia/Tokyo', country: 'JP' },
    NRT: { code: 'NRT', city: 'Tokyo', name: 'Tokyo Narita', tz: 'Asia/Tokyo', country: 'JP' },
    KIX: { code: 'KIX', city: 'Osaka', name: 'Kansai Intl', tz: 'Asia/Tokyo', country: 'JP' },
    NGO: { code: 'NGO', city: 'Nagoya', name: 'Chubu Centrair Intl', tz: 'Asia/Tokyo', country: 'JP' },
    FUK: { code: 'FUK', city: 'Fukuoka', name: 'Fukuoka Airport', tz: 'Asia/Tokyo', country: 'JP' },
    CTS: { code: 'CTS', city: 'Sapporo', name: 'New Chitose', tz: 'Asia/Tokyo', country: 'JP' },
    OKA: { code: 'OKA', city: 'Okinawa', name: 'Naha Airport', tz: 'Asia/Tokyo', country: 'JP' },

    // Oceania
    PER: { code: 'PER', city: 'Perth', name: 'Perth Airport', tz: 'Australia/Perth', country: 'AU' },
    SYD: { code: 'SYD', city: 'Sydney', name: 'Sydney Kingsford Smith', tz: 'Australia/Sydney', country: 'AU' },
    MEL: { code: 'MEL', city: 'Melbourne', name: 'Melbourne Tullamarine', tz: 'Australia/Melbourne', country: 'AU' },
    BNE: { code: 'BNE', city: 'Brisbane', name: 'Brisbane Airport', tz: 'Australia/Brisbane', country: 'AU' },
    ADL: { code: 'ADL', city: 'Adelaide', name: 'Adelaide Airport', tz: 'Australia/Adelaide', country: 'AU' },
    AKL: { code: 'AKL', city: 'Auckland', name: 'Auckland Airport', tz: 'Pacific/Auckland', country: 'NZ' },
    CHC: { code: 'CHC', city: 'Christchurch', name: 'Christchurch Intl', tz: 'Pacific/Auckland', country: 'NZ' },
    WLG: { code: 'WLG', city: 'Wellington', name: 'Wellington Intl', tz: 'Pacific/Auckland', country: 'NZ' },
    ZQN: { code: 'ZQN', city: 'Queenstown', name: 'Queenstown Airport', tz: 'Pacific/Auckland', country: 'NZ' },
    NAN: { code: 'NAN', city: 'Nadi', name: 'Nadi Intl', tz: 'Pacific/Fiji', country: 'FJ' },
    PPT: { code: 'PPT', city: 'Tahiti / Papeete', name: 'Faaa Intl', tz: 'Pacific/Tahiti', country: 'PF' }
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
    AS: 'Alaska Airlines',
    B6: 'JetBlue Airways',
    WN: 'Southwest Airlines',
    HA: 'Hawaiian Airlines',
    BR: 'EVA Air',
    CI: 'China Airlines',
    JX: 'STARLUX Airlines',
    IT: 'Tigerair Taiwan',
    CX: 'Cathay Pacific',
    HX: 'Hong Kong Airlines',
    UO: 'HK Express',
    AF: 'Air France',
    KL: 'KLM Royal Dutch Airlines',
    LH: 'Lufthansa',
    LX: 'SWISS International Air Lines',
    OS: 'Austrian Airlines',
    SN: 'Brussels Airlines',
    VS: 'Virgin Atlantic',
    EI: 'Aer Lingus',
    TP: 'TAP Air Portugal',
    IB: 'Iberia',
    AZ: 'ITA Airways',
    AY: 'Finnair',
    SK: 'Scandinavian Airlines (SAS)',
    LO: 'LOT Polish Airlines',
    FI: 'Icelandair',
    EK: 'Emirates',
    QR: 'Qatar Airways',
    EY: 'Etihad Airways',
    TK: 'Turkish Airlines',
    SV: 'Saudia',
    RJ: 'Royal Jordanian',
    LY: 'El Al Israel Airlines',
    ET: 'Ethiopian Airlines',
    MS: 'EgyptAir',
    AC: 'Air Canada',
    WS: 'WestJet',
    NZ: 'Air New Zealand',
    VA: 'Virgin Australia',
    JQ: 'Jetstar',
    FJ: 'Fiji Airways',
    KE: 'Korean Air',
    OZ: 'Asiana Airlines',
    CA: 'Air China',
    MU: 'China Eastern Airlines',
    CZ: 'China Southern Airlines',
    HU: 'Hainan Airlines',
    MF: 'XiamenAir',
    AI: 'Air India',
    '6E': 'IndiGo',
    TG: 'Thai Airways',
    MH: 'Malaysia Airlines',
    TR: 'Scoot',
    GA: 'Garuda Indonesia',
    PR: 'Philippine Airlines',
    '5J': 'Cebu Pacific',
    VN: 'Vietnam Airlines',
    VJ: 'VietJet Air',
    LA: 'LATAM Airlines',
    AV: 'Avianca',
    CM: 'Copa Airlines',
    AM: 'Aeroméxico'
  };

  // IATA 2-char carrier -> ICAO 3-char callsign prefix for live ADSBDB route queries
  const IATA_TO_ICAO_AIRLINE = {
    SQ: 'SIA', BA: 'BAW', JL: 'JAL', NH: 'ANA', QF: 'QFA', UA: 'UAL', AA: 'AAL', DL: 'DAL',
    AS: 'ASA', B6: 'JBU', WN: 'SWA', HA: 'HAL', BR: 'EVA', CI: 'CAL', JX: 'SJX', IT: 'TTW',
    CX: 'CPA', HX: 'CRK', UO: 'HKE', AF: 'AFR', KL: 'KLM', LH: 'DLH', LX: 'SWR', OS: 'AUA',
    SN: 'BEL', VS: 'VIR', EI: 'EIN', TP: 'TAP', IB: 'IBE', AZ: 'ITY', AY: 'FIN', SK: 'SAS',
    LO: 'LOT', FI: 'ICE', EK: 'UAE', QR: 'QTR', EY: 'ETD', TK: 'THY', SV: 'SVA', RJ: 'RJA',
    LY: 'ELY', ET: 'ETH', MS: 'MSR', AC: 'ACA', WS: 'WJA', NZ: 'ANZ', VA: 'VOZ', JQ: 'JST',
    FJ: 'FJI', KE: 'KAL', OZ: 'AAR', CA: 'CCA', MU: 'CES', CZ: 'CSN', HU: 'CHH', MF: 'CXA',
    AI: 'AIC', '6E': 'IGO', TG: 'THA', MH: 'MAS', TR: 'TGW', GA: 'GIA', PR: 'PAL', '5J': 'CEB',
    VN: 'HVN', VJ: 'VJC', LA: 'LAN', AV: 'AVA', CM: 'CMP', AM: 'AMX'
  };

  // Verified Real-World Long-Haul & Regional Commercial Flight Schedules
  const FLIGHTS_CATALOG = {
    // Singapore Airlines
    SQ22:  { flight: 'SQ22',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'EWR', depTime: '00:40', durationMin: 1070 },
    SQ21:  { flight: 'SQ21',  airline: 'Singapore Airlines', origin: 'EWR', dest: 'SIN', depTime: '09:35', durationMin: 1125 },
    SQ24:  { flight: 'SQ24',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'JFK', depTime: '12:10', durationMin: 1080 },
    SQ23:  { flight: 'SQ23',  airline: 'Singapore Airlines', origin: 'JFK', dest: 'SIN', depTime: '22:30', durationMin: 1120 },
    SQ32:  { flight: 'SQ32',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'SFO', depTime: '09:15', durationMin: 885 },
    SQ31:  { flight: 'SQ31',  airline: 'Singapore Airlines', origin: 'SFO', dest: 'SIN', depTime: '09:45', durationMin: 1035 },
    SQ34:  { flight: 'SQ34',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'SFO', depTime: '18:40', durationMin: 890 },
    SQ33:  { flight: 'SQ33',  airline: 'Singapore Airlines', origin: 'SFO', dest: 'SIN', depTime: '22:25', durationMin: 1045 },
    SQ38:  { flight: 'SQ38',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'LAX', depTime: '20:45', durationMin: 915 },
    SQ37:  { flight: 'SQ37',  airline: 'Singapore Airlines', origin: 'LAX', dest: 'SIN', depTime: '22:25', durationMin: 1060 },
    SQ36:  { flight: 'SQ36',  airline: 'Singapore Airlines', origin: 'SIN', dest: 'LAX', depTime: '18:45', durationMin: 920 },
    SQ35:  { flight: 'SQ35',  airline: 'Singapore Airlines', origin: 'LAX', dest: 'SIN', depTime: '14:40', durationMin: 1065 },
    SQ12:  { flight: 'SQ12',  airline: 'Singapore Airlines', origin: 'NRT', dest: 'LAX', depTime: '18:40', durationMin: 605 },
    SQ11:  { flight: 'SQ11',  airline: 'Singapore Airlines', origin: 'LAX', dest: 'NRT', depTime: '13:40', durationMin: 735 },
    SQ322: { flight: 'SQ322', airline: 'Singapore Airlines', origin: 'SIN', dest: 'LHR', depTime: '23:45', durationMin: 850 },
    SQ317: { flight: 'SQ317', airline: 'Singapore Airlines', origin: 'LHR', dest: 'SIN', depTime: '11:25', durationMin: 795 },
    SQ308: { flight: 'SQ308', airline: 'Singapore Airlines', origin: 'SIN', dest: 'LHR', depTime: '09:00', durationMin: 855 },

    // British Airways & Virgin Atlantic
    BA178: { flight: 'BA178', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '08:05', durationMin: 415 },
    BA112: { flight: 'BA112', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '18:30', durationMin: 420 },
    BA174: { flight: 'BA174', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '21:00', durationMin: 420 },
    BA172: { flight: 'BA172', airline: 'British Airways', origin: 'JFK', dest: 'LHR', depTime: '20:00', durationMin: 420 },
    BA117: { flight: 'BA117', airline: 'British Airways', origin: 'LHR', dest: 'JFK', depTime: '08:25', durationMin: 480 },
    BA177: { flight: 'BA177', airline: 'British Airways', origin: 'LHR', dest: 'JFK', depTime: '13:10', durationMin: 485 },
    BA179: { flight: 'BA179', airline: 'British Airways', origin: 'LHR', dest: 'JFK', depTime: '18:00', durationMin: 485 },
    BA282: { flight: 'BA282', airline: 'British Airways', origin: 'LAX', dest: 'LHR', depTime: '15:35', durationMin: 625 },
    BA283: { flight: 'BA283', airline: 'British Airways', origin: 'LHR', dest: 'LAX', depTime: '09:50', durationMin: 680 },
    BA268: { flight: 'BA268', airline: 'British Airways', origin: 'LAX', dest: 'LHR', depTime: '20:55', durationMin: 625 },
    BA269: { flight: 'BA269', airline: 'British Airways', origin: 'LHR', dest: 'LAX', depTime: '15:10', durationMin: 685 },
    BA286: { flight: 'BA286', airline: 'British Airways', origin: 'SFO', dest: 'LHR', depTime: '19:20', durationMin: 620 },
    BA287: { flight: 'BA287', airline: 'British Airways', origin: 'LHR', dest: 'SFO', depTime: '10:45', durationMin: 675 },
    BA11:  { flight: 'BA11',  airline: 'British Airways', origin: 'LHR', dest: 'SIN', depTime: '19:15', durationMin: 800 },
    BA12:  { flight: 'BA12',  airline: 'British Airways', origin: 'SIN', dest: 'LHR', depTime: '23:20', durationMin: 855 },
    BA15:  { flight: 'BA15',  airline: 'British Airways', origin: 'LHR', dest: 'SYD', depTime: '21:10', durationMin: 1355 },
    BA16:  { flight: 'BA16',  airline: 'British Airways', origin: 'SYD', dest: 'LHR', depTime: '14:50', durationMin: 1445 },
    BA7:   { flight: 'BA7',   airline: 'British Airways', origin: 'LHR', dest: 'HND', depTime: '09:05', durationMin: 830 },
    BA8:   { flight: 'BA8',   airline: 'British Airways', origin: 'HND', dest: 'LHR', depTime: '13:15', durationMin: 880 },
    VS4:   { flight: 'VS4',   airline: 'Virgin Atlantic', origin: 'JFK', dest: 'LHR', depTime: '18:00', durationMin: 425 },
    VS3:   { flight: 'VS3',   airline: 'Virgin Atlantic', origin: 'LHR', dest: 'JFK', depTime: '09:05', durationMin: 480 },
    VS20:  { flight: 'VS20',  airline: 'Virgin Atlantic', origin: 'SFO', dest: 'LHR', depTime: '16:30', durationMin: 625 },
    VS19:  { flight: 'VS19',  airline: 'Virgin Atlantic', origin: 'LHR', dest: 'SFO', depTime: '11:40', durationMin: 675 },

    // Japan Airlines & ANA
    JL5:   { flight: 'JL5',   airline: 'Japan Airlines', origin: 'JFK', dest: 'HND', depTime: '12:20', durationMin: 875 },
    JL6:   { flight: 'JL6',   airline: 'Japan Airlines', origin: 'HND', dest: 'JFK', depTime: '11:05', durationMin: 775 },
    JL3:   { flight: 'JL3',   airline: 'Japan Airlines', origin: 'JFK', dest: 'HND', depTime: '00:35', durationMin: 870 },
    JL4:   { flight: 'JL4',   airline: 'Japan Airlines', origin: 'HND', dest: 'JFK', depTime: '19:45', durationMin: 770 },
    JL1:   { flight: 'JL1',   airline: 'Japan Airlines', origin: 'SFO', dest: 'HND', depTime: '12:55', durationMin: 680 },
    JL2:   { flight: 'JL2',   airline: 'Japan Airlines', origin: 'HND', dest: 'SFO', depTime: '18:05', durationMin: 565 },
    JL15:  { flight: 'JL15',  airline: 'Japan Airlines', origin: 'LAX', dest: 'HND', depTime: '13:15', durationMin: 715 },
    JL16:  { flight: 'JL16',  airline: 'Japan Airlines', origin: 'HND', dest: 'LAX', depTime: '17:00', durationMin: 595 },
    JL61:  { flight: 'JL61',  airline: 'Japan Airlines', origin: 'LAX', dest: 'NRT', depTime: '12:15', durationMin: 715 },
    JL62:  { flight: 'JL62',  airline: 'Japan Airlines', origin: 'NRT', dest: 'LAX', depTime: '17:00', durationMin: 595 },
    JL9:   { flight: 'JL9',   airline: 'Japan Airlines', origin: 'ORD', dest: 'HND', depTime: '11:25', durationMin: 810 },
    JL10:  { flight: 'JL10',  airline: 'Japan Airlines', origin: 'HND', dest: 'ORD', depTime: '10:50', durationMin: 705 },
    JL43:  { flight: 'JL43',  airline: 'Japan Airlines', origin: 'HND', dest: 'LHR', depTime: '09:45', durationMin: 880 },
    JL44:  { flight: 'JL44',  airline: 'Japan Airlines', origin: 'LHR', dest: 'HND', depTime: '19:20', durationMin: 830 },
    JL97:  { flight: 'JL97',  airline: 'Japan Airlines', origin: 'HND', dest: 'TSA', depTime: '08:50', durationMin: 240 },
    JL98:  { flight: 'JL98',  airline: 'Japan Airlines', origin: 'TSA', dest: 'HND', depTime: '15:35', durationMin: 195 },
    JL809: { flight: 'JL809', airline: 'Japan Airlines', origin: 'NRT', dest: 'TPE', depTime: '18:00', durationMin: 255 },
    JL802: { flight: 'JL802', airline: 'Japan Airlines', origin: 'TPE', dest: 'NRT', depTime: '10:00', durationMin: 200 },
    NH109: { flight: 'NH109', airline: 'All Nippon Airways (ANA)', origin: 'JFK', dest: 'HND', depTime: '13:45', durationMin: 875 },
    NH110: { flight: 'NH110', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'JFK', depTime: '11:00', durationMin: 775 },
    NH159: { flight: 'NH159', airline: 'All Nippon Airways (ANA)', origin: 'JFK', dest: 'HND', depTime: '01:00', durationMin: 875 },
    NH160: { flight: 'NH160', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'JFK', depTime: '22:45', durationMin: 775 },
    NH7:   { flight: 'NH7',   airline: 'All Nippon Airways (ANA)', origin: 'SFO', dest: 'NRT', depTime: '12:10', durationMin: 675 },
    NH8:   { flight: 'NH8',   airline: 'All Nippon Airways (ANA)', origin: 'NRT', dest: 'SFO', depTime: '17:00', durationMin: 565 },
    NH107: { flight: 'NH107', airline: 'All Nippon Airways (ANA)', origin: 'SFO', dest: 'HND', depTime: '00:45', durationMin: 690 },
    NH108: { flight: 'NH108', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'SFO', depTime: '22:55', durationMin: 565 },
    NH105: { flight: 'NH105', airline: 'All Nippon Airways (ANA)', origin: 'LAX', dest: 'HND', depTime: '00:50', durationMin: 715 },
    NH106: { flight: 'NH106', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'LAX', depTime: '22:55', durationMin: 595 },
    NH211: { flight: 'NH211', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'LHR', depTime: '09:55', durationMin: 880 },
    NH212: { flight: 'NH212', airline: 'All Nippon Airways (ANA)', origin: 'LHR', dest: 'HND', depTime: '19:00', durationMin: 825 },
    NH851: { flight: 'NH851', airline: 'All Nippon Airways (ANA)', origin: 'HND', dest: 'TSA', depTime: '09:40', durationMin: 230 },
    NH852: { flight: 'NH852', airline: 'All Nippon Airways (ANA)', origin: 'TSA', dest: 'HND', depTime: '13:30', durationMin: 190 },

    // EVA Air, China Airlines, STARLUX (Taiwan routes)
    BR11:  { flight: 'BR11',  airline: 'EVA Air', origin: 'LAX', dest: 'TPE', depTime: '22:35', durationMin: 880 },
    BR12:  { flight: 'BR12',  airline: 'EVA Air', origin: 'TPE', dest: 'LAX', depTime: '19:20', durationMin: 705 },
    BR15:  { flight: 'BR15',  airline: 'EVA Air', origin: 'LAX', dest: 'TPE', depTime: '00:15', durationMin: 885 },
    BR16:  { flight: 'BR16',  airline: 'EVA Air', origin: 'TPE', dest: 'LAX', depTime: '23:55', durationMin: 705 },
    BR5:   { flight: 'BR5',   airline: 'EVA Air', origin: 'LAX', dest: 'TPE', depTime: '11:25', durationMin: 885 },
    BR6:   { flight: 'BR6',   airline: 'EVA Air', origin: 'TPE', dest: 'LAX', depTime: '10:15', durationMin: 700 },
    BR17:  { flight: 'BR17',  airline: 'EVA Air', origin: 'SFO', dest: 'TPE', depTime: '23:30', durationMin: 860 },
    BR18:  { flight: 'BR18',  airline: 'EVA Air', origin: 'TPE', dest: 'SFO', depTime: '19:40', durationMin: 685 },
    BR27:  { flight: 'BR27',  airline: 'EVA Air', origin: 'SFO', dest: 'TPE', depTime: '00:15', durationMin: 865 },
    BR28:  { flight: 'BR28',  airline: 'EVA Air', origin: 'TPE', dest: 'SFO', depTime: '23:30', durationMin: 685 },
    BR7:   { flight: 'BR7',   airline: 'EVA Air', origin: 'SFO', dest: 'TPE', depTime: '12:00', durationMin: 860 },
    BR8:   { flight: 'BR8',   airline: 'EVA Air', origin: 'TPE', dest: 'SFO', depTime: '10:15', durationMin: 680 },
    BR25:  { flight: 'BR25',  airline: 'EVA Air', origin: 'SEA', dest: 'TPE', depTime: '00:30', durationMin: 815 },
    BR26:  { flight: 'BR26',  airline: 'EVA Air', origin: 'TPE', dest: 'SEA', depTime: '23:40', durationMin: 650 },
    BR31:  { flight: 'BR31',  airline: 'EVA Air', origin: 'JFK', dest: 'TPE', depTime: '00:15', durationMin: 1035 },
    BR32:  { flight: 'BR32',  airline: 'EVA Air', origin: 'TPE', dest: 'JFK', depTime: '19:10', durationMin: 895 },
    BR35:  { flight: 'BR35',  airline: 'EVA Air', origin: 'YYZ', dest: 'TPE', depTime: '00:45', durationMin: 975 },
    BR36:  { flight: 'BR36',  airline: 'EVA Air', origin: 'TPE', dest: 'YYZ', depTime: '19:40', durationMin: 855 },
    BR55:  { flight: 'BR55',  airline: 'EVA Air', origin: 'ORD', dest: 'TPE', depTime: '23:30', durationMin: 965 },
    BR56:  { flight: 'BR56',  airline: 'EVA Air', origin: 'TPE', dest: 'ORD', depTime: '20:00', durationMin: 840 },
    BR51:  { flight: 'BR51',  airline: 'EVA Air', origin: 'IAH', dest: 'TPE', depTime: '23:50', durationMin: 985 },
    BR52:  { flight: 'BR52',  airline: 'EVA Air', origin: 'TPE', dest: 'IAH', depTime: '21:00', durationMin: 865 },
    BR9:   { flight: 'BR9',   airline: 'EVA Air', origin: 'YVR', dest: 'TPE', depTime: '00:15', durationMin: 795 },
    BR10:  { flight: 'BR10',  airline: 'EVA Air', origin: 'TPE', dest: 'YVR', depTime: '23:55', durationMin: 640 },
    BR67:  { flight: 'BR67',  airline: 'EVA Air', origin: 'TPE', dest: 'LHR', depTime: '08:55', durationMin: 980 },
    BR68:  { flight: 'BR68',  airline: 'EVA Air', origin: 'LHR', dest: 'TPE', depTime: '21:20', durationMin: 965 },
    BR87:  { flight: 'BR87',  airline: 'EVA Air', origin: 'TPE', dest: 'CDG', depTime: '23:30', durationMin: 880 },
    BR88:  { flight: 'BR88',  airline: 'EVA Air', origin: 'CDG', dest: 'TPE', depTime: '11:20', durationMin: 790 },
    BR75:  { flight: 'BR75',  airline: 'EVA Air', origin: 'TPE', dest: 'AMS', depTime: '08:30', durationMin: 970 },
    BR65:  { flight: 'BR65',  airline: 'EVA Air', origin: 'TPE', dest: 'VIE', depTime: '23:35', durationMin: 840 },
    CI3:   { flight: 'CI3',   airline: 'China Airlines', origin: 'SFO', dest: 'TPE', depTime: '23:40', durationMin: 865 },
    CI4:   { flight: 'CI4',   airline: 'China Airlines', origin: 'TPE', dest: 'SFO', depTime: '23:30', durationMin: 680 },
    CI7:   { flight: 'CI7',   airline: 'China Airlines', origin: 'LAX', dest: 'TPE', depTime: '22:50', durationMin: 885 },
    CI8:   { flight: 'CI8',   airline: 'China Airlines', origin: 'TPE', dest: 'LAX', depTime: '23:50', durationMin: 705 },
    CI5:   { flight: 'CI5',   airline: 'China Airlines', origin: 'LAX', dest: 'TPE', depTime: '14:45', durationMin: 885 },
    CI6:   { flight: 'CI6',   airline: 'China Airlines', origin: 'TPE', dest: 'LAX', depTime: '17:00', durationMin: 705 },
    CI23:  { flight: 'CI23',  airline: 'China Airlines', origin: 'ONT', dest: 'TPE', depTime: '22:40', durationMin: 890 },
    CI24:  { flight: 'CI24',  airline: 'China Airlines', origin: 'TPE', dest: 'ONT', depTime: '18:10', durationMin: 705 },
    CI11:  { flight: 'CI11',  airline: 'China Airlines', origin: 'JFK', dest: 'TPE', depTime: '00:35', durationMin: 1040 },
    CI12:  { flight: 'CI12',  airline: 'China Airlines', origin: 'TPE', dest: 'JFK', depTime: '17:30', durationMin: 895 },
    CI21:  { flight: 'CI21',  airline: 'China Airlines', origin: 'SEA', dest: 'TPE', depTime: '00:40', durationMin: 815 },
    CI22:  { flight: 'CI22',  airline: 'China Airlines', origin: 'TPE', dest: 'SEA', depTime: '23:30', durationMin: 650 },
    CI31:  { flight: 'CI31',  airline: 'China Airlines', origin: 'YVR', dest: 'TPE', depTime: '00:30', durationMin: 795 },
    CI32:  { flight: 'CI32',  airline: 'China Airlines', origin: 'TPE', dest: 'YVR', depTime: '23:55', durationMin: 640 },
    CI51:  { flight: 'CI51',  airline: 'China Airlines', origin: 'TPE', dest: 'SYD', depTime: '23:00', durationMin: 555 },
    CI52:  { flight: 'CI52',  airline: 'China Airlines', origin: 'SYD', dest: 'TPE', depTime: '22:10', durationMin: 560 },
    CI61:  { flight: 'CI61',  airline: 'China Airlines', origin: 'TPE', dest: 'FRA', depTime: '23:25', durationMin: 865 },
    CI62:  { flight: 'CI62',  airline: 'China Airlines', origin: 'FRA', dest: 'TPE', depTime: '11:20', durationMin: 785 },
    CI73:  { flight: 'CI73',  airline: 'China Airlines', origin: 'TPE', dest: 'AMS', depTime: '23:45', durationMin: 875 },
    CI81:  { flight: 'CI81',  airline: 'China Airlines', origin: 'TPE', dest: 'LHR', depTime: '08:55', durationMin: 910 },
    CI100: { flight: 'CI100', airline: 'China Airlines', origin: 'TPE', dest: 'NRT', depTime: '08:55', durationMin: 195 },
    CI101: { flight: 'CI101', airline: 'China Airlines', origin: 'NRT', dest: 'TPE', depTime: '14:35', durationMin: 245 },
    JX1:   { flight: 'JX1',   airline: 'STARLUX Airlines', origin: 'LAX', dest: 'TPE', depTime: '23:20', durationMin: 885 },
    JX2:   { flight: 'JX2',   airline: 'STARLUX Airlines', origin: 'TPE', dest: 'LAX', depTime: '23:40', durationMin: 705 },
    JX11:  { flight: 'JX11',  airline: 'STARLUX Airlines', origin: 'SFO', dest: 'TPE', depTime: '23:40', durationMin: 860 },
    JX12:  { flight: 'JX12',  airline: 'STARLUX Airlines', origin: 'TPE', dest: 'SFO', depTime: '23:30', durationMin: 680 },
    JX31:  { flight: 'JX31',  airline: 'STARLUX Airlines', origin: 'SEA', dest: 'TPE', depTime: '00:45', durationMin: 815 },
    JX32:  { flight: 'JX32',  airline: 'STARLUX Airlines', origin: 'TPE', dest: 'SEA', depTime: '20:00', durationMin: 650 },
    JX800: { flight: 'JX800', airline: 'STARLUX Airlines', origin: 'TPE', dest: 'NRT', depTime: '08:30', durationMin: 195 },
    JX801: { flight: 'JX801', airline: 'STARLUX Airlines', origin: 'NRT', dest: 'TPE', depTime: '13:45', durationMin: 245 },
    JX820: { flight: 'JX820', airline: 'STARLUX Airlines', origin: 'TPE', dest: 'KIX', depTime: '07:40', durationMin: 165 },
    JX821: { flight: 'JX821', airline: 'STARLUX Airlines', origin: 'KIX', dest: 'TPE', depTime: '12:30', durationMin: 195 },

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
    UA29:  { flight: 'UA29',  airline: 'United Airlines', origin: 'SFO', dest: 'SIN', depTime: '10:35', durationMin: 1035 },
    UA28:  { flight: 'UA28',  airline: 'United Airlines', origin: 'SIN', dest: 'SFO', depTime: '20:50', durationMin: 880 },
    UA853: { flight: 'UA853', airline: 'United Airlines', origin: 'SFO', dest: 'TPE', depTime: '23:35', durationMin: 855 },
    UA852: { flight: 'UA852', airline: 'United Airlines', origin: 'TPE', dest: 'SFO', depTime: '12:10', durationMin: 685 },
    UA871: { flight: 'UA871', airline: 'United Airlines', origin: 'SFO', dest: 'TPE', depTime: '13:50', durationMin: 850 },
    UA872: { flight: 'UA872', airline: 'United Airlines', origin: 'TPE', dest: 'SFO', depTime: '10:55', durationMin: 685 },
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
    AA27:  { flight: 'AA27',  airline: 'American Airlines', origin: 'LAX', dest: 'HND', depTime: '00:55', durationMin: 720 },
    AA26:  { flight: 'AA26',  airline: 'American Airlines', origin: 'HND', dest: 'LAX', depTime: '19:30', durationMin: 595 },
    AA73:  { flight: 'AA73',  airline: 'American Airlines', origin: 'LAX', dest: 'SYD', depTime: '22:15', durationMin: 915 },
    AA72:  { flight: 'AA72',  airline: 'American Airlines', origin: 'SYD', dest: 'LAX', depTime: '10:15', durationMin: 830 },
    DL1:   { flight: 'DL1',   airline: 'Delta Air Lines', origin: 'JFK', dest: 'LHR', depTime: '19:30', durationMin: 430 },
    DL2:   { flight: 'DL2',   airline: 'Delta Air Lines', origin: 'LHR', dest: 'JFK', depTime: '11:00', durationMin: 485 },
    DL69:  { flight: 'DL69',  airline: 'Delta Air Lines', origin: 'SEA', dest: 'TPE', depTime: '11:15', durationMin: 810 },
    DL68:  { flight: 'DL68',  airline: 'Delta Air Lines', origin: 'TPE', dest: 'SEA', depTime: '17:25', durationMin: 655 },
    DL275: { flight: 'DL275', airline: 'Delta Air Lines', origin: 'DTW', dest: 'HND', depTime: '12:25', durationMin: 830 },
    DL276: { flight: 'DL276', airline: 'Delta Air Lines', origin: 'HND', dest: 'DTW', depTime: '16:25', durationMin: 735 },
    DL295: { flight: 'DL295', airline: 'Delta Air Lines', origin: 'ATL', dest: 'HND', depTime: '10:15', durationMin: 870 },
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
    EK366: { flight: 'EK366', airline: 'Emirates', origin: 'DXB', dest: 'TPE', depTime: '03:40', durationMin: 515 },
    EK367: { flight: 'EK367', airline: 'Emirates', origin: 'TPE', dest: 'DXB', depTime: '23:35', durationMin: 575 },
    QR701: { flight: 'QR701', airline: 'Qatar Airways', origin: 'DOH', dest: 'JFK', depTime: '08:15', durationMin: 865 },
    QR702: { flight: 'QR702', airline: 'Qatar Airways', origin: 'JFK', dest: 'DOH', depTime: '21:00', durationMin: 750 },
    QR739: { flight: 'QR739', airline: 'Qatar Airways', origin: 'DOH', dest: 'LAX', depTime: '07:45', durationMin: 975 },
    QR908: { flight: 'QR908', airline: 'Qatar Airways', origin: 'DOH', dest: 'SYD', depTime: '20:10', durationMin: 855 },
    EY1:   { flight: 'EY1',   airline: 'Etihad Airways', origin: 'AUH', dest: 'JFK', depTime: '09:30', durationMin: 870 },
    EY2:   { flight: 'EY2',   airline: 'Etihad Airways', origin: 'JFK', dest: 'AUH', depTime: '22:00', durationMin: 760 },
    TK1:   { flight: 'TK1',   airline: 'Turkish Airlines', origin: 'IST', dest: 'JFK', depTime: '13:30', durationMin: 660 },
    TK2:   { flight: 'TK2',   airline: 'Turkish Airlines', origin: 'JFK', dest: 'IST', depTime: '19:00', durationMin: 585 },
    TK24:  { flight: 'TK24',  airline: 'Turkish Airlines', origin: 'IST', dest: 'TPE', depTime: '01:45', durationMin: 660 },
    TK25:  { flight: 'TK25',  airline: 'Turkish Airlines', origin: 'TPE', dest: 'IST', depTime: '21:55', durationMin: 745 },

    // Cathay Pacific, Korean Air, Air Canada, Air India
    CX840: { flight: 'CX840', airline: 'Cathay Pacific', origin: 'HKG', dest: 'JFK', depTime: '16:15', durationMin: 955 },
    CX841: { flight: 'CX841', airline: 'Cathay Pacific', origin: 'JFK', dest: 'HKG', depTime: '10:00', durationMin: 985 },
    CX844: { flight: 'CX844', airline: 'Cathay Pacific', origin: 'HKG', dest: 'JFK', depTime: '09:05', durationMin: 955 },
    CX845: { flight: 'CX845', airline: 'Cathay Pacific', origin: 'JFK', dest: 'HKG', depTime: '01:10', durationMin: 990 },
    CX880: { flight: 'CX880', airline: 'Cathay Pacific', origin: 'HKG', dest: 'LAX', depTime: '23:55', durationMin: 760 },
    CX881: { flight: 'CX881', airline: 'Cathay Pacific', origin: 'LAX', dest: 'HKG', depTime: '00:55', durationMin: 910 },
    CX872: { flight: 'CX872', airline: 'Cathay Pacific', origin: 'HKG', dest: 'SFO', depTime: '00:50', durationMin: 740 },
    CX873: { flight: 'CX873', airline: 'Cathay Pacific', origin: 'SFO', dest: 'HKG', depTime: '00:45', durationMin: 895 },
    CX251: { flight: 'CX251', airline: 'Cathay Pacific', origin: 'HKG', dest: 'LHR', depTime: '23:55', durationMin: 880 },
    CX494: { flight: 'CX494', airline: 'Cathay Pacific', origin: 'HKG', dest: 'TPE', depTime: '10:25', durationMin: 115 },
    CX495: { flight: 'CX495', airline: 'Cathay Pacific', origin: 'TPE', dest: 'HKG', depTime: '13:20', durationMin: 120 },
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
    const m = normCode.match(/^([A-Z0-9]{2,3}?)0*(\d+[A-Z]?)$/);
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
    const m2 = normCode.match(/^([A-Z0-9]{2})\d/);
    if (m2 && AIRLINE_CODES[m2[1]]) return AIRLINE_CODES[m2[1]];
    const m3 = normCode.match(/^([A-Z]{3})\d/);
    if (m3) {
      for (const [iata, icao] of Object.entries(IATA_TO_ICAO_AIRLINE)) {
        if (icao === m3[1] && AIRLINE_CODES[iata]) return AIRLINE_CODES[iata];
      }
    }
    return 'Custom Carrier';
  }

  // Great-circle Haversine distance & realistic block flight duration (taxi + climb + jet-stream cruise)
  function estimateDurationMinFromCoords(lat1, lon1, lat2, lon2) {
    const toRad = deg => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const distKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Determine eastward vs westward shortest longitude delta (-180..+180)
    let deltaLon = ((lon2 - lon1 + 540) % 360) - 180;
    // Eastbound benefits from mid-latitude jet stream (~875 km/h), westbound faces headwinds (~795 km/h)
    const cruiseKmh = distKm < 1500 ? 700 : (deltaLon >= 0 ? 870 : 795);
    const rawMin = (distKm / cruiseKmh) * 60 + 38; // +38m taxi/takeoff/approach
    return Math.max(60, Math.round(rawMin / 5) * 5);
  }

  // Resolve IANA timezone for an unlisted airport via CORS-enabled Open-Meteo (with longitude fallback)
  async function resolveAirportTimezone(lat, lon) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${Number(lat).toFixed(4)}&longitude=${Number(lon).toFixed(4)}&timezone=auto&forecast_days=1`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && data.timezone) return data.timezone;
      }
    } catch (_) {}
    // Longitude fallback (note: Etc/GMT signs are inverted per POSIX)
    const approxOffset = Math.round(lon / 15);
    if (approxOffset === 0) return 'UTC';
    const posixSign = approxOffset > 0 ? '-' : '+';
    return `Etc/GMT${posixSign}${Math.abs(approxOffset)}`;
  }

  async function ensureAirportRegistered(endpointObj) {
    const code = String(endpointObj.iata_code || endpointObj.icao_code || '').toUpperCase();
    if (!code) return null;
    if (AIRPORTS[code]) return AIRPORTS[code];

    const tz = await resolveAirportTimezone(endpointObj.latitude || 0, endpointObj.longitude || 0);
    AIRPORTS[code] = {
      code,
      city: endpointObj.municipality || code,
      name: (endpointObj.name || `${code} Airport`).replace(/ International Airport$/i, ' Intl'),
      tz,
      country: endpointObj.country_iso_name || ''
    };
    return AIRPORTS[code];
  }

  const liveRouteCache = new Map();

  // Live CORS flight route fetcher using api.adsbdb.com (supports both IATA & ICAO flight numbers)
  async function fetchLiveFlightRoute(rawInput) {
    const norm = normalizeFlightCode(rawInput);
    if (!norm || !/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(norm)) return null;

    const existing = lookupFlightInCatalog(norm);
    if (existing) return existing;
    if (liveRouteCache.has(norm)) return liveRouteCache.get(norm);

    const candidates = [norm];
    const canon = canonicalFlightKey(norm);
    if (canon !== norm) candidates.push(canon);

    const mIata = canon.match(/^([A-Z0-9]{2})(\d+[A-Z]?)$/);
    if (mIata && IATA_TO_ICAO_AIRLINE[mIata[1]]) {
      candidates.push(`${IATA_TO_ICAO_AIRLINE[mIata[1]]}${mIata[2]}`);
    }

    for (const queryCallsign of candidates) {
      try {
        const res = await fetch(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(queryCallsign)}`);
        if (!res.ok) continue;
        const json = await res.json();
        const route = json && json.response && json.response.flightroute;
        if (!route || !route.origin || !route.destination) continue;

        const origAirport = await ensureAirportRegistered(route.origin);
        const destAirport = await ensureAirportRegistered(route.destination);
        if (!origAirport || !destAirport) continue;

        const durationMin = estimateDurationMinFromCoords(
          route.origin.latitude, route.origin.longitude,
          route.destination.latitude, route.destination.longitude
        );
        const airlineName = (route.airline && route.airline.name) || inferAirlineFromCode(norm);

        // Sensible default departure time heuristic (long-haul >9h defaults to 11:30 or 22:30, short/mid to 10:30)
        const depTime = durationMin >= 720 ? '22:30' : '10:30';

        const entry = {
          flight: norm,
          displayFlight: norm,
          airline: airlineName,
          origin: origAirport.code,
          dest: destAirport.code,
          depTime,
          durationMin,
          matchedCatalog: false,
          liveRouteFetched: true
        };
        FLIGHTS_CATALOG[norm] = entry;
        liveRouteCache.set(norm, entry);
        return entry;
      } catch (_) {}
    }

    liveRouteCache.set(norm, null);
    return null;
  }

  const exported = {
    AIRPORTS,
    AIRLINE_CODES,
    IATA_TO_ICAO_AIRLINE,
    FLIGHTS_CATALOG,
    normalizeFlightCode,
    canonicalFlightKey,
    lookupFlightInCatalog,
    inferAirlineFromCode,
    estimateDurationMinFromCoords,
    fetchLiveFlightRoute
  };

  // Expose on BOTH browser window/globalThis AND CommonJS module.exports
  if (root) {
    root.FlightsDB = exported;
    root.AIRPORTS = AIRPORTS;
    root.AIRLINE_CODES = AIRLINE_CODES;
    root.IATA_TO_ICAO_AIRLINE = IATA_TO_ICAO_AIRLINE;
    root.FLIGHTS_CATALOG = FLIGHTS_CATALOG;
    root.normalizeFlightCode = normalizeFlightCode;
    root.canonicalFlightKey = canonicalFlightKey;
    root.lookupFlightInCatalog = lookupFlightInCatalog;
    root.inferAirlineFromCode = inferAirlineFromCode;
    root.fetchLiveFlightRoute = fetchLiveFlightRoute;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
