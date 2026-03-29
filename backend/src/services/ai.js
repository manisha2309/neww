



const OLLAMA_ENDPOINT = process.env.OLLAMA_ENDPOINT || 'http://10.10.10.7:12434';
const OLLAMA_MODEL = 'llama3.1:8b';

// ─── Core AI caller ───────────────────────────────────────────────────────────
async function callAI(prompt, timeoutMs = 120000) {
  console.log(`🤖 Calling Ollama (${OLLAMA_MODEL}), timeout: ${timeoutMs}ms`);
  const response = await fetch(`${OLLAMA_ENDPOINT}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.1,
        top_p: 0.9,
        repeat_penalty: 1.1,
        num_predict: 1500,
      }
    }),
  });

  if (!response.ok) throw new Error(`Ollama HTTP error: ${response.status}`);
  const data = await response.json();
  const text = data.response || '';
  console.log(`✅ Ollama responded (first 200 chars): ${text.substring(0, 200)}`);
  return text;
}

// ─── Robust JSON extractor ────────────────────────────────────────────────────
function extractJSON(text) {
  // Strategy 1: direct parse
  try { return JSON.parse(text.trim()); } catch (_) {}

  // Strategy 2: strip markdown fences then parse
  const stripped = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
  try { return JSON.parse(stripped); } catch (_) {}

  // Strategy 3: extract outermost { ... }
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    try { return JSON.parse(text.substring(start, end + 1)); } catch (_) {}
  }

  // Strategy 4: fix newlines inside string values then parse
  if (start !== -1 && end !== -1 && end > start) {
    try {
      const raw = text.substring(start, end + 1);
      // Replace literal newlines inside JSON string values with a space
      const fixed = raw.replace(/("(?:[^"\\]|\\.)*")/g, (match) =>
        match.replace(/\n/g, ' ').replace(/\r/g, '')
      );
      return JSON.parse(fixed);
    } catch (_) {}
  }

  // Strategy 5: character-by-character depth tracking
  let jsonBuffer = '';
  let depth = 0;
  let inJson = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') { depth++; inJson = true; }
    if (inJson) jsonBuffer += ch;
    if (ch === '}' && inJson) {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(jsonBuffer); } catch (_) { jsonBuffer = ''; inJson = false; }
      }
    }
  }

  throw new Error(`No valid JSON found in AI response. Raw: ${text.substring(0, 400)}`);
}

// ─── 1. Generate interview questions ─────────────────────────────────────────
async function generateJobQuestions(jobTitle, jobDescription, requiredSkills, existingQuestions = []) {
  const trimmedDescription = (jobDescription || '').substring(0, 1200);
  const existingList = existingQuestions.length > 0
    ? `Do NOT repeat these: ${existingQuestions.map(q => `"${q.substring(0, 50)}"`).join(', ')}`
    : '';

  const prompt = `Generate exactly 5 interview questions for a ${jobTitle} role.
Required skills: ${requiredSkills || 'professional skills'}
Job description: ${trimmedDescription}
${existingList}

Mix technical and behavioral questions.
Return ONLY this JSON with no explanation or extra text:
{"questions":[{"question":"question text here","questionType":"TEXT","isRequired":true},{"question":"question text here","questionType":"TEXT","isRequired":true},{"question":"question text here","questionType":"YES_NO","isRequired":true},{"question":"question text here","questionType":"TEXT","isRequired":false},{"question":"question text here","questionType":"TEXT","isRequired":false}]}`;

  try {
    const content = await callAI(prompt, 60000);
    const parsed = extractJSON(content);
    const questions = parsed.questions || [];
    if (questions.length === 0) throw new Error('Empty questions array returned');
    return questions.filter(q =>
      q.question && !existingQuestions.some(eq =>
        eq.toLowerCase().substring(0, 30) === (q.question || '').toLowerCase().substring(0, 30)
      )
    );
  } catch (error) {
    console.error('Question generation failed:', error.message);
    const role = jobTitle || 'this role';
    const skills = requiredSkills || 'relevant technologies';
    return [
      { question: `What specific experience do you have with ${skills}?`, questionType: 'TEXT', isRequired: true },
      { question: `Describe a real project where you applied ${skills.split(',')[0]?.trim() || role} skills.`, questionType: 'TEXT', isRequired: true },
      { question: `Do you have hands-on experience in the ${role} domain?`, questionType: 'YES_NO', isRequired: true },
      { question: `What is the most challenging problem you solved in a ${role} project?`, questionType: 'TEXT', isRequired: false },
      { question: `Why are you interested in this ${role} position?`, questionType: 'TEXT', isRequired: false },
    ];
  }
}

// ─── 2. Score candidate answers ───────────────────────────────────────────────
async function scoreAnswers(jobTitle, jobDescription, questionsAndAnswers) {
  try {
    const finalScores = questionsAndAnswers.map((_, i) => ({
      questionIndex: i,
      score: 0,
      feedback: 'No answer provided — scored 0.'
    }));

    const answered = [];
    questionsAndAnswers.forEach((qa, i) => {
      const ans = (qa.answer || '').trim();
      if (ans && ans.length >= 3) {
        answered.push({ originalIndex: i, question: qa.question, answer: qa.answer });
      }
    });

    console.log(`📊 Answer scoring: ${answered.length} answered / ${questionsAndAnswers.length} total`);

    if (answered.length === 0) {
      return {
        scores: finalScores,
        overallScore: 0,
        summary: 'Candidate did not answer any questions.'
      };
    }

    const qaText = answered.map((qa, i) =>
      `Q${i + 1}: ${qa.question}\nA${i + 1}: ${qa.answer}`
    ).join('\n\n');

    const scoresTemplate = answered.map((_, i) =>
      `{"questionIndex":${i},"score":5,"feedback":"feedback here"}`
    ).join(',');

    const prompt = `You are a strict HR evaluator scoring ${answered.length} interview answers for a ${jobTitle} role.

Job description context: ${(jobDescription || '').substring(0, 400)}

Scoring guide (0-10):
0-2 = Wrong, irrelevant, just "yes/no" with no explanation
3-4 = Very weak, missing key points
5-6 = Partial, lacks depth
7-8 = Good, clear understanding
9-10 = Excellent, specific, detailed, real experience shown

QUESTIONS AND ANSWERS TO SCORE:
${qaText}

Return ONLY this JSON, no explanation, no markdown:
{"scores":[${scoresTemplate}],"summary":"Honest 2-sentence overall candidate assessment."}`;

    const content = await callAI(prompt, 90000);
    const parsed = extractJSON(content);

    (parsed.scores || []).forEach((s, idx) => {
      const originalIndex = answered[idx]?.originalIndex;
      if (originalIndex !== undefined && originalIndex < finalScores.length) {
        const rawScore = parseFloat(s.score);
        finalScores[originalIndex] = {
          questionIndex: originalIndex,
          score: isNaN(rawScore) ? 0 : Math.max(0, Math.min(10, Math.round(rawScore * 10) / 10)),
          feedback: s.feedback || 'No feedback.'
        };
      }
    });

    const totalScore = finalScores.reduce((sum, s) => sum + (s.score || 0), 0);
    const overallScore = Math.round((totalScore / questionsAndAnswers.length) * 10) / 10;

    console.log(`✅ Scoring done: ${overallScore}/10`);

    return { scores: finalScores, overallScore, summary: parsed.summary || 'Assessment complete.' };

  } catch (error) {
    console.error('scoreAnswers failed:', error.message);
    return {
      scores: questionsAndAnswers.map((_, i) => ({
        questionIndex: i, score: 0, feedback: 'Scoring unavailable.'
      })),
      overallScore: 0,
      summary: 'AI scoring unavailable. Manual review required.'
    };
  }
}

// ─── 3. Analyze resume vs JD — admin background queue ────────────────────────
// PURPOSE: Runs AFTER submission in background queue.
// Scores resume against job title + description + required skills.
// Result saved to llmAnalysis.resumeScore, resumeSummary, resumeStrengths, resumeFlag
async function analyzeResume(jobTitle, jobDescription, resumeText) {
  try {
    const jd = (jobDescription || '').substring(0, 700);
    const resume = (resumeText || '').substring(0, 2500);

    if (!resume || resume.length < 50) {
      console.warn('⚠️ analyzeResume: resumeText too short');
      return {
        resumeScore: null,
        summary: 'Resume text was too short to analyze properly.',
        strengths: [],
        flag: 'YELLOW',
      };
    }

    // IMPORTANT: The prompt uses a single-line summary to prevent JSON parse failures.
    // llama3.1:8b tends to put newlines inside summary strings which breaks JSON.parse.
    // We explicitly say "single line, no newlines" and use numbered sentences inline.
    const prompt = `You are an HR evaluator. Score this resume against the job requirements.

JOB TITLE: ${jobTitle}
JOB DESCRIPTION: ${jd}

RESUME:
${resume}

Score guide (be strict, do not default to 6.5):
8-10 = Most required skills present, strong relevant experience, strong match
6-7  = Several skills match, some relevant experience  
4-5  = Few skills match, limited relevant experience
1-3  = Wrong background, very few skills match

Flag: GREEN if score >= 7, YELLOW if score 4.0-6.9, RED if score < 4

IMPORTANT: Write the summary as a SINGLE LINE with no newlines or line breaks inside it.
The summary must cover: 1) education 2) experience years 3) key skills 4) notable projects 5) fit for the role.

Return ONLY valid JSON, nothing else, no markdown, no explanation:
{"resumeScore":7.5,"summary":"Education: X. Experience: Y years. Skills: Z. Projects: A. Overall fit: B.","strengths":["strength 1","strength 2","strength 3"],"flag":"GREEN"}`;

    const content = await callAI(prompt, 120000);

    let result;
    try {
      result = extractJSON(content);
    } catch (parseErr) {
      // Last resort: manually extract fields with regex
      console.warn('⚠️ extractJSON failed, trying regex extraction...');
      const scoreMatch = content.match(/"resumeScore"\s*:\s*([\d.]+)/);
      const flagMatch = content.match(/"flag"\s*:\s*"(GREEN|YELLOW|RED)"/);
      const summaryMatch = content.match(/"summary"\s*:\s*"([^"]{10,500})"/);

      if (!scoreMatch) throw parseErr;

      result = {
        resumeScore: parseFloat(scoreMatch[1]),
        flag: flagMatch?.[1] || 'YELLOW',
        summary: summaryMatch?.[1] || 'Resume evaluated against job requirements.',
        strengths: [],
      };

      // Try to extract strengths array
      const strengthsMatch = content.match(/"strengths"\s*:\s*\[([^\]]+)\]/);
      if (strengthsMatch) {
        const items = strengthsMatch[1].match(/"([^"]+)"/g);
        result.strengths = items ? items.map(s => s.replace(/"/g, '')) : [];
      }
    }

    const rawScore = parseFloat(result.resumeScore);
    const finalScore = isNaN(rawScore) ? 0 : Math.max(0, Math.min(10, Math.round(rawScore * 10) / 10));

    let flag;
    if (finalScore >= 7) flag = 'GREEN';
    else if (finalScore >= 4) flag = 'YELLOW';
    else flag = 'RED';

    console.log(`📄 analyzeResume done: ${jobTitle} → ${finalScore}/10 → ${flag}`);

    return {
      resumeScore: finalScore,
      summary: (result.summary || 'Resume evaluated against job requirements.').replace(/\n/g, ' ').trim(),
      strengths: Array.isArray(result.strengths) ? result.strengths.slice(0, 3) : [],
      flag,
    };

  } catch (error) {
    console.error('analyzeResume failed:', error.message);
    return {
      resumeScore: null,
      summary: 'Resume analysis failed. Manual review required.',
      strengths: [],
      flag: 'YELLOW',
    };
  }
}

// ─── 4. CRI Resume Pre-check — candidate side only ───────────────────────────
// PURPOSE: Quick check at application time using job's scoringCriteria.
// This is SEPARATE from analyzeResume — no summary/pros/cons needed here.
// Returns GREEN / YELLOW / RED with score breakdown shown to candidate.
async function analyzeResumeWithCriteria(job, resumeText) {
  try {
    const resume = (resumeText || '').substring(0, 2500);
    const jobTitle = job.title || 'this role';
    const criteria = job.scoringCriteria || {};

    const jobSkills = (
      job.skills?.map(s => s.skill?.name).filter(Boolean).join(', ') ||
      criteria.skills?.requiredSkills?.join(', ') ||
      ''
    );

    if (!resume || resume.length < 50) {
      return {
        color: 'YELLOW',
        score: null,
        summary: 'Resume could not be read properly. Please check your PDF.',
        strengths: [],
        weaknesses: ['Could not extract text from resume PDF'],
        breakdown: {},
        totalPoints: null,
        maxPoints: null,
        recommendation: 'Make sure your PDF has selectable text (not a scanned image).',
      };
    }

    let scoringInstructions = '';
    let totalPossiblePoints = 0;
// If no criteria configured at all, use simple skill-based scoring
const hasCriteria = criteria && Object.keys(criteria).length > 0 && 
  (criteria.skills?.requiredSkills?.length > 0 || 
   criteria.experience?.enabled || 
   criteria.education?.enabled || 
   criteria.projects?.enabled);

// if (!hasCriteria) {
//   // Fallback: simple skill match scoring
//   const skills = jobSkills || jobTitle;
//   const simplePrompt = `You are an HR screener. Score this resume for a ${jobTitle} role.
// Required skills: ${skills}

// RESUME:
// ${resume}

// Score strictly 0-10 based on skill match and relevant experience.
// GREEN if score >= 7, YELLOW if 4-6.9, RED if < 4.

// Return ONLY this JSON:
// {"finalScore":6.5,"color":"YELLOW","breakdown":{"skills":{"points":20,"reason":"relevant skills found"},"experience":{"points":10,"reason":"experience level"},"education":{"points":5,"reason":"education background"}},"summary":"Brief summary.","strengths":["strength"],"weaknesses":["gap"],"recommendation":"Suggestion."}`;

//   const content = await callAI(simplePrompt, 90000);
//   const result = extractJSON(content);
//   const score = Math.max(0, Math.min(10, parseFloat(result.finalScore) || 0));
//   let color = score >= 7 ? 'GREEN' : score >= 4 ? 'YELLOW' : 'RED';
//   return {
//     color,
//     score: Math.round(score * 10) / 10,
//     totalPoints: result.totalPoints || Math.round(score * 10),
//     maxPoints: 100,
//     breakdown: result.breakdown || {},
//     summary: (result.summary || '').replace(/\n/g, ' ').trim(),
//     strengths: result.strengths || [],
//     weaknesses: result.weaknesses || [],
//     recommendation: result.recommendation || null,
//   };
// }
if (!hasCriteria) {
  const hasGithubG = /github\.com\/\S+/i.test(resume);
  const projectCountG = (resume.match(/\b(project|built|developed|created)\b/gi) || []).length;
  const internshipCountG = (resume.match(/\b(intern|internship)\b/gi) || []).length;
  const hasNITG = /\b(NIT|IIT|BITS)\b/i.test(resume);
  const skillsFoundG = resume.match(/(?:languages?|skills?|frameworks?)[:\s]*([^\n]{10,150})/gi)?.join(' ') || '';

  const generalPrompt = `You are scoring a resume on general quality. Read ONLY the resume below.

RESUME TEXT:
${resume}

FACTS EXTRACTED:
- Skills listed: ${skillsFoundG.length > 10 ? 'YES — ' + skillsFoundG.substring(0, 100) : 'NO skills section found'}
- GitHub links: ${hasGithubG ? 'YES' : 'NO'}
- Project mentions: ${projectCountG}
- Internship mentions: ${internshipCountG}
- NIT/IIT/BITS: ${hasNITG ? 'YES' : 'NO'}

SCORING (100 points total):
- Skills (30 pts): 0 if no skills listed. 10pts for few skills. 20pts for multiple tech skills. 30pts for extensive diverse skills.
- Experience (25 pts): 0 if no internship/job. 10pts per internship (max 2). 25pts for full-time job.
- Education (20 pts): NIT/IIT/BITS=20pts. Top state university=14pts. Tier3 accredited=8pts. Unknown/open=3pts.
- Projects (25 pts): 0 if no projects. 10pts per GitHub/deployed project (max 2). 5pts per original project without GitHub.

STRICT: If resume has no skills/projects/internship → score 0 for that category. Do NOT assume.

Return ONLY this JSON:
{"totalPoints":0,"maxPoints":100,"finalScore":0.0,"color":"RED","breakdown":{"skills":{"points":0,"reason":"reason"},"experience":{"points":0,"reason":"reason"},"education":{"points":0,"reason":"reason"},"projects":{"points":0,"reason":"reason"}},"summary":"one line","strengths":["strength"],"weaknesses":["weakness"],"recommendation":"tip"}`;

  const content = await callAI(generalPrompt, 90000);
  const result = extractJSON(content);

  // Recalculate totalPoints from breakdown to fix AI math errors
  let recalcTotal = 0;
  const breakdown = result.breakdown || {};
  for (const key of Object.keys(breakdown)) {
    const pts = parseFloat(breakdown[key]?.points);
    if (!isNaN(pts)) recalcTotal += pts;
  }
  const finalTotalPoints = recalcTotal > 0 ? recalcTotal : (result.totalPoints || 0);
  const recalcScore = (finalTotalPoints / 100) * 10;
  const score = Math.max(0, Math.min(10, Math.round(recalcScore * 10) / 10));
  const color = score >= 7 ? 'GREEN' : score >= 4 ? 'YELLOW' : 'RED';

  console.log(`🎯 General resume quality: ${color} (${score}/10) | ${finalTotalPoints}/100 pts`);

  return {
    color,
    score,
    totalPoints: finalTotalPoints,
    maxPoints: 100,
    breakdown,
    summary: (result.summary || '').replace(/\n/g, ' ').trim(),
    strengths: Array.isArray(result.strengths) ? result.strengths.slice(0, 3) : [],
    weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses.slice(0, 2) : [],
    recommendation: result.recommendation || null,
  };
}
    if (criteria.skills?.enabled !== false) {
      const reqSkills = criteria.skills?.requiredSkills || [];
      scoringInstructions += `SKILLS (up to 30 points): Award points based on the NUMBER and VARIETY of technical skills clearly listed in the resume. More diverse, relevant tech skills = more points. Do NOT compare to any specific job requirements.\n`;
      totalPossiblePoints += 30;
    }

    if (criteria.experience?.enabled !== false) {
      const minYears = criteria.experience?.minYears || 0;
      const pointsPerYear = criteria.experience?.pointsPerYear || 5;
      const maxPoints = criteria.experience?.maxPoints || 20;
      scoringInstructions += `EXPERIENCE (up to ${maxPoints} points): ${pointsPerYear} points per year of ANY work experience shown in resume. Count internships, part-time, full-time. Do NOT judge relevance to any job. Max ${maxPoints} points.\n`;
      totalPossiblePoints += maxPoints;
    }

    if (criteria.education?.enabled !== false) {
      const t1 = criteria.education?.tier1Colleges?.weight || 15;
      const t2 = criteria.education?.tier2Colleges?.weight || 10;
      const t3 = criteria.education?.tier3Colleges?.weight || 5;
      scoringInstructions += `EDUCATION (up to ${t1} points): Tier1 IIT/NIT/BITS=${t1}pts, Tier2 state universities=${t2}pts, Tier3 accredited=${t3}pts, Other=2pts.\n`;
      totalPossiblePoints += t1;
    }

    if (criteria.projects?.enabled !== false) {
      const githubW = criteria.projects?.githubVerified?.weight || 15;
      const originalW = criteria.projects?.originalProjects?.weight || 10;
      const tutorialP = criteria.projects?.tutorialProjects?.penalty || -5;
      scoringInstructions += `PROJECTS (up to ${githubW + originalW} points): GitHub/deployed=${githubW}pts each (max 2), Original=${originalW}pts, Tutorial clones=${tutorialP}pts penalty.\n`;
      totalPossiblePoints += githubW + originalW;
    }

    if (criteria.certifications?.enabled) {
      const certW = criteria.certifications?.weightPerCert || 5;
      const prefCerts = criteria.certifications?.preferredCerts || [];
      scoringInstructions += `CERTIFICATIONS (up to 20 points): ${certW} points per cert. Preferred: ${prefCerts.length > 0 ? prefCerts.join(', ') : 'any relevant'}.\n`;
      totalPossiblePoints += 20;
    }

    // Step 1: extract facts from resume first (prevents hallucination)
const skillsList = resume.match(/(?:languages?|skills?|frameworks?|tools?|technologies?)[:\s]*([^\n]{10,200})/gi)?.join(' ') || '';
const hasGithub = /github\.com\/\S+/i.test(resume);
const projectCount = (resume.match(/\b(project|built|developed|created)\b/gi) || []).length;
const internshipCount = (resume.match(/\b(intern|internship)\b/gi) || []).length;
const hasNIT = /\b(NIT|IIT|BITS)\b/i.test(resume);
const hasStateUni = /\b(university|college)\b/i.test(resume) && !hasNIT;
const hasChitkara = /chitkara/i.test(resume);

console.log(`📋 Resume facts: skills=${skillsList.length > 0}, github=${hasGithub}, projects=${projectCount}, internships=${internshipCount}, NIT=${hasNIT}`);

const prompt = `You are scoring a resume. Read ONLY the resume below. Do NOT use any outside knowledge.

RESUME TEXT:
${resume}

FACTS I ALREADY EXTRACTED (use these to guide your scoring):
- Skills section found: ${skillsList.length > 10 ? 'YES — ' + skillsList.substring(0, 150) : 'NO or very few skills listed'}
- GitHub links found in resume: ${hasGithub ? 'YES' : 'NO'}
- Project/built/developed mentions: ${projectCount} times
- Internship mentions: ${internshipCount} times
- Top-tier college (NIT/IIT/BITS): ${hasNIT ? 'YES' : 'NO'}
- Chitkara University: ${hasChitkara ? 'YES' : 'NO'}
- Other university/college: ${hasStateUni && !hasChitkara ? 'YES' : 'NO'}

SCORING RULES (total ${totalPossiblePoints} points):
${scoringInstructions}

STRICT RULES:
- If resume has NO skills listed → skills points = 0
- If resume has NO internship/job → experience points = 0  
- If resume has NO projects → projects points = 0
- If resume has NO GitHub links → github points = 0
- Only score what is CLEARLY in the resume text above

Return ONLY this JSON (no markdown, no explanation):
{"totalPoints":0,"maxPoints":${totalPossiblePoints},"finalScore":0.0,"color":"RED","breakdown":{"skills":{"points":0,"reason":"one line reason"},"experience":{"points":0,"reason":"one line reason"},"education":{"points":0,"reason":"one line reason"},"projects":{"points":0,"reason":"one line reason"}},"summary":"one line summary","strengths":["one strength"],"weaknesses":["one weakness"],"recommendation":"one tip"}`;
    const content = await callAI(prompt, 90000);
    const result = extractJSON(content);

// Recalculate totalPoints from breakdown to fix AI math errors
    let recalcTotal = 0;
    const breakdown = result.breakdown || {};
    for (const key of Object.keys(breakdown)) {
      const pts = parseFloat(breakdown[key]?.points);
      if (!isNaN(pts)) recalcTotal += pts;
    }
    const finalTotalPoints = recalcTotal > 0 ? recalcTotal : (result.totalPoints || 0);
    const maxPts = result.maxPoints || totalPossiblePoints || 100;

    // Recalculate score from corrected totalPoints
    const recalcScore = maxPts > 0 ? (finalTotalPoints / maxPts) * 10 : 0;
    const score = Math.max(0, Math.min(10, Math.round(recalcScore * 10) / 10));

    let color = 'RED';
    if (score >= 7) color = 'GREEN';
    else if (score >= 4) color = 'YELLOW';

    console.log(`🎯 CRI check: ${jobTitle} → ${color} (${score}/10) | points: ${finalTotalPoints}/${maxPts}`);

    return {
      color,
      score,
      totalPoints: finalTotalPoints,
      maxPoints: maxPts,
      breakdown,
      summary: (result.summary || 'Resume reviewed.').replace(/\n/g, ' ').trim(),
      strengths: Array.isArray(result.strengths) ? result.strengths.slice(0, 3) : [],
      weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses.slice(0, 2) : [],
      recommendation: result.recommendation || null,
    };

  } catch (error) {
    console.error('CRI analyzeResumeWithCriteria failed:', error.message);
    return {
      color: 'YELLOW',
      score: null,
      summary: 'Resume check unavailable. Admin will review manually after submission.',
      strengths: [],
      weaknesses: [],
      breakdown: {},
      totalPoints: null,
      maxPoints: null,
      recommendation: null,
    };
  }
}

module.exports = { generateJobQuestions, scoreAnswers, analyzeResume, analyzeResumeWithCriteria };