insert into subtopics(year,subject,topic,name) values
(9,'Mathematics','Algebra','Expanding brackets'),(9,'Mathematics','Algebra','Linear equations'),(10,'Mathematics','Algebra','Simultaneous equations'),
(9,'Mathematics','Geometry','Pythagoras theorem'),(9,'English','Language','Persuasive techniques'),(9,'Science','Physics','Energy'),
(9,'Geography','Environments','Sustainable biomes'),(9,'History','Modern world','Australia and World War I'),(9,'Commerce','Consumer choices','Consumer rights'),
(9,'PDHPE','Health','Respectful relationships'),(9,'Technology','Design','Design process'),(9,'Computing and Digital Technologies','Programming','Algorithms'),
(9,'Visual Arts','Critical study','Analysing artworks'),(9,'Music','Concepts','Elements of music'),(9,'Languages','Communication','Introductions'),
(9,'General Knowledge and Logical Reasoning','Reasoning','Number patterns');

update subtopics set
guide=$$A linear equation has the unknown to the power of 1. Keep both sides balanced by doing the same operation to each.
1. Expand brackets.
2. Collect the unknown on one side.
3. Undo addition or subtraction, then multiplication or division.
4. Check by substituting.
Common mistake: changing only one side, or losing a negative sign.
Exam tip: for word problems, define the unknown first.$$,
examples=$j$["Solve 3x + 5 = 20.\nSubtract 5: 3x = 15. Divide by 3: x = 5.\nWhy: each step undoes one operation.","Solve 2(x - 3) = 10.\nExpand: 2x - 6 = 10. Add 6: 2x = 16. So x = 8.\nWhy: expanding removes the bracket.","Solve 5x - 4 = 2x + 11.\nSubtract 2x: 3x - 4 = 11. Add 4: 3x = 15. So x = 5.\nWhy: the unknown must be on one side."]$j$,
notes='Do the same to both sides. Expand, collect, isolate, check.'
where name='Linear equations';

insert into questions(subtopic_id,difficulty,type,prompt,options,answer,explanation)
select s.id,v.d,v.t,v.p,v.o::jsonb,v.a,v.e from subtopics s,(values
(1,'num','Solve $x+7=12$.',null,'5','Subtract 7 from both sides.'),
(1,'num','Solve $4x=28$.',null,'7','Divide both sides by 4.'),
(1,'mcq','Is $x=3$ a solution of $2x+1=7$?','["True","False"]','True','2(3)+1 = 7.'),
(2,'num','Solve $3x-4=17$.',null,'7','Add 4: 3x = 21, so x = 7.'),
(2,'num','Solve $5(x+2)=35$.',null,'5','Divide by 5: x + 2 = 7.'),
(2,'num','Solve $\frac{x}{3}+2=6$.',null,'12','Subtract 2, then multiply by 3.'),
(3,'num','Solve $7x-3=2x+9$.',null,'12/5|2.4','5x = 12.'),
(3,'mcq','A student writes $2(x+4)=18$, then $2x+4=18$. What is wrong?','["The 4 was not multiplied by 2","18 should be halved twice","Nothing"]','The 4 was not multiplied by 2','It should be 2x + 8 = 18.'),
(4,'num','A phone plan costs $20 plus $0.50 per GB over the limit. The plan lasts 30 days and the bill is $26. How many extra GB were used?',null,'12','20 + 0.5g = 26, so g = 12. The 30 days is irrelevant.'),
(4,'self','Explain why $2x+3=2x+5$ has no solution.',null,'Subtracting 2x from both sides leaves 3 = 5, which is false for every x.','No value of x can make the sides equal.')
) v(d,t,p,o,a,e) where s.name='Linear equations';
