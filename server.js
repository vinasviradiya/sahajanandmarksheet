import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const dbName = process.env.MONGODB_DB || 'sa27';
const client = new MongoClient(mongoUri);

await client.connect();
const db = client.db(dbName);
const subjects = db.collection('subjects');
const students = db.collection('students');
const goals = db.collection('goal_marksheets');

const standardSubjects = {
  '10': [
    ['Gujarati', 100], ['English', 100], ['Mathematics', 100], ['Science', 100], ['Social Science', 100],
  ],
  '12': [
    ['Gujarati', 100],
    ['English', 100],
    ['Accountancy', 100],
    ['Statistics', 100],
    ['Economics', 100],
    ['Organisation of Commerce & Management', 100],
    ['Secretarial Practice', 100],
  ],
};

if ((await subjects.countDocuments()) === 0) {
  const seed = Object.entries(standardSubjects).flatMap(([standard, entries]) =>
    entries.map(([name, maxMarks], index) => ({
      standard,
      name,
      maxMarks,
      displayOrder: index + 1,
      isActive: true,
    }))
  );
  await subjects.insertMany(seed);
}

await subjects.deleteMany({ standard: { $nin: ['10', '12'] } });

await subjects.bulkWrite(
  standardSubjects['10'].map(([name, maxMarks], index) => ({
    updateOne: {
      filter: { standard: '10', name },
      update: {
        $set: { standard: '10', name, maxMarks, displayOrder: index + 1, isActive: true },
      },
      upsert: true,
    },
  }))
);
await subjects.deleteMany({
  standard: '10',
  name: { $nin: standardSubjects['10'].map(([name]) => name) },
});

const commerce12Names = standardSubjects['12'].map(([name]) => name);
await subjects.bulkWrite(
  standardSubjects['12'].map(([name, maxMarks], index) => ({
    updateOne: {
      filter: { standard: '12', name },
      update: {
        $set: {
          standard: '12',
          name,
          maxMarks,
          displayOrder: index + 1,
          isActive: true,
        },
      },
      upsert: true,
    },
  }))
);
await subjects.deleteMany({
  standard: '12',
  name: { $nin: commerce12Names },
});

app.get('/api/standards', (_req, res) => {
  res.json(['10', '12']);
});

app.get('/api/subjects', async (req, res) => {
  const standard = String(req.query.standard || '');
  if (!standardSubjects[standard]) {
    return res.status(400).json({ error: 'Please select a valid standard.' });
  }
  const items = await subjects
    .find({ standard, isActive: true })
    .sort({ displayOrder: 1 })
    .project({ _id: 0, name: 1, maxMarks: 1, standard: 1 })
    .toArray();
  res.json(items);
});

app.post('/api/student-entry', async (req, res) => {
  const { name, standard, contact, schoolName, tuitionName, city, area, targetPercentage } = req.body;
  if (
    !name?.trim() ||
    !standardSubjects[String(standard)] ||
    !String(contact || '').trim() ||
    !String(schoolName || '').trim() ||
    !String(tuitionName || '').trim() ||
    !String(city || '').trim() ||
    !String(area || '').trim()
  ) {
    return res.status(400).json({
      error: 'Name, standard, contact, school, tuition classes, city and area are required.',
    });
  }
  const percentage = Number(targetPercentage);
  if (!Number.isFinite(percentage) || percentage < 1 || percentage > 100) {
    return res.status(400).json({ error: 'Target percentage must be between 1 and 100.' });
  }

  const subjectItems = await subjects
    .find({ standard: String(standard), isActive: true })
    .sort({ displayOrder: 1 })
    .toArray();
  const totalMaxMarks = subjectItems.reduce((sum, subject) => sum + subject.maxMarks, 0);
  const targetItems = subjectItems.map((subject) => {
    const targetMarks = Math.min(subject.maxMarks, Math.round((subject.maxMarks * percentage) / 100));
    return { subject: subject.name, maxMarks: subject.maxMarks, targetMarks };
  });
  const totalTargetMarks = targetItems.reduce((sum, item) => sum + item.targetMarks, 0);

  const studentResult = await students.insertOne({
    name: name.trim(),
    standard: String(standard),
    contact: String(contact).trim(),
    schoolName: String(schoolName).trim(),
    tuitionName: String(tuitionName).trim(),
    city: String(city).trim(),
    area: String(area).trim(),
    createdAt: new Date(),
  });
  const goalResult = await goals.insertOne({
    studentId: studentResult.insertedId,
    standard: String(standard),
    targetPercentage: percentage,
    schoolName: String(schoolName).trim(),
    tuitionName: String(tuitionName).trim(),
    city: String(city).trim(),
    area: String(area).trim(),
    totalMaxMarks,
    totalTargetMarks,
    items: targetItems,
    createdAt: new Date(),
  });

  res.status(201).json({
    studentId: String(studentResult.insertedId),
    goalId: String(goalResult.insertedId),
    standard: String(standard),
    name: name.trim(),
    contact: String(contact).trim(),
    schoolName: String(schoolName).trim(),
    tuitionName: String(tuitionName).trim(),
    city: String(city).trim(),
    area: String(area).trim(),
    targetPercentage: percentage,
    totalMaxMarks,
    totalTargetMarks,
    items: targetItems,
  });
});

const port = Number(process.env.API_PORT || 3001);
app.listen(port, () => console.log(`MongoDB API running on http://localhost:${port}`));
