const bcrypt = require('bcryptjs');
const { db, initDatabase, saveDb } = require('./database');

const hash = bcrypt.hashSync('password123', 10);

const firstNamesMale = [
  'Brian','Kevin','Dennis','Elvis','Frank','Gary','Henry','Ian','James','Kevin',
  'Leonard','Martin','Nicholas','Oscar','Patrick','Raymond','Samuel','Timothy','Victor','Wesley',
  'Anthony','Benson','Collins','Dennis','Edwin','Felix','George','Harrison','Isaac','Jeffrey',
  'Kenneth','Lawrence','Michael','Nelson','Oliver','Peter','Richard','Stephen','Thomas','Urbanus',
  'Vincent','William','Xavier','Yusuf','Zablon','Arnold','Benjamin','Caleb','Daniel','Elijah',
  'Faithful','Gideon','Hezron','Irving','Jeremiah'
];

const firstNamesFemale = [
  'Grace','Faith','Joy','Mercy','Peace','Gladys','Janet','Lilian','Mary','Rose',
  'Agnes','Beatrice','Catherine','Diana','Evelyn','Fridah','Hannah','Irene','Jane','Karen',
  'Linda','Maureen','Nancy','Olive','Priscilla','Quinta','Ruth','Sarah','Teresa','Violet',
  'Winnie','Yvonne','Zawadi','Amina','Brenda','Charity','Dorcas','Esther','Florence','Goreth',
  'Happiness','Ivy','Josephine','Kelly','Lydia','Millicent','Nelly','Peninah','Sharon','Teresia',
  'Veronica','Winny','Abigael','Caroline','Diana'
];

const lastNames = [
  'Onyancha','Mogaka','Ogada','Nyakundi','Mochama','Omari','Ombui','Siro','Masese','Kenara',
  'Momanyi','Ogutu','Onwonga','Ocharo','Nyaboke','Mogire','Araka','Owino','Ojwang','Okeyo',
  'Nyambura','Wanjiku','Muthoni','Njoroge','Kamau','Wairimu','Mwangi','Njuguna','Gichuru','Kariuki',
  'Odhiambo','Otieno','Owusu','Achieng','Akinyi','Anyango','Atieno','Awino','Benta','Boke',
  'Chebet','Chelagat','Cherono','Chesang','Chebet','Jepkoech','Jepkirui','Jeprotich','Korir','Koech',
  'Lagat','Maina','Masinde','Mideva','Misoi','Mogaka','Moraa','Mukhwana','Munyao','Mwai',
  'Nekesa','Nyangau','Nyaramba','Nyabaro','Obara','Ogechi','Opondo','Osano','Ouma','Owino',
  'Rono','Saitoti','Samoei','Sigei','Simiyu','Tarus','Tum','Wafula','Wasonga','Wekesa',
  'Yator','Zawadi','Kipchumba','Kibet','Ngeno','Rotich','Sambu','Serem','Kiprop','Bett',
  'Kiptoo','Chumba','Kosgei','Kipkoech','Langat','Ngetich','Rono','Chirchir','Kemboi','Bii'
];

const towns = [
  'Nyamache','Kisii Town','Ogembo','Suneka','Keroka','Bomet','Narok','Kilgoris',
  'Etago','Riana','Itibo','Bosansa','Nyankongo','Kembere','Igare','Omogwa',
  'Mogonge','Bosansa','Rogoro','Ibara','Kegati','Sonusa','Enchoro','Motire'
];

const roads = [
  'Nyamache-Kisii Road','Kilgoris Road','Ogembo Road','Suneka Highway',
  'Main Street','Market Road','Hospital Road','School Road','Commerce Avenue',
  'Residential Lane','Garden Estate','Highview Estate','New Area','Old Town'
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function padNum(n, size) { let s = String(n); while (s.length < size) s = '0' + s; return s; }

async function seed() {
  await initDatabase();
  console.log('🌱 Seeding Ongwae Academy database with 405 students...');

  // Clear existing data
  db.exec(`
    DELETE FROM entry_logs; DELETE FROM bus_assignments; DELETE FROM bus_routes;
    DELETE FROM exam_results; DELETE FROM exams; DELETE FROM attendance;
    DELETE FROM messages; DELETE FROM notifications; DELETE FROM fees;
    DELETE FROM students; DELETE FROM teachers; DELETE FROM classes; DELETE FROM subjects;
    DELETE FROM users;
  `);

  // ---- USERS ----
  const insertUser = db.prepare('INSERT INTO users (username, password, role, full_name, email, phone) VALUES (?, ?, ?, ?, ?, ?)');
  const userData = [
    ['admin', hash, 'admin', 'James Mogaka', 'admin@ongwaeacademy.ac.ke', '+254746408500'],
    ['teacher1', hash, 'teacher', 'Mrs. Grace Nyambura', 'grace@ongwaeacademy.ac.ke', '+254746408501'],
    ['teacher2', hash, 'teacher', 'Mr. Kevin Onyancha', 'kevin@ongwaeacademy.ac.ke', '+254746408502'],
    ['teacher3', hash, 'teacher', 'Mrs. Faith Wanjiku', 'faith@ongwaeacademy.ac.ke', '+254746408503'],
    ['teacher4', hash, 'teacher', 'Mr. Dennis Mogaka', 'dennis@ongwaeacademy.ac.ke', '+254746408504'],
    ['teacher5', hash, 'teacher', 'Mr. Brian Otieno', 'brian@ongwaeacademy.ac.ke', '+254746408505'],
    ['teacher6', hash, 'teacher', 'Mrs. Janet Akinyi', 'janet@ongwaeacademy.ac.ke', '+254746408506'],
    ['teacher7', hash, 'teacher', 'Mr. Elvis Njoroge', 'elvis@ongwaeacademy.ac.ke', '+254746408507'],
    ['teacher8', hash, 'teacher', 'Mrs. Gladys Chebet', 'gladys@ongwaeacademy.ac.ke', '+254746408508'],
    ['teacher9', hash, 'teacher', 'Mr. Martin Kiprop', 'martin@ongwaeacademy.ac.ke', '+254746408509'],
    ['parent1', hash, 'parent', 'Mr. Joseph Onyancha', 'joseph.onyancha@gmail.com', '+254712345601'],
    ['parent2', hash, 'parent', 'Mrs. Mary Mwangi', 'mary.mwangi@gmail.com', '+254712345602'],
    ['parent3', hash, 'parent', 'Mr. Peter Kamau', 'peter.kamau@gmail.com', '+254712345603'],
    ['parent4', hash, 'parent', 'Mrs. Rose Otieno', 'rose.otieno@gmail.com', '+254712345604'],
    ['parent5', hash, 'parent', 'Mr. Stephen Momanyi', 'stephen.momanyi@gmail.com', '+254712345605'],
    ['parent6', hash, 'parent', 'Mrs. Agnes Wairimu', 'agnes.wairimu@gmail.com', '+254712345606'],
    ['parent7', hash, 'parent', 'Mr. Harrison Odhiambo', 'harrison.odhiambo@gmail.com', '+254712345607'],
    ['parent8', hash, 'parent', 'Mrs. Beatrice Kariuki', 'beatrice.kariuki@gmail.com', '+254712345608'],
    ['parent9', hash, 'parent', 'Mr. Nelson Maina', 'nelson.maina@gmail.com', '+254712345609'],
    ['parent10', hash, 'parent', 'Mrs. Lilian Achieng', 'lilian.achieng@gmail.com', '+254712345610'],
  ];
  userData.forEach(u => insertUser.run(...u));
  saveDb();

  // ---- TEACHERS ----
  const insertTeacher = db.prepare('INSERT INTO teachers (user_id, employee_id, first_name, last_name, subject, phone, email, qualification, join_date, salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const teacherData = [
    [2,'TCH001','Grace','Nyambura','Mathematics','+254746408501','grace@ongwaeacademy.ac.ke','B.Ed Mathematics','2019-01-10',65000],
    [3,'TCH002','Kevin','Onyancha','English','+254746408502','kevin@ongwaeacademy.ac.ke','B.A English','2018-09-01',62000],
    [4,'TCH003','Faith','Wanjiku','Kiswahili','+254746408503','faith@ongwaeacademy.ac.ke','B.A Kiswahili','2020-03-15',60000],
    [5,'TCH004','Dennis','Mogaka','Science & Technology','+254746408504','dennis@ongwaeacademy.ac.ke','B.Sc Biology','2021-01-05',62000],
    [6,'TCH005','Brian','Otieno','Social Studies','+254746408505','brian@ongwaeacademy.ac.ke','B.Ed History','2020-06-20',58000],
    [7,'TCH006','Janet','Akinyi','Creative Arts','+254746408506','janet@ongwaeacademy.ac.ke','B.Ed Arts','2022-01-10',55000],
    [8,'TCH007','Elvis','Njoroge','Physical & Health Education','+254746408507','elvis@ongwaeacademy.ac.ke','B.Sc PE','2021-09-01',55000],
    [9,'TCH008','Gladys','Chebet','Home Science','+254746408508','gladys@ongwaeacademy.ac.ke','B.Sc Home Science','2023-01-10',52000],
    [10,'TCH009','Martin','Kiprop','Agriculture','+254746408509','martin@ongwaeacademy.ac.ke','B.Sc Agriculture','2022-06-01',54000],
  ];
  teacherData.forEach(t => insertTeacher.run(...t));
  saveDb();

  // ---- CLASSES ----
  const insertClass = db.prepare('INSERT INTO classes (name, section, teacher_id, capacity) VALUES (?, ?, ?, ?)');
  for (let g = 1; g <= 9; g++) {
    insertClass.run(`Grade ${g}`, 'A', (g % 9) + 1, 45);
  }
  saveDb();

  // ---- STUDENTS (45 per grade = 405 total) ----
  const insertStudent = db.prepare(
    'INSERT INTO students (admission_no, first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service, bus_route) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const routes = ['Nyamache Town', 'Kisii Highway', 'Ogembo Road', 'Suneka Route', 'Keroka Road', 'Bomet Road'];
  const usedNames = new Set();
  let studentCount = 0;
  let parentIdx = 11; // parent users start at index 11

  for (let grade = 1; grade <= 9; grade++) {
    const className = `Grade ${grade}`;
    const yearOfBirth = 2017 - grade + 1;
    const months = ['01','02','03','04','05','06','07','08','09','10','11','12'];

    for (let i = 1; i <= 45; i++) {
      let fn, ln, fullName;
      do {
        fn = Math.random() > 0.48 ? pick(firstNamesMale) : pick(firstNamesFemale);
        ln = pick(lastNames);
        fullName = fn + ln;
      } while (usedNames.has(fullName));
      usedNames.add(fullName);

      const gender = firstNamesMale.includes(fn) ? 'male' : 'female';
      const day = padNum(Math.floor(Math.random() * 28) + 1, 2);
      const month = pick(months);
      const dob = `${yearOfBirth}-${month}-${day}`;
      const admNo = `ONG/2025/${padNum(studentCount + 1, 3)}`;
      const town = pick(towns);
      const road = pick(roads);
      const address = `${Math.floor(Math.random() * 200) + 1} ${road}, ${town}`;
      const pName = gender === 'male' ? `${pick(['Mr.','Mrs.'])} ${pick(firstNamesMale)} ${ln}` : `${pick(['Mr.','Mrs.'])} ${pick(firstNamesFemale)} ${ln}`;
      const pPhone = `+2547${padNum(Math.floor(Math.random() * 90000000) + 10000000, 8)}`;
      const pEmail = `${ln.toLowerCase()}.${fn.toLowerCase()}@gmail.com`;
      const bus = Math.random() > 0.3 ? 1 : 0;
      const busRoute = bus ? pick(routes) : null;

      insertStudent.run(admNo, fn, ln, dob, gender, className, 'A', pName, pPhone, pEmail, address, bus, busRoute);
      studentCount++;
    }
  }
  saveDb();

  // ---- FEES ----
  const insertFee = db.prepare(
    'INSERT INTO fees (student_id, fee_type, amount, paid_amount, due_date, term, academic_year, status, payment_date, payment_method, receipt_no) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const feeTypes = [
    { type: 'School Fees', amounts: { 1: 12000, 2: 12000, 3: 12500, 4: 12500, 5: 13000, 6: 13500, 7: 14000, 8: 14500, 9: 15000 } },
    { type: 'Activity Fee', amounts: { 1: 3000, 2: 3000, 3: 3000, 4: 3500, 5: 3500, 6: 4000, 7: 4000, 8: 4500, 9: 4500 } },
    { type: 'Caution Money', amounts: { 1: 2000, 2: 2000, 3: 2000, 4: 2000, 5: 2000, 6: 2000, 7: 2000, 8: 2000, 9: 2000 } },
  ];
  const payMethods = ['M-Pesa','Cash','Bank Transfer','Cheque'];

  const allStudents = db.prepare('SELECT id, class_name FROM students').all();
  allStudents.forEach(s => {
    const gradeNum = parseInt(s.class_name.replace('Grade ', ''));
    feeTypes.forEach(ft => {
      const amount = ft.amounts[gradeNum] || 12000;
      const paidPct = Math.random();
      let paidAmount, status;
      if (paidPct > 0.6) { paidAmount = amount; status = 'paid'; }
      else if (paidPct > 0.25) { paidAmount = Math.floor(amount * (0.3 + Math.random() * 0.5)); status = 'partial'; }
      else { paidAmount = 0; status = 'unpaid'; }
      const payDate = status === 'paid' ? `2025-${padNum(Math.floor(Math.random()*3)+10,2)}-${padNum(Math.floor(Math.random()*28)+1,2)}` : null;
      const method = status === 'paid' ? pick(payMethods) : null;
      const receipt = status === 'paid' ? `RCP-${padNum(Math.floor(Math.random()*9999)+1,4)}` : null;
      insertFee.run(s.id, ft.type, amount, paidAmount, '2025-10-15', 'First Term', '2025/2026', status, payDate, method, receipt);
    });
  });
  saveDb();

  // ---- EXAMS ----
  const insertExam = db.prepare(
    'INSERT INTO exams (name, subject, class_name, date, total_marks, pass_marks, term, academic_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const subjects = ['Mathematics','English','Kiswahili','Science & Technology','Social Studies','Creative Arts','Physical & Health Education'];
  for (let grade = 1; grade <= 9; grade++) {
    subjects.forEach(subj => {
      insertExam.run(`End of Term 1 - ${subj}`, subj, `Grade ${grade}`, `2025-11-${padNum(10 + grade, 2)}`, 100, 40, 'First Term', '2025/2026');
    });
  }
  saveDb();

  // ---- EXAM RESULTS (sample for first grade) ----
  const insertResult = db.prepare('INSERT OR REPLACE INTO exam_results (exam_id, student_id, marks_obtained, grade, remarks) VALUES (?, ?, ?, ?, ?)');
  const exams = db.prepare('SELECT id, class_name, total_marks FROM exams WHERE class_name = ?').all('Grade 1');
  const grade1Students = db.prepare('SELECT id FROM students WHERE class_name = ? LIMIT 15').all('Grade 1');
  exams.forEach(exam => {
    grade1Students.forEach(s => {
      const marks = Math.floor(Math.random() * 60) + 35;
      let grade = 'F';
      const pct = (marks / exam.total_marks) * 100;
      if (pct >= 90) grade = 'A';
      else if (pct >= 80) grade = 'B+';
      else if (pct >= 70) grade = 'B';
      else if (pct >= 60) grade = 'C+';
      else if (pct >= 50) grade = 'C';
      else if (pct >= 40) grade = 'D+';
      else if (pct >= 30) grade = 'D';
      insertResult.run(exam.id, s.id, marks, grade, null);
    });
  });
  saveDb();

  // ---- ATTENDANCE (today) ----
  const today = new Date().toISOString().split('T')[0];
  const insertAttendance = db.prepare("INSERT OR REPLACE INTO attendance (student_id, date, status, remarks) VALUES (?, ?, ?, ?)");
  allStudents.slice(0, 90).forEach(s => {
    const r = Math.random();
    const status = r > 0.85 ? 'absent' : r > 0.8 ? 'late' : r > 0.78 ? 'excused' : 'present';
    const remark = status === 'late' ? 'Arrived late' : status === 'excused' ? 'Medical note' : null;
    insertAttendance.run(s.id, today, status, remark);
  });
  saveDb();

  // ---- BUS ROUTES ----
  const insertRoute = db.prepare(
    'INSERT INTO bus_routes (route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const busRoutes = [
    ['Nyamache Town Route','KBA 100A','Mr. Suleiman Mokaya','+254722100001','06:00','16:30','Nyamache Town -> Market -> School',45],
    ['Kisii Highway Route','KBA 100B','Mr. Bernard Momanyi','+254722100002','05:45','16:45','Kisii Town -> Suneka -> School',45],
    ['Ogembo Road Route','KBA 100C','Mr. Charles Nyakundi','+254722100003','05:30','17:00','Ogembo -> Etago -> School',40],
    ['Keroka Route','KBA 100D','Mr. Anthony Mogaka','+254722100004','05:15','17:15','Keroka -> Riana -> School',40],
    ['Bomet Road Route','KBA 100E','Mr. Daniel Kiprotich','+254722100005','05:00','17:30','Bomet -> Narok Road -> School',35],
  ];
  busRoutes.forEach(r => insertRoute.run(...r));
  saveDb();

  // ---- BUS ASSIGNMENTS ----
  const insertBus = db.prepare('INSERT INTO bus_assignments (student_id, route_id, pickup_point) VALUES (?, ?, ?)');
  const busStudents = db.prepare('SELECT id, address FROM students WHERE bus_service = 1').all();
  busStudents.forEach((s, idx) => {
    const routeId = (idx % 5) + 1;
    const point = pick(towns);
    insertBus.run(s.id, routeId, point);
  });
  saveDb();

  // ---- NOTIFICATIONS ----
  const insertNotif = db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)');
  const notifs = [
    [null, '🏫 Welcome to New Term', 'Welcome to First Term 2025/2026 at Ongwae Academy, Nyamache!', 'info'],
    [null, '💰 Fee Payment Reminder', 'School fees are due by 15th October 2025. Pay via M-Pesa (Paybill 123456) or at the school office.', 'warning'],
    [null, '🚌 Bus Schedule Update', 'Bus pickup times updated. Check your child\'s route for new schedule.', 'info'],
    [1, '📊 Exam Results', 'End of Term 1 results are now available. Check the exams section.', 'success'],
    [null, '🔒 Security Notice', 'All visitors must present ID at the gate. Student safety is our priority.', 'warning'],
    [null, '📱 WhatsApp Group', 'Join our parent WhatsApp group: +2547464085xx', 'info'],
    [null, '🏫 Ongwae Academy', 'PO BOX 1480-402000 Nyamache, Kisii County | Email: ongwaeacademy@ac.ke', 'info'],
  ];
  notifs.forEach(n => insertNotif.run(...n));
  saveDb();

  // ---- ENTRY LOGS (today) ----
  const insertEntry = db.prepare("INSERT INTO entry_logs (student_id, entry_type, time, date, notified_parent, logged_by) VALUES (?, ?, ?, ?, 1, 'Security Guard')");
  const entryStudents = db.prepare('SELECT id FROM students ORDER BY RANDOM() LIMIT 30').all();
  entryStudents.forEach((s, idx) => {
    const h = 6 + Math.floor(idx / 8);
    const m = Math.floor(Math.random() * 59);
    insertEntry.run(s.id, 'entry', `${padNum(h,2)}:${padNum(m,2)}`, today);
  });
  saveDb();

  console.log('✅ Database seeded with 405 students across Grade 1-9!');
  console.log('📋 Demo accounts:');
  console.log('   Admin:   admin / password123');
  console.log('   Teacher: teacher1 / password123');
  console.log('   Parent:  parent1 / password123');
  console.log('   Student: student1 / password123');
  console.log(`📊 Total students: ${studentCount}`);
}

seed().catch(err => { console.error(err); process.exit(1); });
