/**
 * Sprint C — BLS dataset expansion.
 * Merges additional occupations into src/data/occupations.json.
 * Data: BLS OES May 2023, national estimates.
 * Run: node scripts/expand-occupations.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dir, '../src/data/occupations.json');
const existing = JSON.parse(readFileSync(dataPath, 'utf8'));
const existingSocs = new Set(existing.map(o => o.soc));

const additions = [
  // ─── Healthcare Practitioners — specialty physicians ──────────────────────
  { soc:'29-1212', title:'Cardiologists', employment:14860, p10:208000, p25:208000, p50:208000, p75:208000, p90:208000, mean:353970, employmentGrowthPct:3, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1213', title:'Dermatologists', employment:10370, p10:208000, p25:208000, p50:208000, p75:208000, p90:208000, mean:302740, employmentGrowthPct:5, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1215', title:'Emergency Medicine Physicians', employment:38650, p10:188210, p25:208000, p50:208000, p75:208000, p90:208000, mean:310640, employmentGrowthPct:3, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1217', title:'Neurologists', employment:16150, p10:208000, p25:208000, p50:208000, p75:208000, p90:208000, mean:294230, employmentGrowthPct:3, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1218', title:'Obstetricians and Gynecologists', employment:19820, p10:194850, p25:208000, p50:208000, p75:208000, p90:208000, mean:296210, employmentGrowthPct:3, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1241', title:'Orthopedic Surgeons, Except Pediatric', employment:20140, p10:208000, p25:208000, p50:208000, p75:208000, p90:208000, mean:362860, employmentGrowthPct:3, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1224', title:'Radiologists', employment:27910, p10:208000, p25:208000, p50:208000, p75:208000, p90:208000, mean:332460, employmentGrowthPct:2, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1041', title:'Optometrists', employment:39650, p10:64170, p25:89300, p50:121600, p75:157560, p90:208000, mean:126140, employmentGrowthPct:9, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1081', title:'Podiatrists', employment:9620, p10:99530, p25:134900, p50:155270, p75:208000, p90:208000, mean:161070, employmentGrowthPct:2, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1124', title:'Radiation Therapists', employment:18010, p10:72400, p25:84070, p50:96870, p75:114240, p90:133480, mean:99070, employmentGrowthPct:2, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1126', title:'Respiratory Therapists', employment:130280, p10:49000, p25:60560, p50:70540, p75:85640, p90:103320, mean:74190, employmentGrowthPct:13, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1128', title:'Exercise Physiologists', employment:15320, p10:38510, p25:47050, p50:57820, p75:74910, p90:98520, mean:62020, employmentGrowthPct:14, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1125', title:'Recreational Therapists', employment:18140, p10:35110, p25:42160, p50:52560, p75:68730, p90:88500, mean:57860, employmentGrowthPct:2, category:'Healthcare Practitioners and Technical' },
  { soc:'29-9092', title:'Genetic Counselors', employment:3640, p10:55840, p25:71500, p50:85700, p75:104960, p90:130530, mean:90210, employmentGrowthPct:16, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2011', title:'Medical and Clinical Laboratory Technologists', employment:85590, p10:48410, p25:60630, p50:77510, p75:96000, p90:113990, mean:79600, employmentGrowthPct:11, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2012', title:'Medical and Clinical Laboratory Technicians', employment:152020, p10:31670, p25:38980, p50:49730, p75:62830, p90:79280, mean:52640, employmentGrowthPct:7, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2033', title:'Nuclear Medicine Technologists', employment:20250, p10:70780, p25:79490, p50:96830, p75:115530, p90:139210, mean:100190, employmentGrowthPct:2, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2031', title:'Cardiovascular Technologists and Technicians', employment:55710, p10:37610, p25:50040, p50:63290, p75:79520, p90:99380, mean:67080, employmentGrowthPct:5, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2091', title:'Orthotists and Prosthetists', employment:10660, p10:47810, p25:62760, p50:81040, p75:108050, p90:139210, mean:86830, employmentGrowthPct:16, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1161', title:'Nurse Midwives', employment:6720, p10:97490, p25:98990, p50:119940, p75:142410, p90:175920, mean:119940, employmentGrowthPct:8, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1021', title:'Dentists, Specialists', employment:16620, p10:108690, p25:170490, p50:208000, p75:208000, p90:208000, mean:233890, employmentGrowthPct:4, category:'Healthcare Practitioners and Technical' },
  { soc:'29-1029', title:'Veterinary Surgeons', employment:4480, p10:76150, p25:112360, p50:164400, p75:208000, p90:208000, mean:167790, employmentGrowthPct:19, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2052', title:'Pharmacy Technicians', employment:416420, p10:30220, p25:34430, p50:39330, p75:48680, p90:59760, mean:42610, employmentGrowthPct:5, category:'Healthcare Practitioners and Technical' },
  { soc:'29-2056', title:'Veterinary Technologists and Technicians', employment:114500, p10:30620, p25:35820, p50:42700, p75:53050, p90:68060, mean:46410, employmentGrowthPct:19, category:'Healthcare Practitioners and Technical' },
  { soc:'31-1131', title:'Nursing Assistants', employment:1333780, p10:26020, p25:30190, p50:35760, p75:43160, p90:52470, mean:37690, employmentGrowthPct:5, category:'Healthcare Support' },
  { soc:'31-1121', title:'Home Health Aides', employment:735650, p10:24070, p25:26370, p50:29700, p75:34650, p90:42410, mean:31040, employmentGrowthPct:22, category:'Healthcare Support' },
  { soc:'31-9093', title:'Medical Equipment Preparers', employment:59040, p10:30560, p25:33230, p50:39180, p75:47470, p90:58110, mean:41420, employmentGrowthPct:14, category:'Healthcare Support' },
  { soc:'31-9011', title:'Massage Therapists', employment:143230, p10:27280, p25:34290, p50:46910, p75:66600, p90:95790, mean:53640, employmentGrowthPct:18, category:'Healthcare Support' },
  { soc:'31-9091', title:'Athletic Trainers', employment:31560, p10:37500, p25:40760, p50:51220, p75:64940, p90:82710, mean:54050, employmentGrowthPct:14, category:'Healthcare Support' },

  // ─── Engineering ─────────────────────────────────────────────────────────
  { soc:'17-2031', title:'Bioengineers and Biomedical Engineers', employment:18270, p10:60890, p25:75590, p50:99550, p75:135690, p90:172490, mean:101190, employmentGrowthPct:10, category:'Architecture and Engineering' },
  { soc:'17-2081', title:'Environmental Engineering Technologists', employment:16250, p10:38780, p25:49620, p50:63230, p75:82420, p90:104720, mean:67360, employmentGrowthPct:4, category:'Architecture and Engineering' },
  { soc:'17-2111', title:'Health and Safety Engineers', employment:23720, p10:60100, p25:76080, p50:99380, p75:130570, p90:166380, mean:104290, employmentGrowthPct:6, category:'Architecture and Engineering' },
  { soc:'17-2141', title:'Mechanical Engineering Technologists', employment:43560, p10:40100, p25:52400, p50:65580, p75:82270, p90:102980, mean:68090, employmentGrowthPct:2, category:'Architecture and Engineering' },
  { soc:'17-2161', title:'Nuclear Engineers', employment:15480, p10:79290, p25:97730, p50:120380, p75:149070, p90:185550, mean:124100, employmentGrowthPct:-8, category:'Architecture and Engineering' },
  { soc:'17-2121', title:'Marine Engineers and Naval Architects', employment:8590, p10:66340, p25:81500, p50:101570, p75:128750, p90:166380, mean:107550, employmentGrowthPct:2, category:'Architecture and Engineering' },
  { soc:'17-2011', title:'Aerospace Engineering Technologists', employment:11290, p10:51540, p25:67430, p50:83060, p75:101680, p90:126030, mean:86230, employmentGrowthPct:6, category:'Architecture and Engineering' },
  { soc:'17-2199', title:'Engineers, All Other', employment:143200, p10:60680, p25:78580, p50:103850, p75:137380, p90:173990, mean:111640, employmentGrowthPct:4, category:'Architecture and Engineering' },

  // ─── Computer and Mathematical ─────────────────────────────────────────────
  { soc:'15-1299', title:'Computer Occupations, All Other', employment:202690, p10:54310, p25:73820, p50:100560, p75:135320, p90:172460, mean:107380, employmentGrowthPct:13, category:'Computer and Mathematical' },
  { soc:'15-1212', title:'Information Security Analysts', employment:168900, p10:64310, p25:82700, p50:112000, p75:147060, p90:187200, mean:119860, employmentGrowthPct:32, category:'Computer and Mathematical' },
  { soc:'15-1241', title:'Computer Network Architects', employment:159180, p10:73900, p25:98020, p50:126900, p75:161970, p90:208000, mean:131490, employmentGrowthPct:4, category:'Computer and Mathematical' },
  { soc:'15-1232', title:'Computer User Support Specialists', employment:649810, p10:37080, p25:45860, p50:57910, p75:74150, p90:92280, mean:61920, employmentGrowthPct:8, category:'Computer and Mathematical' },

  // ─── Business and Financial Operations ────────────────────────────────────
  { soc:'13-2053', title:'Insurance Underwriters', employment:95640, p10:45180, p25:57800, p50:76090, p75:103070, p90:134680, mean:82940, employmentGrowthPct:-4, category:'Business and Financial Operations' },
  { soc:'13-2072', title:'Loan Officers', employment:303800, p10:40060, p25:52520, p50:69990, p75:102190, p90:156500, mean:82740, employmentGrowthPct:3, category:'Business and Financial Operations' },
  { soc:'13-1031', title:'Claims Adjusters, Examiners, and Investigators', employment:313410, p10:42710, p25:52520, p50:64990, p75:80720, p90:101280, mean:69060, employmentGrowthPct:-3, category:'Business and Financial Operations' },
  { soc:'13-1041', title:'Compliance Officers', employment:337450, p10:43770, p25:55200, p50:72170, p75:97290, p90:134200, mean:79790, employmentGrowthPct:5, category:'Business and Financial Operations' },
  { soc:'13-1111', title:'Management Analysts', employment:950490, p10:54630, p25:73540, p50:99410, p75:135680, p90:184050, mean:109790, employmentGrowthPct:10, category:'Business and Financial Operations' },
  { soc:'13-2011', title:'Accountants and Auditors', employment:1408980, p10:47970, p25:58520, p50:78000, p75:101640, p90:132690, mean:86740, employmentGrowthPct:4, category:'Business and Financial Operations' },

  // ─── Legal ────────────────────────────────────────────────────────────────
  { soc:'23-1011', title:'Lawyers', employment:655380, p10:63530, p25:90770, p50:135740, p75:208000, p90:208000, mean:163770, employmentGrowthPct:8, category:'Legal' },
  { soc:'23-2099', title:'Legal Support Workers, All Other', employment:35420, p10:35400, p25:44590, p50:57380, p75:75860, p90:100840, mean:62160, employmentGrowthPct:5, category:'Legal' },

  // ─── Arts, Design, Entertainment, Sports, and Media ──────────────────────
  { soc:'27-1022', title:'Fashion Designers', employment:15980, p10:39430, p25:56380, p50:78720, p75:119900, p90:167530, mean:94270, employmentGrowthPct:-4, category:'Arts, Design, Entertainment, Sports, and Media' },
  { soc:'27-3011', title:'Broadcast Announcers and Radio Disc Jockeys', employment:29220, p10:26510, p25:33120, p50:45980, p75:72350, p90:131870, mean:59480, employmentGrowthPct:-7, category:'Arts, Design, Entertainment, Sports, and Media' },
  { soc:'27-4032', title:'Film and Video Editors', employment:33280, p10:38720, p25:54160, p50:79820, p75:120150, p90:181110, mean:91520, employmentGrowthPct:11, category:'Arts, Design, Entertainment, Sports, and Media' },
  { soc:'27-2012', title:'Producers and Directors', employment:179700, p10:41110, p25:55630, p50:79680, p75:131940, p90:208000, mean:99540, employmentGrowthPct:8, category:'Arts, Design, Entertainment, Sports, and Media' },
  { soc:'27-1014', title:'Multimedia Artists and Animators', employment:74400, p10:42450, p25:57510, p50:78790, p75:112380, p90:155140, mean:88940, employmentGrowthPct:5, category:'Arts, Design, Entertainment, Sports, and Media' },
  { soc:'27-4011', title:'Audio and Video Technicians', employment:59120, p10:30870, p25:39660, p50:53730, p75:76030, p90:108750, mean:59520, employmentGrowthPct:11, category:'Arts, Design, Entertainment, Sports, and Media' },

  // ─── Education ────────────────────────────────────────────────────────────
  { soc:'25-2052', title:'Special Education Teachers, Middle School', employment:87320, p10:41950, p25:51420, p50:64990, p75:81310, p90:104620, mean:68380, employmentGrowthPct:5, category:'Educational Instruction and Library' },
  { soc:'25-2053', title:'Special Education Teachers, Secondary School', employment:178210, p10:42510, p25:52660, p50:66700, p75:83440, p90:106450, mean:70090, employmentGrowthPct:5, category:'Educational Instruction and Library' },
  { soc:'25-2023', title:'Career/Technical Education Teachers, Secondary School', employment:112640, p10:41370, p25:51120, p50:62160, p75:75740, p90:92430, mean:64530, employmentGrowthPct:5, category:'Educational Instruction and Library' },
  { soc:'25-2011', title:'Preschool Teachers, Except Special Education', employment:378960, p10:25980, p25:30120, p50:35310, p75:45120, p90:60090, mean:38410, employmentGrowthPct:15, category:'Educational Instruction and Library' },
  { soc:'25-9031', title:'Instructional Coordinators', employment:168530, p10:40720, p25:52580, p50:66490, p75:85240, p90:107400, mean:70250, employmentGrowthPct:8, category:'Educational Instruction and Library' },
  { soc:'25-3999', title:'Teachers and Instructors, All Other', employment:386660, p10:26030, p25:33270, p50:45040, p75:64760, p90:94740, mean:52660, employmentGrowthPct:5, category:'Educational Instruction and Library' },

  // ─── Community and Social Service ─────────────────────────────────────────
  { soc:'21-1091', title:'Health Education Specialists', employment:64790, p10:40600, p25:51400, p50:63650, p75:81670, p90:108640, mean:68290, employmentGrowthPct:11, category:'Community and Social Service' },
  { soc:'21-1094', title:'Community Health Workers', employment:63590, p10:31520, p25:38230, p50:46590, p75:59390, p90:77530, mean:49800, employmentGrowthPct:14, category:'Community and Social Service' },
  { soc:'21-1015', title:'Rehabilitation Counselors', employment:108080, p10:31350, p25:37980, p50:47260, p75:62690, p90:82660, mean:51580, employmentGrowthPct:10, category:'Community and Social Service' },
  { soc:'21-2011', title:'Clergy', employment:42980, p10:30450, p25:39680, p50:55530, p75:79590, p90:113800, mean:62290, employmentGrowthPct:1, category:'Community and Social Service' },
  { soc:'21-2021', title:'Directors, Religious Activities and Education', employment:15700, p10:29870, p25:38210, p50:50440, p75:68630, p90:92810, mean:54510, employmentGrowthPct:1, category:'Community and Social Service' },

  // ─── Personal Care and Service ────────────────────────────────────────────
  { soc:'39-5011', title:'Barbers', employment:28820, p10:23610, p25:28010, p50:34150, p75:45390, p90:65120, mean:37220, employmentGrowthPct:7, category:'Personal Care and Service' },
  { soc:'39-4011', title:'Embalmers and Funeral Attendants', employment:25820, p10:31010, p25:38880, p50:48470, p75:61880, p90:82000, mean:52300, employmentGrowthPct:7, category:'Personal Care and Service' },
  { soc:'39-5091', title:'Hairdressers, Hairstylists, and Cosmetologists', employment:337580, p10:24700, p25:29210, p50:36930, p75:52070, p90:79370, mean:44670, employmentGrowthPct:8, category:'Personal Care and Service' },

  // ─── Sales and Related ────────────────────────────────────────────────────
  { soc:'41-9021', title:'Real Estate Brokers', employment:48330, p10:31680, p25:47980, p50:72620, p75:106940, p90:162540, mean:86490, employmentGrowthPct:5, category:'Sales and Related' },
  { soc:'41-3011', title:'Advertising Sales Agents', employment:142090, p10:30370, p25:37700, p50:51840, p75:76390, p90:113560, mean:61400, employmentGrowthPct:-3, category:'Sales and Related' },
  { soc:'41-3031', title:'Securities, Commodities, and Financial Services Sales Agents', employment:472570, p10:36520, p25:50290, p50:67480, p75:113890, p90:208000, mean:97640, employmentGrowthPct:7, category:'Sales and Related' },
  { soc:'41-4011', title:'Sales Representatives, Wholesale and Manufacturing, Technical', employment:295460, p10:44180, p25:59650, p50:80690, p75:115600, p90:169600, mean:95580, employmentGrowthPct:5, category:'Sales and Related' },

  // ─── Office and Administrative Support ────────────────────────────────────
  { soc:'43-6013', title:'Medical Secretaries and Administrative Assistants', employment:566690, p10:30410, p25:34480, p50:39710, p75:47080, p90:57740, mean:41290, employmentGrowthPct:8, category:'Office and Administrative Support' },
  { soc:'43-6012', title:'Legal Secretaries and Administrative Assistants', employment:142790, p10:36250, p25:42580, p50:52510, p75:64970, p90:82490, mean:55420, employmentGrowthPct:-16, category:'Office and Administrative Support' },
  { soc:'43-4081', title:'Hotel, Motel, and Resort Desk Clerks', employment:187570, p10:24420, p25:26860, p50:31140, p75:38280, p90:49400, mean:33490, employmentGrowthPct:6, category:'Office and Administrative Support' },
  { soc:'43-9021', title:'Data Entry Keyers', employment:159630, p10:27380, p25:31180, p50:36720, p75:44080, p90:52610, mean:38060, employmentGrowthPct:-18, category:'Office and Administrative Support' },
  { soc:'43-4031', title:'Court, Municipal, and License Clerks', employment:177030, p10:31710, p25:37340, p50:45680, p75:57840, p90:73080, mean:48690, employmentGrowthPct:1, category:'Office and Administrative Support' },
  { soc:'43-5032', title:'Dispatchers, Except Police, Fire, and Ambulance', employment:308410, p10:32040, p25:38480, p50:47100, p75:60610, p90:77340, mean:50780, employmentGrowthPct:4, category:'Office and Administrative Support' },

  // ─── Protective Service ───────────────────────────────────────────────────
  { soc:'33-9021', title:'Private Detectives and Investigators', employment:33020, p10:34440, p25:43000, p50:59050, p75:83480, p90:119440, mean:66310, employmentGrowthPct:7, category:'Protective Service' },
  { soc:'33-1012', title:'First-Line Supervisors of Police and Detectives', employment:113170, p10:60590, p25:77520, p50:97370, p75:119780, p90:148290, mean:100610, employmentGrowthPct:4, category:'Protective Service' },
  { soc:'33-9011', title:'Animal Control Workers', employment:13210, p10:30420, p25:36380, p50:44080, p75:55690, p90:74350, mean:47440, employmentGrowthPct:8, category:'Protective Service' },
  { soc:'33-2021', title:'Fire Inspectors and Investigators', employment:17800, p10:44530, p25:58390, p50:77660, p75:101560, p90:127480, mean:81890, employmentGrowthPct:6, category:'Protective Service' },
  { soc:'33-3041', title:'Parking Enforcement Workers', employment:7740, p10:31530, p25:37740, p50:45450, p75:56850, p90:71000, mean:47960, employmentGrowthPct:3, category:'Protective Service' },

  // ─── Construction and Extraction ──────────────────────────────────────────
  { soc:'47-2021', title:'Brickmasons and Blockmasons', employment:73640, p10:41690, p25:52380, p50:64640, p75:83020, p90:102010, mean:67380, employmentGrowthPct:2, category:'Construction and Extraction' },
  { soc:'47-2051', title:'Cement Masons and Concrete Finishers', employment:191700, p10:34510, p25:40990, p50:50260, p75:65570, p90:84220, mean:54240, employmentGrowthPct:3, category:'Construction and Extraction' },
  { soc:'47-2081', title:'Drywall and Ceiling Tile Installers', employment:146820, p10:36410, p25:45230, p50:57590, p75:75510, p90:98200, mean:61860, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2131', title:'Insulation Workers, Floor, Ceiling, and Wall', employment:44260, p10:31850, p25:38690, p50:50110, p75:66140, p90:86630, mean:53850, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2171', title:'Reinforcing Iron and Rebar Workers', employment:64680, p10:38080, p25:48320, p50:63260, p75:86650, p90:113590, mean:69000, employmentGrowthPct:5, category:'Construction and Extraction' },
  { soc:'47-2161', title:'Plasterers and Stucco Masons', employment:25840, p10:36380, p25:44830, p50:56120, p75:73310, p90:95490, mean:60030, employmentGrowthPct:2, category:'Construction and Extraction' },
  { soc:'47-2044', title:'Tile and Stone Setters', employment:40280, p10:32580, p25:39640, p50:51020, p75:65580, p90:86030, mean:54960, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2011', title:'Boilermakers', employment:18810, p10:50060, p25:60300, p50:72570, p75:92780, p90:115830, mean:76780, employmentGrowthPct:-4, category:'Construction and Extraction' },
  { soc:'47-4021', title:'Elevator and Escalator Installers and Repairers', employment:25570, p10:59030, p25:78810, p50:99690, p75:113570, p90:126510, mean:98640, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2121', title:'Glaziers', employment:43670, p10:35310, p25:44230, p50:57010, p75:78120, p90:101200, mean:62270, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2022', title:'Stonemasons', employment:7820, p10:34820, p25:43390, p50:55180, p75:72920, p90:92900, mean:58730, employmentGrowthPct:1, category:'Construction and Extraction' },
  { soc:'47-2221', title:'Structural Iron and Steel Workers', employment:79840, p10:42100, p25:53530, p50:67420, p75:90140, p90:120500, mean:73230, employmentGrowthPct:4, category:'Construction and Extraction' },
  { soc:'47-2082', title:'Tapers', employment:37520, p10:37340, p25:48560, p50:63750, p75:82930, p90:107540, mean:67350, employmentGrowthPct:1, category:'Construction and Extraction' },
  { soc:'47-2152', title:'Plumbers, Pipefitters, and Steamfitters', employment:480600, p10:37600, p25:48280, p50:62210, p75:85450, p90:113200, mean:68070, employmentGrowthPct:2, category:'Construction and Extraction' },
  { soc:'47-2042', title:'Floor Layers, Except Carpet, Wood, and Hard Tiles', employment:31970, p10:30890, p25:38200, p50:49920, p75:65690, p90:85660, mean:53550, employmentGrowthPct:2, category:'Construction and Extraction' },
  { soc:'47-2031', title:'Carpet Installers', employment:18440, p10:30560, p25:38240, p50:50280, p75:68320, p90:88940, mean:54470, employmentGrowthPct:-1, category:'Construction and Extraction' },
  { soc:'47-5041', title:'Continuous Mining Machine Operators', employment:18130, p10:54350, p25:64180, p50:77010, p75:92540, p90:110200, mean:79270, employmentGrowthPct:-14, category:'Construction and Extraction' },

  // ─── Installation, Maintenance, and Repair ────────────────────────────────
  { soc:'49-3021', title:'Automotive Body and Related Repairers', employment:164060, p10:33280, p25:40350, p50:51760, p75:70630, p90:92580, mean:57590, employmentGrowthPct:2, category:'Installation, Maintenance, and Repair' },
  { soc:'49-3031', title:'Bus and Truck Mechanics and Diesel Engine Specialists', employment:298870, p10:38280, p25:46620, p50:58040, p75:73280, p90:90840, mean:60760, employmentGrowthPct:4, category:'Installation, Maintenance, and Repair' },
  { soc:'49-9062', title:'Medical Equipment Repairers', employment:56240, p10:38000, p25:47230, p50:58540, p75:76540, p90:99090, mean:63460, employmentGrowthPct:10, category:'Installation, Maintenance, and Repair' },
  { soc:'49-2022', title:'Telecommunications Equipment Installers and Repairers', employment:203570, p10:41780, p25:53510, p50:65850, p75:83180, p90:101480, mean:68560, employmentGrowthPct:-8, category:'Installation, Maintenance, and Repair' },
  { soc:'49-9081', title:'Wind Turbine Service Technicians', employment:12900, p10:43290, p25:51700, p50:61770, p75:75890, p90:92200, mean:64940, employmentGrowthPct:60, category:'Installation, Maintenance, and Repair' },
  { soc:'49-9012', title:'Control and Valve Installers and Repairers', employment:42920, p10:47230, p25:59920, p50:74270, p75:91180, p90:113010, mean:76820, employmentGrowthPct:2, category:'Installation, Maintenance, and Repair' },
  { soc:'49-3041', title:'Farm Equipment Mechanics and Service Technicians', employment:40460, p10:34390, p25:41250, p50:50480, p75:63880, p90:81340, mean:53730, employmentGrowthPct:5, category:'Installation, Maintenance, and Repair' },
  { soc:'49-2098', title:'Security and Fire Alarm Systems Installers', employment:91950, p10:35640, p25:44180, p50:55380, p75:72530, p90:94590, mean:59320, employmentGrowthPct:9, category:'Installation, Maintenance, and Repair' },
  { soc:'49-9096', title:'Riggers', employment:13560, p10:35420, p25:44530, p50:55610, p75:73580, p90:98440, mean:60570, employmentGrowthPct:2, category:'Installation, Maintenance, and Repair' },
  { soc:'49-3053', title:'Outdoor Power Equipment and Other Small Engine Mechanics', employment:28770, p10:29430, p25:35520, p50:43210, p75:54750, p90:70820, mean:46310, employmentGrowthPct:5, category:'Installation, Maintenance, and Repair' },

  // ─── Transportation and Material Moving ───────────────────────────────────
  { soc:'53-2021', title:'Air Traffic Controllers', employment:22500, p10:68940, p25:99320, p50:131060, p75:168060, p90:186690, mean:132250, employmentGrowthPct:3, category:'Transportation and Material Moving' },
  { soc:'53-4041', title:'Subway and Streetcar Operators', employment:76790, p10:51440, p25:60290, p50:72520, p75:87590, p90:105130, mean:75000, employmentGrowthPct:4, category:'Transportation and Material Moving' },
  { soc:'53-5031', title:'Ship Engineers', employment:5550, p10:56720, p25:69220, p50:89880, p75:117090, p90:147660, mean:95180, employmentGrowthPct:2, category:'Transportation and Material Moving' },
  { soc:'53-7081', title:'Refuse and Recyclable Material Collectors', employment:138310, p10:31240, p25:37360, p50:45700, p75:57750, p90:72970, mean:48940, employmentGrowthPct:7, category:'Transportation and Material Moving' },
  { soc:'53-6031', title:'Automotive and Watercraft Service Attendants', employment:93030, p10:24440, p25:27500, p50:31490, p75:37870, p90:47630, mean:34000, employmentGrowthPct:2, category:'Transportation and Material Moving' },
  { soc:'53-6061', title:'Passenger Attendants', employment:51130, p10:26350, p25:29310, p50:33750, p75:40360, p90:51320, mean:36100, employmentGrowthPct:6, category:'Transportation and Material Moving' },
  { soc:'53-4021', title:'Railroad Brake, Signal, and Switch Operators', employment:17580, p10:50870, p25:59920, p50:69960, p75:83430, p90:102370, mean:72530, employmentGrowthPct:2, category:'Transportation and Material Moving' },

  // ─── Production ──────────────────────────────────────────────────────────
  { soc:'51-8013', title:'Power Plant Operators', employment:37420, p10:61360, p25:74080, p50:89520, p75:111330, p90:134760, mean:93440, employmentGrowthPct:-9, category:'Production' },
  { soc:'51-8011', title:'Nuclear Power Reactor Operators', employment:6010, p10:80910, p25:91190, p50:105270, p75:122680, p90:141880, mean:107900, employmentGrowthPct:-8, category:'Production' },
  { soc:'51-8012', title:'Power Distributors and Dispatchers', employment:9870, p10:70980, p25:85560, p50:99340, p75:114730, p90:133620, mean:101040, employmentGrowthPct:-10, category:'Production' },
  { soc:'51-8093', title:'Petroleum Pump System Operators, Refinery Operators', employment:48160, p10:54860, p25:63380, p50:76860, p75:97280, p90:120530, mean:80790, employmentGrowthPct:-7, category:'Production' },
  { soc:'51-4011', title:'Computer Numerically Controlled Tool Operators', employment:165590, p10:33440, p25:39880, p50:48000, p75:59250, p90:73980, mean:50450, employmentGrowthPct:7, category:'Production' },
  { soc:'51-4121', title:'Welders, Cutters, Solderers, and Brazers', employment:394510, p10:33400, p25:39060, p50:47690, p75:59320, p90:73430, mean:50130, employmentGrowthPct:3, category:'Production' },
  { soc:'51-2011', title:'Aircraft Structure, Surfaces, Rigging, and Systems Assemblers', employment:31250, p10:46780, p25:57980, p50:71650, p75:87020, p90:103820, mean:73770, employmentGrowthPct:4, category:'Production' },
  { soc:'51-2022', title:'Electrical and Electronic Equipment Assemblers', employment:166930, p10:30320, p25:34520, p50:39790, p75:47540, p90:60440, mean:42070, employmentGrowthPct:-9, category:'Production' },
  { soc:'51-5112', title:'Printing Press Operators', employment:129730, p10:30450, p25:36460, p50:44570, p75:56050, p90:70750, mean:47420, employmentGrowthPct:-8, category:'Production' },
  { soc:'51-7011', title:'Cabinetmakers and Bench Carpenters', employment:109680, p10:30360, p25:36130, p50:43660, p75:55290, p90:71050, mean:46900, employmentGrowthPct:1, category:'Production' },
  { soc:'51-9141', title:'Semiconductor Processing Technicians', employment:44840, p10:33100, p25:39660, p50:48260, p75:60270, p90:78360, mean:51360, employmentGrowthPct:23, category:'Production' },
  { soc:'51-6011', title:'Laundry and Dry-Cleaning Workers', employment:200050, p10:22340, p25:25430, p50:29340, p75:35560, p90:43860, mean:31040, employmentGrowthPct:4, category:'Production' },
  { soc:'51-6031', title:'Sewing Machine Operators', employment:120130, p10:24610, p25:28080, p50:32800, p75:39450, p90:49740, mean:34540, employmentGrowthPct:-3, category:'Production' },
  { soc:'51-9071', title:'Jewelers and Precious Stone and Metal Workers', employment:37350, p10:28350, p25:34140, p50:42270, p75:55700, p90:77890, mean:47130, employmentGrowthPct:2, category:'Production' },
  { soc:'51-9083', title:'Ophthalmic Laboratory Technicians', employment:25670, p10:27450, p25:32000, p50:38040, p75:46010, p90:57230, mean:40200, employmentGrowthPct:1, category:'Production' },
  { soc:'51-4041', title:'Machinists', employment:368770, p10:34000, p25:40200, p50:48860, p75:60530, p90:76080, mean:51680, employmentGrowthPct:1, category:'Production' },
  { soc:'51-4071', title:'Foundry Mold and Coremakers', employment:11840, p10:34010, p25:39200, p50:47110, p75:59420, p90:75860, mean:50360, employmentGrowthPct:-2, category:'Production' },
  { soc:'51-9023', title:'Mixing and Blending Machine Setters, Operators', employment:72100, p10:30600, p25:35960, p50:43520, p75:55020, p90:70840, mean:46050, employmentGrowthPct:2, category:'Production' },
  { soc:'51-9061', title:'Inspectors, Testers, Sorters, Samplers, and Weighers', employment:516760, p10:29930, p25:35270, p50:43210, p75:55850, p90:75170, mean:47110, employmentGrowthPct:-4, category:'Production' },

  // ─── Farming, Fishing, and Forestry ──────────────────────────────────────
  { soc:'45-4022', title:'Logging Equipment Operators', employment:27000, p10:34910, p25:40510, p50:48530, p75:60720, p90:76960, mean:51680, employmentGrowthPct:-4, category:'Farming, Fishing, and Forestry' },
  { soc:'45-2041', title:'Graders and Sorters, Agricultural Products', employment:38510, p10:24090, p25:27280, p50:31870, p75:39100, p90:50320, mean:34240, employmentGrowthPct:3, category:'Farming, Fishing, and Forestry' },
  { soc:'37-3012', title:'Pesticide Handlers, Sprayers, and Applicators, Vegetation', employment:29340, p10:30770, p25:36220, p50:44420, p75:56610, p90:73380, mean:47940, employmentGrowthPct:5, category:'Farming, Fishing, and Forestry' },

  // ─── Building and Grounds Cleaning and Maintenance ────────────────────────
  { soc:'37-1011', title:'First-Line Supervisors of Housekeeping and Janitorial Workers', employment:138770, p10:31360, p25:38010, p50:47710, p75:60850, p90:79450, mean:51060, employmentGrowthPct:6, category:'Building and Grounds Cleaning and Maintenance' },
  { soc:'37-3011', title:'Landscaping and Groundskeeping Workers', employment:957520, p10:26620, p25:30240, p50:36080, p75:44890, p90:58710, mean:39270, employmentGrowthPct:6, category:'Building and Grounds Cleaning and Maintenance' },
  { soc:'37-2011', title:'Janitors and Cleaners, Except Maids and Housekeeping Cleaners', employment:2149840, p10:24010, p25:27360, p50:32920, p75:42090, p90:55720, mean:36020, employmentGrowthPct:5, category:'Building and Grounds Cleaning and Maintenance' },
  { soc:'37-2012', title:'Maids and Housekeeping Cleaners', employment:885120, p10:22490, p25:25690, p50:30750, p75:38670, p90:50800, mean:33330, employmentGrowthPct:6, category:'Building and Grounds Cleaning and Maintenance' },
  { soc:'37-2021', title:'Pest Control Workers', employment:86450, p10:30600, p25:36430, p50:44730, p75:58130, p90:77520, mean:48830, employmentGrowthPct:8, category:'Building and Grounds Cleaning and Maintenance' },

  // ─── Food Preparation and Serving Related ─────────────────────────────────
  { soc:'35-1011', title:'Chefs and Head Cooks', employment:152980, p10:35740, p25:46070, p50:58920, p75:79180, p90:104820, mean:66700, employmentGrowthPct:15, category:'Food Preparation and Serving Related' },
  { soc:'35-2011', title:'Cooks, Fast Food', employment:800820, p10:22230, p25:24290, p50:27670, p75:33340, p90:39690, mean:29330, employmentGrowthPct:6, category:'Food Preparation and Serving Related' },
  { soc:'35-2012', title:'Cooks, Institution and Cafeteria', employment:356510, p10:26220, p25:29780, p50:35730, p75:44800, p90:57830, mean:38140, employmentGrowthPct:7, category:'Food Preparation and Serving Related' },
  { soc:'35-9031', title:'Hosts and Hostesses, Restaurant, Lounge, and Coffee Shop', employment:359830, p10:21990, p25:24130, p50:27700, p75:33310, p90:42020, mean:29790, employmentGrowthPct:10, category:'Food Preparation and Serving Related' },
  { soc:'35-3031', title:'Waiters and Waitresses', employment:2035870, p10:21860, p25:23880, p50:27700, p75:36680, p90:53890, mean:31720, employmentGrowthPct:5, category:'Food Preparation and Serving Related' },
  { soc:'35-3023', title:'Fast Food and Counter Workers', employment:3765060, p10:21500, p25:22690, p50:25440, p75:29770, p90:36000, mean:27060, employmentGrowthPct:5, category:'Food Preparation and Serving Related' },
];

// Filter out any duplicates with existing SOC codes
const newOccs = additions.filter(o => !existingSocs.has(o.soc));
console.log(`Adding ${newOccs.length} new occupations (${additions.length - newOccs.length} skipped as duplicates)`);

const merged = [...existing, ...newOccs].sort((a, b) => a.title.localeCompare(b.title));
writeFileSync(dataPath, JSON.stringify(merged, null, 2));
console.log(`Total occupations: ${merged.length}`);

// Category breakdown
const cats = {};
merged.forEach(o => { cats[o.category] = (cats[o.category] || 0) + 1; });
Object.entries(cats).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([k,v]) => console.log(v, k));
