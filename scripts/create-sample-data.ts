import ExcelJS from 'exceljs';
import path from 'path';

async function createSampleExcel() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Students');

  sheet.columns = [
    { header: 'Reg No', key: 'regNo', width: 15 },
    { header: 'Name', key: 'name', width: 25 },
    { header: 'Department', key: 'department', width: 20 },
    { header: 'Gender', key: 'gender', width: 10 },
    { header: 'Date Of Birth', key: 'dob', width: 15 },
    { header: 'Student Number', key: 'studentNumber', width: 18 },
    { header: 'College Mail', key: 'collegeMail', width: 30 },
    { header: 'Personal Mail', key: 'personalMail', width: 30 },
    { header: 'Father Name', key: 'fatherName', width: 25 },
    { header: 'Parent Number', key: 'parentNumber', width: 15 },
    { header: '10 Percentage', key: 'tenPct', width: 15 },
    { header: '12 Percentage', key: 'twelvePct', width: 15 },
    { header: 'Semester 1 GPA', key: 'sem1', width: 15 },
    { header: 'Semester 2 GPA', key: 'sem2', width: 15 },
    { header: 'Semester 3 GPA', key: 'sem3', width: 15 },
    { header: 'Semester 4 GPA', key: 'sem4', width: 15 },
    { header: 'Semester 5 GPA', key: 'sem5', width: 15 },
    { header: 'Semester 6 GPA', key: 'sem6', width: 15 },
    { header: 'Semester 7 GPA', key: 'sem7', width: 15 },
    { header: 'History Of Arrear', key: 'histArrear', width: 18 },
    { header: 'Current Arrear', key: 'curArrear', width: 15 },
    { header: 'Total Arrear', key: 'totalArrear', width: 13 },
    { header: 'Placed', key: 'placed', width: 10 },
    { header: 'Remarks', key: 'remarks', width: 25 },
  ];

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Information Technology', 'Electrical', 'Biomedical'];
  const genders = ['Male', 'Female'];
  const placements = ['Yes', 'No', 'TCS', 'Infosys', 'Wipro', ''];

  const students = [];
  for (let i = 1; i <= 120; i++) {
    const regNo = `${2024}${String(i).padStart(4, '0')}`;
    const dept = departments[i % departments.length];
    const gender = genders[i % 2];
    const year = 2002 + Math.floor(Math.random() * 4);
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const dob = `${day}/${month}/${year}`;

    const gpas = Array.from({ length: 7 }, () => {
      if (Math.random() > 0.15) return parseFloat((6 + Math.random() * 4).toFixed(2));
      return 0;
    });

    const histArrear = Math.floor(Math.random() * 5);
    const curArrear = Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0;

    students.push({
      regNo,
      name: `Student ${i}`,
      department: dept,
      gender,
      dob,
      studentNumber: `STU${String(i).padStart(5, '0')}`,
      collegeMail: `${regNo.toLowerCase()}@college.edu`,
      personalMail: `student${i}@gmail.com`,
      fatherName: `Father ${i}`,
      parentNumber: `98765${String(i).padStart(5, '0')}`,
      tenPct: parseFloat((60 + Math.random() * 40).toFixed(1)),
      twelvePct: parseFloat((50 + Math.random() * 50).toFixed(1)),
      sem1: gpas[0],
      sem2: gpas[1],
      sem3: gpas[2],
      sem4: gpas[3],
      sem5: gpas[4],
      sem6: gpas[5],
      sem7: gpas[6],
      histArrear,
      curArrear,
      totalArrear: histArrear + curArrear,
      placed: placements[Math.floor(Math.random() * placements.length)],
      remarks: i % 10 === 0 ? 'Needs attention' : '',
    });
  }

  students.push({
    regNo: '9999999',
    name: '',
    department: 'Computer Science',
    gender: 'Male',
    dob: 'invalid-date',
    studentNumber: 'STU99999',
    collegeMail: 'invalid-email',
    personalMail: 'good@email.com',
    fatherName: 'Test Father',
    parentNumber: '123',
    tenPct: 150,
    twelvePct: -5,
    sem1: 15,
    sem2: 8.5,
    sem3: 7.2,
    sem4: 9.1,
    sem5: 6.8,
    sem6: 8.0,
    sem7: 7.5,
    histArrear: -1,
    curArrear: 0,
    totalArrear: -1,
    placed: 'Yes',
    remarks: 'Test error row',
  });

  for (const s of students) {
    sheet.addRow(s);
  }

  const filePath = path.join('/home/z/my-project/download', 'sample_students.xlsx');
  await workbook.xlsx.writeFile(filePath);
  console.log(`Created sample file with ${students.length} records at ${filePath}`);
}

createSampleExcel().catch(console.error);