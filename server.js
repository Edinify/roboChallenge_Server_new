import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'robocode_secret_jwt_key_2026_super_secure';
const MONGO_URI = process.env.MONGO_URI || '';

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://www.robotchallenge.az',
    'https://robochallenge-site.onrender.com',
  ],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Server is healthy'
    });
});

app.get('/', (_req, res) => {
  res.type('text/plain').send('Hello World');
});

export const COMPETITIONS = {
  robotics: [
    {
      id: 'line-follower',
      name: 'Xətt İzləmə (Line Follower)',
      ageGroups: [
        { id: 'senior-13-17', label: 'Senior 13–17', minAge: 13, maxAge: 17 },
        { id: 'adult-18-29', label: 'Adult 18–29', minAge: 18, maxAge: 29 },
      ],
    },
    {
      id: 'robot-bowling',
      name: 'Robot Boulinq',
      ageGroups: [
        { id: 'junior-6-12', label: 'Junior 6–12', minAge: 6, maxAge: 12 },
        { id: 'senior-13-17', label: 'Senior 13–17', minAge: 13, maxAge: 17 },
      ],
    },
    {
      id: 'robot-golf',
      name: 'Robot Golf',
      ageGroups: [
        { id: 'junior-6-12', label: 'Junior 6–12', minAge: 6, maxAge: 12 },
        { id: 'senior-13-17', label: 'Senior 13–17', minAge: 13, maxAge: 17 },
      ],
    },
    {
      id: 'roboboom-series',
      name: 'RoboBoom Seriyası',
      ageGroups: [
        { id: 'roboboom-challenge', label: 'RoboBoom Challenge 7–9', minAge: 7, maxAge: 9 },
        { id: 'roboboom-straight', label: 'RoboBoom Straight 8–10', minAge: 8, maxAge: 10 },
        { id: 'roboboom-parade', label: 'RoboBoom Parade 9–12', minAge: 9, maxAge: 12 },
      ],
    },
    {
      id: 'free-style',
      name: 'Sərbəst Stil (Free Style)',
      ageGroups: [
        { id: 'junior-6-12', label: 'Junior 6–12', minAge: 6, maxAge: 12 },
        { id: 'senior-13-17', label: 'Senior 13–17', minAge: 13, maxAge: 17 },
        { id: 'adult-18-29', label: 'Adult 18–29', minAge: 18, maxAge: 29 },
      ],
    },
  ],
  programming: [
    {
      id: 'scratch',
      name: 'Scratch',
      ageGroups: [
        { id: 'scratch-a', label: 'Scratch A 6–9', minAge: 6, maxAge: 9 },
        { id: 'scratch-b', label: 'Scratch B 10–12', minAge: 10, maxAge: 12 },
      ],
    },
    {
      id: 'python',
      name: 'Python',
      ageGroups: [
        { id: 'python-a', label: 'Python A 6–12', minAge: 6, maxAge: 12 },
        { id: 'python-b', label: 'Python B 13–18', minAge: 13, maxAge: 18 },
      ],
    },
    {
      id: 'cpp',
      name: 'C++',
      ageGroups: [
        { id: 'cpp-a', label: 'C++ A 6–12', minAge: 6, maxAge: 12 },
        { id: 'cpp-b', label: 'C++ B 13–18', minAge: 13, maxAge: 18 },
      ],
    },
  ],
};

export const DEFAULT_SITE_CONTENT = {
  hero: {
    badge: 'Rəsmi Milli Seçim Mərhələsi • 2026',
    title: 'RobotChallenge Azerbaijan',
    subtitle: 'Dünyanın ən mötəbər robototexnika və süni intellekt çempionatının rəsmi Azərbaycan mərhələsi. Bakı Kristal Zalı səhnəsində gələcəyin mühəndisləri yarışır!',
    eventDate: '13 – 14 İyun 2026',
    eventLocation: 'Baku Crystal Hall, Bakı, Azərbaycan',
    registrationStatus: 'Qeydiyyat Açıqdır',
    grandFinalsNotice: 'Milli mərhələnin qalibləri Çində keçiriləcək Dünya Qran-Prisində Azərbaycanı təmsil etmək hüququ qazanacaqlar!',
  },
  about: {
    heading: 'RobotChallenge Azerbaijan Haqqında',
    description: 'RobotChallenge 2004-cü ildən etibarən dünya miqyasında təşkil olunan və on minlərlə gənc ixtiraçını birləşdirən ən böyük robot yarışmalarından biridir. Azərbaycan mərhələsi Gənclər və İdman Nazirliyinin və Azercell-in dəstəyi ilə ölkəmizdə STEAM və mühəndislik potensialını inkişaf etdirmək üçün təşkil edilir.',
    venueInfo: 'Yarış möhtəşəm Bakı Kristal Zalında (Baku Crystal Hall) müasir arena və sınaq meydançalarında baş tutacaqdır.',
    internationalPathway: 'Hər kateqoriya üzrə 1-ci yeri tutan qalib komandalar RobotChallenge Beynəlxalq Qran-Pri Finalına (Çin) tam lisenziya əldə edirlər.',
    stats: [
      { label: 'İştirakçı Tələbə', value: '1,200+' },
      { label: 'Yarışan Komanda', value: '350+' },
      { label: 'Məktəb & Mərkəz', value: '120+' },
      { label: 'Dünya Finalı Vəsiqəsi', value: 'Top Komandalar' },
    ],
  },
  news: [
    {
      id: 'news-1',
      title: 'RobotChallenge Azerbaijan 2026 üçün qeydiyyat rəsmən başladı!',
      date: '10 Mart 2026',
      category: 'Elan',
      summary: 'Mentorlar artıq RoboCode portalı vasitəsilə komandalarını və tələbələrini Robototexnika və Proqramlaşdırma kateqoriyalarına qeydiyyatdan keçirə bilərlər.',
    },
    {
      id: 'news-2',
      title: 'Baku Crystal Hall arenasında sınaq treklərinin quraşdırılması',
      date: '02 Aprel 2026',
      category: 'Təşkilat',
      summary: 'Xətt İzləmə, Boulinq, Golf və Sərbəst Stil üçün xüsusi sertifikatlı beynəlxalq standartlı treklər hazırlanır.',
    },
    {
      id: 'news-3',
      title: 'Qaliblər Pekində keçiriləcək Dünya Qran-Prisində ölkəmizi təmsil edəcək',
      date: '18 Aprel 2026',
      category: 'Mükafat',
      summary: 'Milli finalın qaliblərinə beynəlxalq səfər xərcləri və akkreditasiya dəstəyi təmin ediləcəkdir.',
    },
  ],
  schedule: [
    {
      day: '1-ci Gün',
      date: '13 İyun 2026',
      items: [
        { time: '09:00 – 10:30', title: 'Komandaların qeydiyyatı və texniki baxış', description: 'Robotların ölçü və çəki qaydalarına uyğunluğunun yoxlanması' },
        { time: '11:00 – 12:00', title: 'Təntənəli Açılış Mərasimi', description: 'Dövlət rəsmilərinin və tərəfdaşların açılış nitqləri' },
        { time: '12:30 – 15:30', title: 'Qrup mərhələsi yarışları', description: 'Xətt İzləmə, Robot Boulinq və Scratch proqramlaşdırma sınaqları' },
        { time: '16:00 – 18:30', title: 'Python və C++ çempionatı & Sərbəst Stil təqdimatları', description: 'Münsiflər heyəti qarşısında canlı nümayişlər' },
      ],
    },
    {
      day: '2-ci Gün',
      date: '14 İyun 2026',
      items: [
        { time: '10:00 – 13:00', title: 'Yarımfinal və Final Qarşılaşmaları', description: 'Bütün yaş qrupları üzrə ən güclü komandaların mübarizəsi' },
        { time: '14:00 – 16:00', title: 'İnnovasiya sərgisi və Robot Şou', description: 'Qonaqlar üçün interaktiv texnologiya zonası' },
        { time: '16:30 – 18:00', title: 'Mükafatlandırma və Bağlanış Mərasimi', description: 'Kubok, medallar və Çin Dünya Finalına vəsiqələrin təqdimatı' },
      ],
    },
  ],
  faq: [
    {
      question: 'Bir tələbə neçə komandada iştirak edə bilər?',
      answer: 'Qaydalara əsasən, hər bir tələbə unikal FİN kodu ilə ən çoxu 1 Robototexnika və 1 Proqramlaşdırma komandasında iştirak edə bilər.',
    },
    {
      question: 'Robototexnika komandasında neçə iştirakçı olmalıdır?',
      answer: 'Robototexnika bölməsində komanda tərkibi minimum 1, maksimum 3 iştirakçıdan ibarət ola bilər.',
    },
    {
      question: 'Proqramlaşdırma müsabiqəsində komanda necə formalaşır?',
      answer: 'Proqramlaşdırma (Scratch, Python, C++) fərdi yarışdır və hər komandada dəqiq 1 iştirakçı olmalıdır.',
    },
    {
      question: 'Mentor üçün hansı tələblər var?',
      answer: 'Mentor ən azı 18 yaşında olmalı, şəxsiyyət vəsiqəsinin FİN kodu və əlaqə məlumatları ilə qeydiyyatdan keçməlidir.',
    },
    {
      question: 'Təqdimat faylı və video linki nə üçün tələb olunur?',
      answer: 'Robototexnika komandaları robotun işləmə prinsipini və mexanizmini nümayiş etdirmək üçün şablon təqdimatı doldurmalı və test videosunun linkini təqdim etməlidirlər.',
    },
  ],
  partners: [
    { name: 'Azərbaycan Respublikası Gənclər və İdman Nazirliyi', role: 'Baş Dəstəkçi', logoText: 'MYS.GOV.AZ' },
    { name: 'Azercell Telecom', role: 'Baş Tərəfdaş', logoText: 'AZERCELL' },
    { name: 'STEAM Azərbaycan', role: 'Təhsil Tərəfdaşı', logoText: 'STEAM' },
    { name: '4SİM (Dördüncü Sənaye İnqilabı Mərkəzi)', role: 'İnnovasiya Tərəfdaşı', logoText: '4SİM' },
    { name: 'KOBİA', role: 'Dəstəkçi Qurum', logoText: 'KOBİA' },
    { name: 'İnnovasiyalar Mərkəzi (Innoland)', role: 'Ekosistem Tərəfdaşı', logoText: 'INNOLAND' },
    { name: 'Azərkosmos', role: 'Kosmik və Texnoloji Tərəfdaş', logoText: 'AZERKOSMOS' },
  ],
  contact: {
    email: 'info@robotchallenge.az',
    phone: '+994 12 505 00 00',
    address: 'Baku Crystal Hall, Dövlət Bayrağı Meydanı, Bakı, Azərbaycan',
    workingHours: 'Bazar ertəsi – Cümə: 09:00 – 18:00',
  },
};

const PersonSchemaDefinition = {
  firstName: { type: String, trim: true },
  lastName: { type: String, trim: true },
  fatherName: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  birthDate: { type: String, required: true, trim: true },
  finCode: { type: String, required: true, trim: true, uppercase: true },
  countryCity: { type: String, required: true, trim: true },
  school: { type: String, required: true, trim: true },
  course: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  gmail: { type: String, required: true, trim: true, lowercase: true },
};

const mentorSchema = new mongoose.Schema({
  ...PersonSchemaDefinition,
  password: { type: String, required: true, minlength: 6 },
  createdAt: { type: Date, default: Date.now },
});

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  section: { type: String, required: true, enum: ['robotics', 'programming'] },
  competition: { type: String, required: true },
  ageGroup: { type: String, required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mentor', required: true },
  participants: [PersonSchemaDefinition],
  presentationFile: {
    name: { type: String },
    size: { type: Number },
    data: { type: String },
  },
  videoLink: { type: String, trim: true },
  status: { type: String, enum: ['approved', 'pending', 'needs_edit'], default: 'approved' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const siteContentSchema = new mongoose.Schema({
  content: { type: mongoose.Schema.Types.Mixed, required: true },
  updatedAt: { type: Date, default: Date.now },
});

const Mentor = mongoose.models.Mentor || mongoose.model('Mentor', mentorSchema);
const Team = mongoose.models.Team || mongoose.model('Team', teamSchema);
const SiteContent = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);

const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.join(DATA_DIR, 'competition_store.json');

function loadFallbackData() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      console.log("datafile")
    }
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return {
        mentors: Array.isArray(parsed.mentors) ? parsed.mentors : [],
        teams: Array.isArray(parsed.teams) ? parsed.teams : [],
        siteContent: parsed.siteContent || DEFAULT_SITE_CONTENT,
      };
    }
  } catch (err) {
    console.error('Error loading fallback store:', err);
  }
  return { mentors: [], teams: [], siteContent: DEFAULT_SITE_CONTENT };
}

function saveFallbackData(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving fallback store:', err);
  }
}

let isMongoConnected = false;
let fallbackStore = loadFallbackData();
console.log("test serverr")
async function initDatabase() {
  console.log(process.env.MONGODB_USERNAME,process.env.MONGODB_PASSWORD)
  if (true) {
    try {
      await mongoose.connect(`mongodb://${process.env.MONGODB_USERNAME}:${process.env.MONGODB_PASSWORD}@10.43.208.2:27017/robochallengenew?authSource=admin`, 
        { serverSelectionTimeoutMS: 2000 });
      isMongoConnected = true;
      console.log('✅ Connected to MongoDB via Mongoose.');
    } catch (err) {
      console.warn('⚠️ Could not connect to MongoDB. Using local persistent store fallback.');
      isMongoConnected = false;
    }
  } else {
    console.log('ℹ️ No MONGO_URI provided. Running in persistent fallback store mode.');
    isMongoConnected = false;
  }
}

export function calculateAge(birthDateStr) {
  if (!birthDateStr || typeof birthDateStr !== 'string') return -1;
  const parts = birthDateStr.split('-');
  if (parts.length !== 3) return -1;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const birthDate = new Date(year, month, day);
  if (isNaN(birthDate.getTime())) return -1;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function validateFinCode(fin) {
  if (!fin || typeof fin !== 'string') return false;
  const clean = fin.trim().toUpperCase();
  return /^[A-Z0-9]{7}$/.test(clean);
}

const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
export function validateGmail(email) {
  if (!email || typeof email !== 'string') return false;
  return GMAIL_REGEX.test(email.trim());
}

function findAgeGroup(section, competitionName, ageGroupLabel) {
  const comps = COMPETITIONS[section];
  if (!comps) return null;
  const comp = comps.find(c => c.name === competitionName);
  if (!comp) return null;
  return comp.ageGroups.find(a => a.label === ageGroupLabel) || null;
}

const db = {
  async getSiteContent() {
    if (isMongoConnected) {
      const doc = await SiteContent.findOne().lean();
      return doc ? doc.content : DEFAULT_SITE_CONTENT;
    }
    return fallbackStore.siteContent || DEFAULT_SITE_CONTENT;
  },

  async updateSiteContent(newContent) {
    if (isMongoConnected) {
      const updated = await SiteContent.findOneAndUpdate(
        {},
        { content: newContent, updatedAt: new Date() },
        { upsert: true, returnDocument: 'after' }
      ).lean();
      return updated.content;
    }
    fallbackStore.siteContent = newContent;
    saveFallbackData(fallbackStore);
    return fallbackStore.siteContent;
  },

  async findMentorByEmail(email) {
    const cleanEmail = email.trim().toLowerCase();
    if (isMongoConnected) {
      return await Mentor.findOne({ gmail: cleanEmail }).lean();
    }
    return fallbackStore.mentors.find(m => m.gmail.toLowerCase() === cleanEmail) || null;
  },

  async findMentorByFin(fin) {
    const cleanFin = fin.trim().toUpperCase();
    if (isMongoConnected) {
      return await Mentor.findOne({ finCode: cleanFin }).lean();
    }
    return fallbackStore.mentors.find(m => m.finCode && m.finCode.toUpperCase() === cleanFin) || null;
  },

  async findMentorById(id) {
    if (isMongoConnected) {
      return await Mentor.findById(id).select('-password').lean();
    }
    const mentor = fallbackStore.mentors.find(m => m._id.toString() === id.toString());
    if (!mentor) return null;
    const { password, ...safe } = mentor;
    return safe;
  },

  async getAllMentors() {
    if (isMongoConnected) {
      return await Mentor.find().select('-password').sort({ createdAt: -1 }).lean();
    }
    return fallbackStore.mentors
      .map(({ password, ...m }) => m)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  },

  async createMentor(mentorData) {
    if (isMongoConnected) {
      const created = await Mentor.create(mentorData);
      return created.toObject();
    }
    const newMentor = {
      _id: 'm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      ...mentorData,
      createdAt: new Date().toISOString(),
    };
    fallbackStore.mentors.push(newMentor);
    saveFallbackData(fallbackStore);
    return newMentor;
  },

  async updateMentor(id, updateData) {
    if (isMongoConnected) {
      return await Mentor.findByIdAndUpdate(id, updateData, { returnDocument: 'after' }).select('-password').lean();
    }
    const idx = fallbackStore.mentors.findIndex(m => m._id.toString() === id.toString());
    if (idx === -1) return null;
    fallbackStore.mentors[idx] = { ...fallbackStore.mentors[idx], ...updateData };
    saveFallbackData(fallbackStore);
    const { password, ...safe } = fallbackStore.mentors[idx];
    return safe;
  },

  async deleteMentor(id) {
    if (isMongoConnected) {
      await Team.deleteMany({ mentorId: id });
      const res = await Mentor.findByIdAndDelete(id);
      return !!res;
    }
    const initLen = fallbackStore.mentors.length;
    fallbackStore.mentors = fallbackStore.mentors.filter(m => m._id.toString() !== id.toString());
    fallbackStore.teams = fallbackStore.teams.filter(t => t.mentorId.toString() !== id.toString());
    if (fallbackStore.mentors.length !== initLen) {
      saveFallbackData(fallbackStore);
      return true;
    }
    return false;
  },

  async getTeamsByMentor(mentorId) {
    if (isMongoConnected) {
      return await Team.find({ mentorId }).sort({ createdAt: -1 }).lean();
    }
    return fallbackStore.teams
      .filter(t => t.mentorId.toString() === mentorId.toString())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getAllTeams() {
    if (isMongoConnected) {
      return await Team.find().populate('mentorId', 'fullName gmail phone school finCode').sort({ createdAt: -1 }).lean();
    }
    return fallbackStore.teams
      .map(t => {
        const mentor = fallbackStore.mentors.find(m => m._id.toString() === t.mentorId.toString());
        return {
          ...t,
          mentorInfo: mentor ? { fullName: mentor.fullName, gmail: mentor.gmail, phone: mentor.phone, school: mentor.school, finCode: mentor.finCode } : null,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getTeamById(teamId) {
    if (isMongoConnected) {
      return await Team.findById(teamId).lean();
    }
    return fallbackStore.teams.find(t => t._id.toString() === teamId.toString()) || null;
  },

  async createTeam(teamData) {
    if (isMongoConnected) {
      const created = await Team.create(teamData);
      return created.toObject();
    }
    const newTeam = {
      _id: 't_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      status: 'approved',
      ...teamData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    fallbackStore.teams.push(newTeam);
    saveFallbackData(fallbackStore);
    return newTeam;
  },

  async updateTeam(teamId, updateData) {
    if (isMongoConnected) {
      return await Team.findByIdAndUpdate(
        teamId,
        { ...updateData, updatedAt: new Date() },
        { returnDocument: 'after' }
      ).lean();
    }
    const index = fallbackStore.teams.findIndex(t => t._id.toString() === teamId.toString());
    if (index === -1) return null;
    fallbackStore.teams[index] = {
      ...fallbackStore.teams[index],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    saveFallbackData(fallbackStore);
    return fallbackStore.teams[index];
  },

  async deleteTeam(teamId) {
    if (isMongoConnected) {
      const result = await Team.findByIdAndDelete(teamId);
      return !!result;
    }
    const initialLen = fallbackStore.teams.length;
    fallbackStore.teams = fallbackStore.teams.filter(t => t._id.toString() !== teamId.toString());
    if (fallbackStore.teams.length !== initialLen) {
      saveFallbackData(fallbackStore);
      return true;
    }
    return false;
  },
};

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Zəhmət olmasa ilk öncə daxil olun.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Sessiyanın vaxtı bitib və ya etibarsızdır. Yenidən daxil olun.' });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Bu əməliyyat üçün Admin icazəsi tələb olunur.' });
    }
    next();
  });
}

// Site content
app.get('/api-new/site-content', async (_req, res) => {
  try {
    const content = await db.getSiteContent();
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.put('/api-new/admin/site-content', requireAdmin, async (req, res) => {
  try {
    const updated = await db.updateSiteContent(req.body);
    res.json({ success: true, message: 'Sayt məlumatları uğurla yeniləndi.', content: updated });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.get('/api-new/competitions', (_req, res) => {
  res.json({ success: true, data: COMPETITIONS });
});

// Admin Auth
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@robotchallenge.az';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin2026';

app.post('/api-new/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Məlumatları daxil edin.' });

  const cleanEmail = String(email).trim().toLowerCase();
  if (cleanEmail === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    const token = jwt.sign(
      { id: 'admin_root', gmail: cleanEmail, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({
      success: true,
      message: 'Admin daxil oldu.',
      token,
      admin: { email: cleanEmail, role: 'admin', fullName: 'RobotChallenge Admin' },
    });
  }
  return res.status(401).json({ error: 'Admin email və ya şifrəsi yanlışdır.' });
});

app.get('/api-new/admin/stats', requireAdmin, async (_req, res) => {
  try {
    const mentors = await db.getAllMentors();
    const teams = await db.getAllTeams();
    const roboticsTeams = teams.filter(t => t.section === 'robotics');
    const programmingTeams = teams.filter(t => t.section === 'programming');

    let totalParticipants = 0;
    let presentationFilesCount = 0;
    let videoLinksCount = 0;

    teams.forEach(t => {
      totalParticipants += (t.participants ? t.participants.length : 0);
      if (t.presentationFile?.name) presentationFilesCount++;
      if (t.videoLink?.trim()) videoLinksCount++;
    });

    res.json({
      success: true,
      stats: {
        totalMentors: mentors.length,
        totalTeams: teams.length,
        roboticsTeams: roboticsTeams.length,
        programmingTeams: programmingTeams.length,
        totalParticipants,
        presentationFilesCount,
        videoLinksCount,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Statistika xətası.' });
  }
});

app.get('/api-new/admin/mentors', requireAdmin, async (_req, res) => {
  try {
    const mentors = await db.getAllMentors();
    const teams = await db.getAllTeams();

    const mentorsWithCounts = mentors.map(m => {
      const mTeams = teams.filter(t => (t.mentorId?._id || t.mentorId || '').toString() === m._id.toString());
      return {
        ...m,
        teamCount: mTeams.length,
        roboticsCount: mTeams.filter(t => t.section === 'robotics').length,
        programmingCount: mTeams.filter(t => t.section === 'programming').length,
      };
    });
    res.json({ success: true, mentors: mentorsWithCounts });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.put('/api-new/admin/mentors/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await db.updateMentor(req.params.id, req.body);
    res.json({ success: true, mentor: updated });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.delete('/api-new/admin/mentors/:id', requireAdmin, async (req, res) => {
  try {
    await db.deleteMentor(req.params.id);
    res.json({ success: true, message: 'Mentor silindi.' });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.get('/api-new/admin/teams', requireAdmin, async (_req, res) => {
  try {
    const teams = await db.getAllTeams();
    res.json({ success: true, teams });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.put('/api-new/admin/teams/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await db.updateTeam(req.params.id, req.body);
    res.json({ success: true, team: updated });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.patch('/api-new/admin/teams/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await db.updateTeam(req.params.id, { status });
    res.json({ success: true, team: updated });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

app.delete('/api-new/admin/teams/:id', requireAdmin, async (req, res) => {
  try {
    await db.deleteTeam(req.params.id);
    res.json({ success: true, message: 'Komanda silindi.' });
  } catch (err) {
    res.status(500).json({ error: 'Xəta baş verdi.' });
  }
});

// Template presentation download
app.get('/api-new/template/presentation', (_req, res) => {
  const sampleTemplateContent = `ROBOTCHALLENGE AZERBAIJAN - TƏQDİMAT ŞABLONU\n======================================================\nSayt: https://www.robotchallenge.az\nBaku Crystal Hall, 13-14 İyun 2026\n\nKomanda adı, robotun quruluşu, alqoritmi və sınaq videosu barədə məlumatları daxil edib PDF/PPTX formatında portala yükləyin.`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="RobotChallenge_Teqdimat_Shablonu.txt"');
  res.send(sampleTemplateContent);
});

// Mentor Registration
app.post('/api-new/auth/register', async (req, res) => {
  try {
    let { firstName, lastName, fatherName, fullName, birthDate, finCode, countryCity, school, course, phone, gmail, password } = req.body;

    let cleanFirst = (firstName || '').trim();
    let cleanLast = (lastName || '').trim();
    let cleanFather = (fatherName || '').trim();

    if (!cleanFirst || !cleanLast || !cleanFather) {
      if (fullName) {
        const parts = String(fullName).trim().split(/\s+/);
        cleanLast = cleanLast || parts[0] || '';
        cleanFirst = cleanFirst || parts[1] || '';
        cleanFather = cleanFather || parts.slice(2).join(' ') || '';
      }
    }

    if (!cleanFirst || !cleanLast || !cleanFather) {
      return res.status(400).json({ error: 'Ad, Soyad və Ata adı xanalarını ayrı-ayrı doldurmaq mütləqdir.' });
    }

    const computedFullName = `${cleanLast} ${cleanFirst} ${cleanFather}`.trim();

    if (!birthDate || !finCode || !countryCity || !school || !course || !phone || !gmail || !password) {
      return res.status(400).json({ error: 'Bütün xanaları doldurmaq mütləqdir.' });
    }

    const mentorAge = calculateAge(String(birthDate));
    if (mentorAge === -1) {
      return res.status(400).json({ error: 'Zəhmət olmasa düzgün doğum tarixi daxil edin (YYYY-MM-DD).' });
    }
    if (mentorAge < 18) {
      return res.status(400).json({
        error: `Mentor olmaq üçün ən azı 18 yaşınız olmalıdır. Doğum tarixinə əsasən yaşınız: ${mentorAge}.`,
      });
    }

    const cleanFin = String(finCode).trim().toUpperCase();
    if (!validateFinCode(cleanFin)) {
      return res.status(400).json({
        error: 'FİN kod 7 simvoldan (hərf və rəqəm) ibarət olmalıdır (məsələn: 7ABC123).',
      });
    }

    const cleanGmail = String(gmail).trim().toLowerCase();
    if (!validateGmail(cleanGmail)) {
      return res.status(400).json({ error: 'Gmail ünvanı mütləq @gmail.com ilə bitməlidir (məsələn: ad@gmail.com).' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.' });
    }

    const existingByEmail = await db.findMentorByEmail(cleanGmail);
    if (existingByEmail) {
      return res.status(400).json({ error: 'Bu Gmail ünvanı ilə mentor artıq qeydiyyatdan keçib.' });
    }

    const existingByFin = await db.findMentorByFin(cleanFin);
    if (existingByFin) {
      return res.status(400).json({ error: `Bu FİN kod (${cleanFin}) ilə artıq mentor qeydiyyatdan keçib.` });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newMentor = await db.createMentor({
      firstName: cleanFirst,
      lastName: cleanLast,
      fatherName: cleanFather,
      fullName: computedFullName,
      birthDate: String(birthDate).trim(),
      finCode: cleanFin,
      countryCity: String(countryCity).trim(),
      school: String(school).trim(),
      course: String(course).trim(),
      phone: String(phone).trim(),
      gmail: cleanGmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: newMentor._id, gmail: newMentor.gmail, finCode: newMentor.finCode, role: 'mentor' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...safeMentor } = newMentor;
    return res.status(201).json({
      success: true,
      message: 'Mentor uğurla qeydiyyatdan keçdi.',
      token,
      mentor: safeMentor,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Qeydiyyat zamanı xəta baş verdi: ' + (err.message || 'Bilinməyən xəta') });
  }
});

// Mentor Login
app.post('/api-new/auth/login', async (req, res) => {
  try {
    const { gmail, password } = req.body;
    if (!gmail || !password) {
      return res.status(400).json({ error: 'Gmail və şifrə daxil edilməlidir.' });
    }

    const cleanGmail = String(gmail).trim().toLowerCase();
    const mentor = await db.findMentorByEmail(cleanGmail);
    if (!mentor) {
      return res.status(400).json({ error: 'Bu Gmail ünvanına uyğun mentor tapılmadı.' });
    }

    const isMatch = await bcrypt.compare(password, mentor.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Daxil edilən şifrə yanlışdır.' });
    }

    const token = jwt.sign(
      { id: mentor._id, gmail: mentor.gmail, finCode: mentor.finCode, role: 'mentor' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...safeMentor } = mentor;
    return res.json({
      success: true,
      message: 'Uğurla daxil oldunuz.',
      token,
      mentor: safeMentor,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Daxil olma zamanı xəta baş verdi: ' + (err.message || 'Bilinməyən xəta') });
  }
});

// Current Mentor
app.get('/api-new/auth/me', requireAuth, async (req, res) => {
  try {
    const mentor = await db.findMentorById(req.user.id);
    if (!mentor) return res.status(404).json({ error: 'Mentor tapılmadı.' });
    return res.json({ success: true, mentor });
  } catch (err) {
    return res.status(500).json({ error: 'Məlumat alınarkən xəta baş verdi.' });
  }
});

// Get Mentor's Teams
app.get('/api-new/teams', requireAuth, async (req, res) => {
  try {
    const teams = await db.getTeamsByMentor(req.user.id);
    return res.json({ success: true, teams });
  } catch (err) {
    return res.status(500).json({ error: 'Komandaları əldə edərkən xəta baş verdi.' });
  }
});

// Validate Team Data
async function validateTeamData(body, editingTeamId = null) {
  const { name, section, competition, ageGroup, participants, presentationFile, videoLink } = body;

  if (!name || !section || !competition || !ageGroup || !Array.isArray(participants)) {
    return { error: 'Bütün sahələri doldurmaq mütləqdir.', cleanedData: null };
  }

  const teamName = String(name).trim();
  if (teamName.length < 2) {
    return { error: 'Komandanın adı ən azı 2 hərfdən ibarət olmalıdır.', cleanedData: null };
  }

  if (section !== 'robotics' && section !== 'programming') {
    return { error: 'Bölmə yalnız Robototexnika və ya Proqramlaşdırma ola bilər.', cleanedData: null };
  }

  const matchedAgeGroup = findAgeGroup(section, competition, ageGroup);
  if (!matchedAgeGroup) {
    return {
      error: `Seçilmiş müsabiqə ("${competition}") və ya yaş qrupu ("${ageGroup}") kataloqda tapılmadı.`,
      cleanedData: null,
    };
  }

  if (section === 'robotics') {
    if (participants.length < 1 || participants.length > 3) {
      return {
        error: 'Robototexnika komandasında ən azı 1, ən çoxu 3 iştirakçı ola bilər.',
        cleanedData: null,
      };
    }
  } else if (section === 'programming') {
    if (participants.length !== 1) {
      return {
        error: 'Proqramlaşdırma komandasında dəqiq 1 iştirakçı olmalıdır.',
        cleanedData: null,
      };
    }
  }

  const cleanedParticipants = [];
  const seenFinsInThisTeam = new Set();
  const seenGmailsInThisTeam = new Set();

  for (let i = 0; i < participants.length; i++) {
    const p = participants[i];
    const indexNumber = i + 1;

    let pFirst = (p.firstName || '').trim();
    let pLast = (p.lastName || '').trim();
    let pFather = (p.fatherName || '').trim();
    let pFull = (p.fullName || '').trim();

    if (!pFirst || !pLast || !pFather) {
      if (pFull) {
        const parts = pFull.split(/\s+/);
        pLast = pLast || parts[0] || '';
        pFirst = pFirst || parts[1] || '';
        pFather = pFather || parts.slice(2).join(' ') || '';
      }
    }

    if (!pFirst || !pLast || !pFather) {
      return {
        error: `${indexNumber}-ci iştirakçının Ad, Soyad və Ata adını ayrı-ayrı xanalarda daxil edin.`,
        cleanedData: null,
      };
    }

    const computedFull = `${pLast} ${pFirst} ${pFather}`.trim();

    if (!p.birthDate || !p.finCode || !p.countryCity || !p.school || !p.course || !p.phone || !p.gmail) {
      return {
        error: `${indexNumber}-ci iştirakçının bütün məlumatlarını (Doğum tarixi, FİN kod, məktəb və s.) doldurmaq mütləqdir.`,
        cleanedData: null,
      };
    }

    const pFin = String(p.finCode).trim().toUpperCase();
    if (!validateFinCode(pFin)) {
      return {
        error: `${indexNumber}-ci iştirakçının FİN kodu 7 simvoldan (hərf və rəqəm) ibarət olmalıdır (${p.finCode}).`,
        cleanedData: null,
      };
    }

    if (seenFinsInThisTeam.has(pFin)) {
      return {
        error: `Komanda daxilində eyni FİN kodlu (${pFin}) bir neçə iştirakçı ola bilməz.`,
        cleanedData: null,
      };
    }
    seenFinsInThisTeam.add(pFin);

    const pAge = calculateAge(String(p.birthDate));
    if (pAge === -1) {
      return {
        error: `${indexNumber}-ci iştirakçı üçün düzgün doğum tarixi daxil edin.`,
        cleanedData: null,
      };
    }

    if (pAge < matchedAgeGroup.minAge || pAge > matchedAgeGroup.maxAge) {
      return {
        error: `İştirakçı "${computedFull}" doğum tarixinə əsasən yaşı (${pAge}) seçilmiş yaş qrupunun tələbinə (${matchedAgeGroup.label} : ${matchedAgeGroup.minAge}–${matchedAgeGroup.maxAge} yaş) uyğun deyil.`,
        cleanedData: null,
      };
    }

    const pGmail = String(p.gmail).trim().toLowerCase();
    if (!validateGmail(pGmail)) {
      return {
        error: `${indexNumber}-ci iştirakçının Gmail ünvanı mütləq @gmail.com ilə bitməlidir (${p.gmail}).`,
        cleanedData: null,
      };
    }

    if (seenGmailsInThisTeam.has(pGmail)) {
      return {
        error: `Komandada eyni Gmail ünvanlı bir neçə iştirakçı ola bilməz (${pGmail}).`,
        cleanedData: null,
      };
    }
    seenGmailsInThisTeam.add(pGmail);

    cleanedParticipants.push({
      firstName: pFirst,
      lastName: pLast,
      fatherName: pFather,
      fullName: computedFull,
      birthDate: String(p.birthDate).trim(),
      finCode: pFin,
      countryCity: String(p.countryCity).trim(),
      school: String(p.school).trim(),
      course: String(p.course).trim(),
      phone: String(p.phone).trim(),
      gmail: pGmail,
    });
  }

  // Cross-mentor rule check by FIN KOD
  const allTeams = await db.getAllTeams();
  const sectionLabel = section === 'robotics' ? 'Robototexnika' : 'Proqramlaşdırma';

  for (const newParticipant of cleanedParticipants) {
    for (const team of allTeams) {
      if (editingTeamId && (team._id || '').toString() === editingTeamId.toString()) {
        continue;
      }

      if (team.section === section && Array.isArray(team.participants)) {
        const foundParticipant = team.participants.find(
          tp => tp.finCode && tp.finCode.toUpperCase() === newParticipant.finCode.toUpperCase()
        );
        if (foundParticipant) {
          return {
            error: `"${newParticipant.finCode}" FİN kodlu iştirakçı (${newParticipant.fullName}) artıq başqa bir ${sectionLabel} komandasında ("${team.name}") qeydiyyatdan keçib. Artıq bu kateqoriyada iştirak edirsiniz! (1 FİN kod yalnız 1 Robototexnika və 1 Proqramlaşdırma komandasında iştirak edə bilər).`,
            cleanedData: null,
          };
        }
      }
    }
  }

  return {
    error: null,
    cleanedData: {
      name: teamName,
      section,
      competition,
      ageGroup,
      participants: cleanedParticipants,
      presentationFile: presentationFile || null,
      videoLink: videoLink ? String(videoLink).trim() : '',
    },
  };
}

// Create Team
app.post('/api-new/teams', requireAuth, async (req, res) => {
  try {
    const { error, cleanedData } = await validateTeamData(req.body, null);
    if (error) return res.status(400).json({ error });

    const newTeam = await db.createTeam({
      ...cleanedData,
      mentorId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Komanda uğurla qeydiyyatdan keçdi.',
      team: newTeam,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Komanda yaradılarkən xəta baş verdi: ' + (err.message || 'Bilinməyən xəta') });
  }
});

// Update Team
app.put('/api-new/teams/:id', requireAuth, async (req, res) => {
  try {
    const teamId = req.params.id;
    const existingTeam = await db.getTeamById(teamId);
    if (!existingTeam) return res.status(404).json({ error: 'Komanda tapılmadı.' });

    const existingMentorId = (existingTeam.mentorId?._id || existingTeam.mentorId || '').toString();
    if (existingMentorId !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Bu komandanı redaktə etmək səlahiyyətiniz yoxdur.' });
    }

    const { error, cleanedData } = await validateTeamData(req.body, teamId);
    if (error) return res.status(400).json({ error });

    const updated = await db.updateTeam(teamId, cleanedData);
    return res.json({
      success: true,
      message: 'Komanda məlumatları uğurla yeniləndi.',
      team: updated,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Komanda yenilənərkən xəta baş verdi.' });
  }
});

// Delete Team
app.delete('/api-new/teams/:id', requireAuth, async (req, res) => {
  try {
    const teamId = req.params.id;
    const existingTeam = await db.getTeamById(teamId);
    if (!existingTeam) return res.status(404).json({ error: 'Komanda tapılmadı.' });

    const existingMentorId = (existingTeam.mentorId?._id || existingTeam.mentorId || '').toString();
    if (existingMentorId !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Bu komandanı silmək səlahiyyətiniz yoxdur.' });
    }

    await db.deleteTeam(teamId);
    return res.json({ success: true, message: 'Komanda uğurla silindi.' });
  } catch (err) {
    return res.status(500).json({ error: 'Komanda silinərkən xəta baş verdi.' });
  }
});

async function startServer() {
  await initDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 RobotChallenge MERN Server running on port ${PORT}`);
  });
}

startServer();
