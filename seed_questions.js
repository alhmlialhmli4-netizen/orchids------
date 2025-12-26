
const questions = [
  {
    text: "ما هي قيمة (س) في المعادلة: ٢س + ٤ = ١٠؟",
    subject: "math",
    type: "multiple-choice",
    level: "الصف الأول الثانوي",
    term: "first",
    topic: "الجبر",
    options: ["٢", "٣", "٤", "٥"],
    correctAnswer: "٣"
  },
  {
    text: "ما هي وحدة قياس القوة في النظام الدولي؟",
    subject: "physics",
    type: "multiple-choice",
    level: "الصف الأول الثانوي",
    term: "first",
    topic: "الميكانيكا",
    options: ["جول", "واط", "نيوتن", "باسكال"],
    correctAnswer: "نيوتن"
  },
  {
    text: "أي من التالي يعتبر 'مصنع الطاقة' في الخلية؟",
    subject: "biology",
    type: "multiple-choice",
    level: "الصف الأول الثانوي",
    term: "first",
    topic: "الخلية",
    options: ["النواة", "الميتوكوندريا", "الفجوة العصارية", "جهاز جولجي"],
    correctAnswer: "الميتوكوندريا"
  },
  {
    text: "مجموع زوايا المثلث الداخلة تساوي:",
    subject: "math",
    type: "multiple-choice",
    level: "الصف الأول الثانوي",
    term: "first",
    topic: "الهندسة",
    options: ["٩٠ درجة", "١٨٠ درجة", "٢٧٠ درجة", "٣٦٠ درجة"],
    correctAnswer: "١٨٠ درجة"
  },
  {
    text: "ما هو الرمز الكيميائي للماء؟",
    subject: "physics",
    type: "multiple-choice",
    level: "الصف الأول الثانوي",
    term: "first",
    topic: "الكيمياء الفيزيائية",
    options: ["CO2", "H2O", "O2", "NaCl"],
    correctAnswer: "H2O"
  }
];

async function seed() {
  for (const q of questions) {
    try {
      const res = await fetch("http://localhost:3000/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(q)
      });
      const data = await res.json();
      console.log("Added:", data.text);
    } catch (err) {
      console.error("Error adding:", q.text, err);
    }
  }
}

seed();
