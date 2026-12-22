// [title, goal, keyboard guidance, easy, medium, hard]
const raw: string[][] = [
['Introduction to touch typing','Type by touch, using every finger.','Sit upright, wrists level. Rest index fingers on F and J.','fff jjj fff jjj','fj jf fj jf ff jj','jfj fjf jjf ffj fj'],
['Home row keys','Learn A S D F J K L and semicolon.','Return to the home row after each key. Thumbs press space.','asdf jkl; asdf jkl;','a sad lad; a lass asks','dad adds salads; all fall'],
['Left-hand finger placement','Train the left hand.','Little finger A, ring S, middle D, index F and G.','aaa sss ddd fff','dad sad fad gas','fads sag; a glad gaffe'],
['Right-hand finger placement','Train the right hand.','Index H and J, middle K, ring L, little semicolon.','jjj kkk lll ;;;','hj kl jh lk hall','all jak; lash hall; ask jill'],
['Typing without looking','Trust your finger memory.','Keep your eyes on the screen. Feel for the bumps on F and J.','ask a lad; add all','a flash of glass falls','half a salad; a glad lass has a flask'],
['Top row keys','Add Q W E R T Y U I O P.','Reach up, then return home.','we tie our top row','write your quiet report','true poetry requires a patient writer'],
['Bottom row keys','Add Z X C V B N M.','Curl fingers down without moving your wrists.','zx cv bn mz','calm vans can move','a brave ox can zoom back'],
['Combining all rows','Move smoothly between rows.','Keep a steady rhythm.','the sun is warm','we planted seeds near the old wall','every morning the baker opens his small shop'],
['Capitals and Shift','Type capital letters.','Use the Shift key opposite the typing hand.','Asha Ravi Meena','We visit Delhi in May.','Priya and John flew from Pune to Goa on Friday.'],
['Numbers','Use the number row.','Reach with the same finger used for the key below.','123 456 7890','Room 24 has 36 chairs.','In 2025 we sold 1,480 books on 17 days.'],
['Punctuation','Type common punctuation.','One space after a full stop.','Yes, no, maybe.','Wait! Are you ready? Yes; I am.','"Stop," she said, "the map isn\'t here: look again."'],
['Symbols','Type special characters.','Most symbols need Shift.','@ # $ % & *','(a+b) = c; 50% off!','mail us @ desk_1 #today & save $5 * {2} [x] <y>'],
['Words and sentences','Build word fluency.','Think in whole words.','the and for you with','Small steps lead to steady progress.','Good typing starts with calm hands and a clear mind.'],
['Paragraph typing','Keep going across sentences.','Read slightly ahead.','Rain tapped the window.','The library was quiet. Only a clock could be heard.','Our village market opens early. Farmers arrange fruit in bright rows, and neighbours stop to talk.'],
['Accuracy','Reduce errors.','Slow down on difficult words.','form from trial trail','Their ledger lists separate, necessary items.','Accurate work saves time, because every careless mistake must later be found and fixed.'],
['Speed development','Type faster without tension.','Press lightly and release quickly.','it is up to us to do it','We can go as far as we aim to go.','With daily practice your hands learn the common patterns and move before you need to think.'],
['Long paragraphs','Build stamina.','Relax your shoulders.','Practice builds endurance.','A long task feels lighter when you take it one line at a time.','The river begins as a thin stream in the hills. It gathers water from many brooks, widens across the plain, and at last reaches the sea after a patient journey.'],
['Mixed content','Handle text, numbers and symbols.','Stay accurate when switching.','Gate 7, Row B.','Invoice #482: Rs. 1,250 due 05/03.','Meet Dr. Rao at 10:30 (Room 4-C); bring 2 copies & your ID.'],
['Timed practice','Work steadily against the clock.','Do not rush the first line.','Time moves; stay calm.','Set a pace you can hold for the whole minute.','A good typist does not race. An even rhythm, few errors and steady breathing give the best result.'],
['Exam preparation','Combine every skill.','Aim for 90% accuracy before speed.','Ready, steady, type.','The exam lasts 5 minutes and needs 20 WPM.','Before you begin, adjust your chair, place your fingers on the home row, and read the first sentence once.'],
]
export const lessons = raw.map(([title, goal, guide, ...exercises], i) => ({
  id: i + 1, title, goal, guide, exercises,
  level: ['Beginner', 'Basic', 'Intermediate', 'Advanced'][Math.floor(i / 5)],
  minutes: 5 + Math.floor(i / 5) * 3,
}))

export const examPassages = [
'A community garden changes slowly through the year. In the first weeks, volunteers clear stones, turn the soil and mark narrow paths between the beds. Someone brings a box of seeds, while another person repairs the old water tap near the gate. Nothing looks impressive at first. After a month, small green leaves appear, and people who once walked past begin to stop and ask questions. Children learn which plants need shade and which prefer the sun. By harvest time, the garden offers more than vegetables. It gives neighbours a reason to meet, share advice and look after something together.',
'Learning a practical skill rewards patience more than talent. A beginner often notices every mistake and wonders why progress feels so slow. Yet each short session leaves a small trace. The hands remember a movement, the eyes read a little further ahead, and tasks that once needed full attention start to feel natural. It helps to choose a regular time, work in a quiet place and stop before tiredness turns into careless habits. Keeping a simple record also makes change visible. Looking back after several weeks, most learners find that they have travelled much further than they expected.',
]
