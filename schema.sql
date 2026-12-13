create table subtopics(id serial primary key, year int not null, subject text not null, topic text not null, name text not null,
  guide text not null default '', examples jsonb not null default '[]', notes text not null default '', video text not null default '',
  unique(year,subject,topic,name));
create table questions(id serial primary key, subtopic_id int not null references subtopics, difficulty int not null check(difficulty between 1 and 4),
  type text not null check(type in('mcq','num','text','self')), prompt text not null, options jsonb, answer text not null, explanation text not null);
create table sessions(id serial primary key, subtopic_id int not null references subtopics, question_ids int[] not null, created timestamptz default now());
create table attempts(id serial primary key, session_id int not null references sessions, question_id int not null references questions,
  given text, correct boolean not null, tries int not null, created timestamptz default now());
create table focus(subtopic_id int primary key references subtopics);
