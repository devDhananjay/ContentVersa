export interface RailwayStationRef {
  code: string;
  name: string;
  city: string;
  state: string;
  zone: string;
}

export const MAJOR_RAILWAY_STATIONS: RailwayStationRef[] = [
  { code: "NDLS", name: "New Delhi", city: "New Delhi", state: "Delhi", zone: "NR" },
  { code: "DLI", name: "Old Delhi Junction", city: "Delhi", state: "Delhi", zone: "NR" },
  { code: "NZM", name: "Hazrat Nizamuddin", city: "New Delhi", state: "Delhi", zone: "NR" },
  { code: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", city: "Mumbai", state: "Maharashtra", zone: "CR" },
  { code: "MMCT", name: "Mumbai Central", city: "Mumbai", state: "Maharashtra", zone: "WR" },
  { code: "LTT", name: "Lokmanya Tilak Terminus", city: "Mumbai", state: "Maharashtra", zone: "CR" },
  { code: "HWH", name: "Howrah Junction", city: "Kolkata", state: "West Bengal", zone: "ER" },
  { code: "SDAH", name: "Sealdah", city: "Kolkata", state: "West Bengal", zone: "ER" },
  { code: "MAS", name: "Puratchi Thalaivar Dr. MGR Chennai Central", city: "Chennai", state: "Tamil Nadu", zone: "SR" },
  { code: "SBC", name: "KSR Bengaluru City Junction", city: "Bengaluru", state: "Karnataka", zone: "SWR" },
  { code: "YPR", name: "Yesvantpur Junction", city: "Bengaluru", state: "Karnataka", zone: "SWR" },
  { code: "SC", name: "Secunderabad Junction", city: "Hyderabad", state: "Telangana", zone: "SCR" },
  { code: "HYB", name: "Hyderabad Deccan (Nampally)", city: "Hyderabad", state: "Telangana", zone: "SCR" },
  { code: "ADI", name: "Ahmedabad Junction", city: "Ahmedabad", state: "Gujarat", zone: "WR" },
  { code: "PUNE", name: "Pune Junction", city: "Pune", state: "Maharashtra", zone: "CR" },
  { code: "JP", name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan", zone: "NWR" },
  { code: "LKO", name: "Lucknow Charbagh NR", city: "Lucknow", state: "Uttar Pradesh", zone: "NR" },
  { code: "CNB", name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh", zone: "NCR" },
  { code: "PRYJ", name: "Prayagraj Junction", city: "Prayagraj", state: "Uttar Pradesh", zone: "NCR" },
  { code: "BSB", name: "Varanasi Junction", city: "Varanasi", state: "Uttar Pradesh", zone: "NR" },
  { code: "PNBE", name: "Patna Junction", city: "Patna", state: "Bihar", zone: "ECR" },
  { code: "BPL", name: "Bhopal Junction", city: "Bhopal", state: "Madhya Pradesh", zone: "WCR" },
  { code: "NGP", name: "Nagpur Junction", city: "Nagpur", state: "Maharashtra", zone: "CR" },
  { code: "VSKP", name: "Visakhapatnam Junction", city: "Visakhapatnam", state: "Andhra Pradesh", zone: "ECoR" },
  { code: "GHY", name: "Guwahati", city: "Guwahati", state: "Assam", zone: "NFR" },
  { code: "ERS", name: "Ernakulam Junction", city: "Kochi", state: "Kerala", zone: "SR" },
  { code: "CDG", name: "Chandigarh Junction", city: "Chandigarh", state: "Chandigarh", zone: "NR" },
  { code: "ASR", name: "Amritsar Junction", city: "Amritsar", state: "Punjab", zone: "NR" },
  { code: "ANVT", name: "Anand Vihar Terminal", city: "New Delhi", state: "Delhi", zone: "NR" },
  { code: "DEE", name: "Delhi Sarai Rohilla", city: "Delhi", state: "Delhi", zone: "NR" },
  { code: "GZB", name: "Ghaziabad Junction", city: "Ghaziabad", state: "Uttar Pradesh", zone: "NR" },
  { code: "MB", name: "Moradabad Junction", city: "Moradabad", state: "Uttar Pradesh", zone: "NR" },
  { code: "BE", name: "Bareilly Junction", city: "Bareilly", state: "Uttar Pradesh", zone: "NR" },
  { code: "LDH", name: "Ludhiana Junction", city: "Ludhiana", state: "Punjab", zone: "NR" },
  { code: "JUC", name: "Jalandhar City", city: "Jalandhar", state: "Punjab", zone: "NR" },
  { code: "UMB", name: "Ambala Cantt", city: "Ambala", state: "Haryana", zone: "NR" },
  { code: "PTK", name: "Pathankot Junction", city: "Pathankot", state: "Punjab", zone: "NR" },
  { code: "JAT", name: "Jammu Tawi", city: "Jammu", state: "Jammu & Kashmir", zone: "NR" },
  { code: "DDN", name: "Dehradun", city: "Dehradun", state: "Uttarakhand", zone: "NR" },
  { code: "HW", name: "Haridwar Junction", city: "Haridwar", state: "Uttarakhand", zone: "NR" },
  { code: "BDTS", name: "Bandra Terminus", city: "Mumbai", state: "Maharashtra", zone: "WR" },
  { code: "DR", name: "Dadar (Central)", city: "Mumbai", state: "Maharashtra", zone: "CR" },
  { code: "KYN", name: "Kalyan Junction", city: "Kalyan", state: "Maharashtra", zone: "CR" },
  { code: "TNA", name: "Thane", city: "Thane", state: "Maharashtra", zone: "CR" },
  { code: "PNVL", name: "Panvel", city: "Navi Mumbai", state: "Maharashtra", zone: "CR" },
  { code: "LNL", name: "Lonavla", city: "Lonavala", state: "Maharashtra", zone: "CR" },
  { code: "NK", name: "Nasik Road", city: "Nashik", state: "Maharashtra", zone: "CR" },
  { code: "BSL", name: "Bhusaval Junction", city: "Bhusawal", state: "Maharashtra", zone: "CR" },
  { code: "SUR", name: "Solapur Junction", city: "Solapur", state: "Maharashtra", zone: "CR" },
  { code: "KOP", name: "Kolhapur CSMT", city: "Kolhapur", state: "Maharashtra", zone: "CR" },
  { code: "MAO", name: "Madgaon Junction", city: "Madgaon", state: "Goa", zone: "KR" },
  { code: "RN", name: "Ratnagiri", city: "Ratnagiri", state: "Maharashtra", zone: "KR" },
  { code: "ST", name: "Surat", city: "Surat", state: "Gujarat", zone: "WR" },
  { code: "BRCS", name: "Bharuch Junction", city: "Bharuch", state: "Gujarat", zone: "WR" },
  { code: "BRC", name: "Vadodara Junction", city: "Vadodara", state: "Gujarat", zone: "WR" },
  { code: "RJT", name: "Rajkot Junction", city: "Rajkot", state: "Gujarat", zone: "WR" },
  { code: "JAM", name: "Jamnagar", city: "Jamnagar", state: "Gujarat", zone: "WR" },
  { code: "GIMB", name: "Gandhidham Junction", city: "Gandhidham", state: "Gujarat", zone: "WR" },
  { code: "INDB", name: "Indore Junction", city: "Indore", state: "Madhya Pradesh", zone: "WR" },
  { code: "UJN", name: "Ujjain Junction", city: "Ujjain", state: "Madhya Pradesh", zone: "WR" },
  { code: "JU", name: "Jodhpur Junction", city: "Jodhpur", state: "Rajasthan", zone: "NWR" },
  { code: "BKN", name: "Bikaner Junction", city: "Bikaner", state: "Rajasthan", zone: "NWR" },
  { code: "AII", name: "Ajmer Junction", city: "Ajmer", state: "Rajasthan", zone: "NWR" },
  { code: "UDZ", name: "Udaipur City", city: "Udaipur", state: "Rajasthan", zone: "NWR" },
  { code: "KOTA", name: "Kota Junction", city: "Kota", state: "Rajasthan", zone: "WCR" },
  { code: "GWL", name: "Gwalior Junction", city: "Gwalior", state: "Madhya Pradesh", zone: "NCR" },
  { code: "JHS", name: "Jhansi Junction", city: "Jhansi", state: "Uttar Pradesh", zone: "NCR" },
  { code: "AGC", name: "Agra Cantt", city: "Agra", state: "Uttar Pradesh", zone: "NCR" },
  { code: "MTJ", name: "Mathura Junction", city: "Mathura", state: "Uttar Pradesh", zone: "NCR" },
  { code: "ALJN", name: "Aligarh Junction", city: "Aligarh", state: "Uttar Pradesh", zone: "NCR" },
  { code: "ET", name: "Itarsi Junction", city: "Itarsi", state: "Madhya Pradesh", zone: "WCR" },
  { code: "JBP", name: "Jabalpur Junction", city: "Jabalpur", state: "Madhya Pradesh", zone: "WCR" },
  { code: "RKMP", name: "Rani Kamalapati", city: "Bhopal", state: "Madhya Pradesh", zone: "WCR" },
  { code: "KTE", name: "Katni Junction", city: "Katni", state: "Madhya Pradesh", zone: "WCR" },
  { code: "R", name: "Raipur Junction", city: "Raipur", state: "Chhattisgarh", zone: "SECR" },
  { code: "BSP", name: "Bilaspur Junction", city: "Bilaspur", state: "Chhattisgarh", zone: "SECR" },
  { code: "DURG", name: "Durg Junction", city: "Durg", state: "Chhattisgarh", zone: "SECR" },
  { code: "DDU", name: "Pt. Deen Dayal Upadhyaya Junction", city: "Pt. DD Upadhyaya Nagar", state: "Uttar Pradesh", zone: "ECR" },
  { code: "GAYA", name: "Gaya Junction", city: "Gaya", state: "Bihar", zone: "ECR" },
  { code: "MFP", name: "Muzaffarpur Junction", city: "Muzaffarpur", state: "Bihar", zone: "ECR" },
  { code: "DBG", name: "Darbhanga Junction", city: "Darbhanga", state: "Bihar", zone: "ECR" },
  { code: "DHN", name: "Dhanbad Junction", city: "Dhanbad", state: "Jharkhand", zone: "ECR" },
  { code: "GKP", name: "Gorakhpur Junction", city: "Gorakhpur", state: "Uttar Pradesh", zone: "NER" },
  { code: "LJN", name: "Lucknow Junction (NER)", city: "Lucknow", state: "Uttar Pradesh", zone: "NER" },
  { code: "KGM", name: "Kathgodam", city: "Haldwani", state: "Uttarakhand", zone: "NER" },
  { code: "MS", name: "Chennai Egmore", city: "Chennai", state: "Tamil Nadu", zone: "SR" },
  { code: "CBE", name: "Coimbatore Junction", city: "Coimbatore", state: "Tamil Nadu", zone: "SR" },
  { code: "SA", name: "Salem Junction", city: "Salem", state: "Tamil Nadu", zone: "SR" },
  { code: "ED", name: "Erode Junction", city: "Erode", state: "Tamil Nadu", zone: "SR" },
  { code: "MDU", name: "Madurai Junction", city: "Madurai", state: "Tamil Nadu", zone: "SR" },
  { code: "TPJ", name: "Tiruchchirappalli Junction", city: "Tiruchirappalli", state: "Tamil Nadu", zone: "SR" },
  { code: "TEN", name: "Tirunelveli Junction", city: "Tirunelveli", state: "Tamil Nadu", zone: "SR" },
  { code: "NCJ", name: "Nagercoil Junction", city: "Nagercoil", state: "Tamil Nadu", zone: "SR" },
  { code: "CAPE", name: "Kanniyakumari", city: "Kanniyakumari", state: "Tamil Nadu", zone: "SR" },
  { code: "TVC", name: "Thiruvananthapuram Central", city: "Thiruvananthapuram", state: "Kerala", zone: "SR" },
  { code: "KCVL", name: "Kochuveli", city: "Thiruvananthapuram", state: "Kerala", zone: "SR" },
  { code: "ERN", name: "Ernakulam Town", city: "Kochi", state: "Kerala", zone: "SR" },
  { code: "TCR", name: "Thrissur", city: "Thrissur", state: "Kerala", zone: "SR" },
  { code: "CLT", name: "Kozhikode", city: "Kozhikode", state: "Kerala", zone: "SR" },
  { code: "CAN", name: "Kannur", city: "Kannur", state: "Kerala", zone: "SR" },
  { code: "QLN", name: "Kollam Junction", city: "Kollam", state: "Kerala", zone: "SR" },
  { code: "BZA", name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh", zone: "SCR" },
  { code: "TPTY", name: "Tirupati", city: "Tirupati", state: "Andhra Pradesh", zone: "SCR" },
  { code: "GNT", name: "Guntur Junction", city: "Guntur", state: "Andhra Pradesh", zone: "SCR" },
  { code: "RJY", name: "Rajahmundry", city: "Rajahmundry", state: "Andhra Pradesh", zone: "SCR" },
  { code: "KCG", name: "Kacheguda", city: "Hyderabad", state: "Telangana", zone: "SCR" },
  { code: "WL", name: "Warangal", city: "Warangal", state: "Telangana", zone: "SCR" },
  { code: "BBS", name: "Bhubaneswar", city: "Bhubaneswar", state: "Odisha", zone: "ECoR" },
  { code: "PURI", name: "Puri", city: "Puri", state: "Odisha", zone: "ECoR" },
  { code: "CTC", name: "Cuttack Junction", city: "Cuttack", state: "Odisha", zone: "ECoR" },
  { code: "SBP", name: "Sambalpur Junction", city: "Sambalpur", state: "Odisha", zone: "ECoR" },
  { code: "KGP", name: "Kharagpur Junction", city: "Kharagpur", state: "West Bengal", zone: "SER" },
  { code: "TATA", name: "Tatanagar Junction", city: "Jamshedpur", state: "Jharkhand", zone: "SER" },
  { code: "RNC", name: "Ranchi Junction", city: "Ranchi", state: "Jharkhand", zone: "SER" },
  { code: "BKSC", name: "Bokaro Steel City", city: "Bokaro", state: "Jharkhand", zone: "SER" },
  { code: "ROU", name: "Rourkela Junction", city: "Rourkela", state: "Odisha", zone: "SER" },
  { code: "SRC", name: "Santragachi Junction", city: "Howrah", state: "West Bengal", zone: "SER" },
  { code: "DGR", name: "Durgapur", city: "Durgapur", state: "West Bengal", zone: "ER" },
  { code: "ASN", name: "Asansol Junction", city: "Asansol", state: "West Bengal", zone: "ER" },
  { code: "KIR", name: "Katihar Junction", city: "Katihar", state: "Bihar", zone: "NFR" },
  { code: "NJP", name: "New Jalpaiguri Junction", city: "Siliguri", state: "West Bengal", zone: "NFR" },
  { code: "NBQ", name: "New Bongaigaon Junction", city: "Bongaigaon", state: "Assam", zone: "NFR" },
  { code: "DBRG", name: "Dibrugarh", city: "Dibrugarh", state: "Assam", zone: "NFR" },
  { code: "DMV", name: "Dimapur", city: "Dimapur", state: "Nagaland", zone: "NFR" },
  { code: "AGTL", name: "Agartala", city: "Agartala", state: "Tripura", zone: "NFR" },
  { code: "IMPL", name: "Imphal", city: "Imphal", state: "Manipur", zone: "NFR" },
  { code: "MYS", name: "Mysuru Junction", city: "Mysuru", state: "Karnataka", zone: "SWR" },
  { code: "UBL", name: "SSS Hubballi Junction", city: "Hubballi", state: "Karnataka", zone: "SWR" },
  { code: "MAQ", name: "Mangaluru Central", city: "Mangaluru", state: "Karnataka", zone: "SR" },
];

export const COACH_LAYOUTS = [
  { code: "LHB 3A (AC 3 Tier)", berths: 72, pattern: "1-8 per bay: 1 LB, 2 MB, 3 UB, 4 LB, 5 MB, 6 UB, 7 Side Lower, 8 Side Upper" },
  { code: "LHB 3E (AC 3 Economy)", berths: 80, pattern: "1-8 per bay + extra cabin layout: LB, MB, UB + SL, SU" },
  { code: "LHB 2A (AC 2 Tier)", berths: 52, pattern: "1-6 per bay: 1 LB, 2 UB, 3 LB, 4 UB, 5 Side Lower, 6 Side Upper" },
  { code: "LHB 1A (First AC)", berths: 24, pattern: "2-berth Coupes (A, C, E...) and 4-berth Cabins (B, D...)" },
  { code: "LHB SL (Sleeper)", berths: 80, pattern: "1-8 per bay: LB, MB, UB, LB, MB, UB, SL, SU" },
  { code: "CC / Vande Bharat Chair Car", berths: 78, pattern: "3×2 seating: Window (W), Middle (M), Aisle (A) | Aisle (A), Window (W)" },
  { code: "Vande Bharat EC (Executive Chair)", berths: 52, pattern: "2×2 seating: Window (W), Aisle (A) | Aisle (A), Window (W)" },
  { code: "LHB 2S (Second Sitting)", berths: 108, pattern: "Day coach, no berths: 3+3 seating used as unreserved second sitting" },
  { code: "ICF SL (Sleeper)", berths: 72, pattern: "1-8 per bay across 9 bays: LB, MB, UB, LB, MB, UB, SL, SU" },
];

export interface MetroNetworkRef {
  id: string;
  name: string;
  city: string;
  baseFare: number;
  maxFare: number;
  fareRule: string;
  officialUrl: string;
}

export const METRO_NETWORKS: MetroNetworkRef[] = [
  { id: "dmrc", name: "Delhi Metro (DMRC)", city: "Delhi NCR", baseFare: 10, maxFare: 60, fareRule: "₹10 (0–2km), ₹20 (2–5km), ₹30 (5–12km), ₹40 (12–21km), ₹50 (21–32km), ₹60 (>32km)", officialUrl: "https://www.delhimetrorail.com/" },
  { id: "mumbai", name: "Mumbai Metro", city: "Mumbai", baseFare: 10, maxFare: 80, fareRule: "Distance-based slabs from ₹10 up to ₹50–₹80 depending on line", officialUrl: "https://www.mmmocl.co.in/" },
  { id: "namma", name: "Namma Metro (BMRCL)", city: "Bengaluru", baseFare: 10, maxFare: 60, fareRule: "Stage-based fares starting ₹10 up to ₹60 (5% smart card discount)", officialUrl: "https://english.bmrc.co.in/" },
  { id: "hyderabad", name: "Hyderabad Metro (HMRL)", city: "Hyderabad", baseFare: 10, maxFare: 60, fareRule: "Distance slabs starting ₹10 up to ₹60", officialUrl: "https://www.ltmetro.com/" },
  { id: "chennai", name: "Chennai Metro (CMRL)", city: "Chennai", baseFare: 10, maxFare: 50, fareRule: "₹10–₹50 distance slabs (QR/CMRL card 20% discount)", officialUrl: "https://chennaimetrorail.org/" },
  { id: "kolkata", name: "Kolkata Metro", city: "Kolkata", baseFare: 5, maxFare: 50, fareRule: "₹5–₹25 (Blue Line) / ₹5–₹50 depending on corridor", officialUrl: "https://mtp.indianrailways.gov.in/" },
  { id: "kochi", name: "Kochi Metro (KMRL)", city: "Kochi", baseFare: 10, maxFare: 60, fareRule: "Distance slabs from about ₹10 up to about ₹60. Confirm the current card or QR fare on KMRL.", officialUrl: "https://kochimetro.org/" },
  { id: "jaipur", name: "Jaipur Metro (JMRC)", city: "Jaipur", baseFare: 10, maxFare: 30, fareRule: "Short-network distance slabs in a low band (about ₹10–₹30). Confirm the current fare on the JMRC page.", officialUrl: "https://transport.rajasthan.gov.in/content/transportportal/en/metro.html" },
  { id: "lucknow", name: "Lucknow Metro (UPMRC)", city: "Lucknow", baseFare: 10, maxFare: 60, fareRule: "Distance slabs from about ₹10 up to about ₹60. Confirm on UPMRC.", officialUrl: "https://www.upmetrorail.com/" },
  { id: "pune", name: "Pune Metro (MahaMetro)", city: "Pune", baseFare: 10, maxFare: 40, fareRule: "Distance slabs from about ₹10 up to about ₹40. Confirm on Pune Metro.", officialUrl: "https://www.punemetrorail.org/" },
  { id: "ahmedabad", name: "Ahmedabad Metro (GMRC)", city: "Ahmedabad", baseFare: 5, maxFare: 35, fareRule: "Distance slabs from about ₹5 up to about ₹35. Confirm on Gujarat Metro.", officialUrl: "https://www.gujaratmetrorail.com/" },
  { id: "nagpur", name: "Nagpur Metro (MahaMetro)", city: "Nagpur", baseFare: 10, maxFare: 40, fareRule: "Distance slabs from about ₹10 up to about ₹40. Confirm on Nagpur Metro.", officialUrl: "https://www.nagpurmetrorail.com/" },
];

export function estimateMetroFare(networkId: string, distanceKm: number): number {
  if (networkId === "dmrc") {
    if (distanceKm <= 2) return 10;
    if (distanceKm <= 5) return 20;
    if (distanceKm <= 12) return 30;
    if (distanceKm <= 21) return 40;
    if (distanceKm <= 32) return 50;
    return 60;
  }
  const net = METRO_NETWORKS.find((m) => m.id === networkId) ?? METRO_NETWORKS[0];
  const est = Math.round((net.baseFare + distanceKm * 1.8) / 5) * 5;
  return Math.min(net.maxFare, Math.max(net.baseFare, est));
}
