// Idées de sujets et recyclage : toujours à partir de la matière réelle du client, jamais de faits inventés.
import { matterText, confirmedPreferences, INTEGRITY } from './decline.js';
import { engagement } from './stats.js';

const firstLine = (t) => String(t || '').split('\n').map((l) => l.trim()).find(Boolean) || '';
export const PILLAR_KEYS = ['valeur', 'authenticite', 'routine'];

// Sujets déjà traités (pour ne pas se répéter) et ce qui marche dans la veille (pour l'inspiration, jamais pour les faits).
export function ideasPrompt({ client, posts, veille, rejected = [], kept = [], pillar = '', count = 10 }) {
  const done = posts.filter((p) => p.text).slice(-40).map((p) => `- ${(p.theme || firstLine(p.text)).slice(0, 110)}`);
  const top = [...veille].sort((a, b) => engagement(b) - engagement(a)).slice(0, 15).map((v) => `- ${firstLine(v.text).slice(0, 140)} (${Number(v.likes) || 0} réactions)`);
  const prefs = confirmedPreferences(client, 8);
  const system = [
    'Tu es le stratège éditorial LinkedIn de cet auteur. Tu proposes des SUJETS de posts, pas des posts.',
    `# Matière du client (seule source de faits)\n${matterText(client)}`,
    prefs.explicit.length ? `# Préférences confirmées\n${prefs.explicit.map((x) => `- ${x}`).join('\n')}` : '',
    done.length ? `# Sujets déjà traités (ne pas refaire, sauf angle vraiment neuf)\n${done.join('\n')}` : '',
    top.length ? `# Ce qui fait réagir dans sa niche (inspiration de thèmes et d'angles, ne jamais copier)\n${top.join('\n')}` : '',
    kept.length ? `# Idées qu'il a gardées (même esprit bienvenu)\n${kept.slice(-10).map((x) => `- ${x}`).join('\n')}` : '',
    rejected.length ? `# Idées qu'il a écartées (éviter ce type)\n${rejected.slice(-15).map((x) => `- ${x}`).join('\n')}` : '',
    INTEGRITY,
    `# Règles
- Chaque idée sert sa cible et son positionnement ; varie les intentions (prise de conscience, méthode, conviction, coulisses, conversion douce).
- Catégories : valeur (méthode, conseil concret), authenticite (vécu, conviction, coulisses), routine (son quotidien de travail).${pillar ? ` Toutes en « ${pillar} ».` : ' Mélange les trois.'}
- Si l'idée demande un fait vécu ou une preuve absente de la matière, dis lequel dans "needs" au lieu de l'inventer.
Réponds en JSON : { "ideas": [ { "title": "le sujet en une phrase", "angle": "l'angle ou la thèse défendue", "pillar": "valeur|authenticite|routine", "why": "pourquoi ça parle à sa cible", "needs": "fait réel à fournir, ou chaîne vide" } ] } avec ${count} idées.`,
  ].filter(Boolean).join('\n\n');
  return { system, user: `Propose ${count} sujets de posts pour ${client.name}, en json.` };
}

// Recycler un post publié : même idée et mêmes faits, nouvelle accroche et nouvel angle d'entrée.
export function recyclePrompt({ client, post }) {
  const system = [
    'Tu recycles un ancien post LinkedIn de cet auteur : même idée de fond, mêmes faits, mais une nouvelle accroche, un nouvel angle d\'entrée et une autre structure, pour que ses abonnés n\'aient pas l\'impression de relire le même texte.',
    `# Matière du client (seule source de faits)\n${matterText(client)}`,
    INTEGRITY,
    '- N\'ajoute aucun fait, chiffre ou anecdote absent de l\'ancien post ou de la matière.\n- Garde sa voix (tutoiement/vouvoiement, longueur proche).',
    'Réponds en JSON : { "text": "le nouveau post complet", "changed": "en une phrase : ce qui change par rapport à l\'original" }',
  ].join('\n\n');
  return { system, user: `Ancien post${post.metrics?.reactions != null ? ` (${post.metrics.reactions} réactions, ${post.metrics.comments ?? 0} commentaires${post.metrics.impressions ? `, ${post.metrics.impressions} vues` : ''})` : ''} :\n\n${post.text}` };
}

// Créneaux habituels : « tue 07:30 » … → prochaines dates libres (heure de Paris).
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const cleanSlots = (list) => [...new Set((Array.isArray(list) ? list : []).map((s) => String(s).trim().toLowerCase()).filter((s) => /^(sun|mon|tue|wed|thu|fri|sat) ([01]\d|2[0-3]):[0-5]\d$/.test(s)))].slice(0, 14);
export const DAY_KEYS = DAYS;
