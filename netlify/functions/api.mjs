import { neon } from '@neondatabase/serverless';
const json = (d, status = 200) => Response.json(d, { status });

const num = s => {
  const t = String(s).replace(/[\s,$]/g, '').replace(/^[a-z]=/i, '');
  const f = t.match(/^(-?[\d.]+)\/(-?[\d.]+)(%?)$/);
  const v = f ? f[1] / f[2] : Number(t.replace(/%$/, ''));
  return t === '' ? NaN : v;
};
const norm = s => String(s).toLowerCase().replace(/[\s.]+/g, '');
const mark = (q, a) => q.answer.split('|').some(k =>
  q.type === 'num' ? Math.abs(num(a) - num(k)) < 1e-6 : norm(a) === norm(k));

export default async req => {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const b = await req.json();
    const roles = ['student', 'parent', 'admin'];
    const role = roles.find(r => {
      const p = process.env[r.toUpperCase() + '_PASSWORD'];
      return p && p === b.password;
    });
    if (!role) return json({ error: 'Wrong password' }, 401);
    const need = (...r) => { if (!r.includes(role)) throw new Error('Not allowed for this login'); };

    switch (b.action) {
      case 'catalog': return json({
        role,
        subtopics: await sql`select s.*, (select count(*)::int from questions q where q.subtopic_id=s.id) questions,
          exists(select 1 from focus f where f.subtopic_id=s.id) focus from subtopics s order by subject,year,topic,name`
      });
      case 'start': {
        need('student');
        const d = b.difficulty || 0;
        const [r] = await sql`select avg(correct::int)::float acc from attempts a join questions q on q.id=a.question_id
          where q.subtopic_id=${b.subtopic} and a.tries=1`;
        const min = !d && r.acc > 0.8 ? 2 : 1;
        const qs = await sql`select id from (
            select q.id, q.difficulty from questions q
            where subtopic_id=${b.subtopic} and (${d}=0 or difficulty=${d})
            order by (difficulty>=${min}) desc,
              exists(select 1 from attempts a where a.question_id=q.id and a.correct), random()
            limit ${Math.min(+b.size || 20, 50)}) x order by difficulty, random()`;
        if (!qs.length) return json({ error: 'No questions at this level yet' }, 404);
        const [s] = await sql`insert into sessions(subtopic_id, question_ids)
          values(${b.subtopic}, ${qs.map(q => q.id)}) returning id`;
        return json({ id: s.id });
      }
      case 'session': {
        const [s] = await sql`select * from sessions where id=${b.id}`;
        const qs = await sql`select * from questions where id=any(${s.question_ids})`;
        const at = await sql`select * from attempts where session_id=${s.id} order by id`;
        return json({ subtopic: s.subtopic_id, questions: s.question_ids.map(id => {
          const q = qs.find(x => x.id === id), mine = at.filter(a => a.question_id === id), last = mine.at(-1);
          const out = { id, type: q.type, prompt: q.prompt, options: q.options, difficulty: q.difficulty };
          if (last) Object.assign(out, { given: last.given, correct: last.correct, tries: mine.length });
          if (last && (last.correct || mine.length > 1 || q.type === 'self'))
            Object.assign(out, { answer: q.answer, explanation: q.explanation });
          return out;
        }) });
      }
      case 'answer': {
        need('student');
        const [s] = await sql`select * from sessions where id=${b.id}`;
        if (!s.question_ids.includes(b.question)) throw new Error('Question not in session');
        const [q] = await sql`select * from questions where id=${b.question}`;
        const [c] = await sql`select count(*)::int n from attempts where session_id=${b.id} and question_id=${q.id}`;
        if (q.type === 'self' && b.self === undefined) return json({ model: q.answer });
        const ok = q.type === 'self' ? !!b.self : mark(q, b.given);
        await sql`insert into attempts(session_id,question_id,given,correct,tries)
          values(${b.id},${q.id},${String(b.given)},${ok},${c.n + 1})`;
        return json({ ok });
      }
      case 'progress': return json({
        topics: await sql`select s.id, count(*)::int attempted, round(100*avg(a.correct::int))::int pct
          from attempts a join questions q on q.id=a.question_id join subtopics s on s.id=q.subtopic_id
          where a.tries=1 group by s.id`,
        sessions: await sql`select s.id, s.subtopic_id, s.created, cardinality(s.question_ids) size,
          count(distinct a.question_id)::int done,
          count(distinct a.question_id) filter (where a.correct)::int correct
          from sessions s left join attempts a on a.session_id=s.id group by s.id order by s.created desc limit 100`
      });
      case 'focus':
        need('parent', 'admin');
        if (b.on) await sql`insert into focus values(${b.subtopic}) on conflict do nothing`;
        else await sql`delete from focus where subtopic_id=${b.subtopic}`;
        return json({ ok: true });
      case 'saveSubtopic': {
        need('admin');
        const t = b.data;
        await sql`insert into subtopics(year,subject,topic,name,guide,examples,notes,video)
          values(${t.year},${t.subject},${t.topic},${t.name},${t.guide || ''},${JSON.stringify(t.examples || [])},${t.notes || ''},${t.video || ''})
          on conflict(year,subject,topic,name) do update set guide=excluded.guide, examples=excluded.examples,
          notes=excluded.notes, video=excluded.video`;
        return json({ ok: true });
      }
      case 'questions':
        need('admin');
        return json(await sql`select q.*, count(a.id)::int uses, round(100*avg(a.correct::int))::int pct
          from questions q left join attempts a on a.question_id=q.id
          where subtopic_id=${b.subtopic} group by q.id order by q.id`);
      case 'saveQuestion': {
        need('admin');
        const q = b.data, o = q.options ? JSON.stringify(q.options) : null;
        if (q.id) await sql`update questions set difficulty=${q.difficulty},type=${q.type},prompt=${q.prompt},
          options=${o},answer=${q.answer},explanation=${q.explanation} where id=${q.id}`;
        else await sql`insert into questions(subtopic_id,difficulty,type,prompt,options,answer,explanation)
          values(${b.subtopic},${q.difficulty},${q.type},${q.prompt},${o},${q.answer},${q.explanation})`;
        return json({ ok: true });
      }
    }
    return json({ error: 'Unknown action' }, 400);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
};
export const config = { path: '/api' };
