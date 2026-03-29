const Groq = require('groq-sdk');

const OLLAMA_ENDPOINT = process.env.OLLAMA_ENDPOINT || 'http://10.10.10.7:12434';
const OLLAMA_MODEL = 'llama3.1:8b';

// Call AI — try Ollama first, fallback to Groq
async function callAI(prompt) {
  try {
    const response = await fetch(`${OLLAMA_ENDPOINT}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false,
        options: { temperature: 0.3 }
      }),
    });

    if (!response.ok) throw new Error('Ollama failed');
    const data = await response.json();
    console.log('✅ Using Ollama for AI');
    return data.response || '';

  } catch (err) {
    console.log('⚠️ Ollama unavailable, using Groq...');
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const response = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 2000,
    });
    console.log('Using Groq as fallback');
    return response.choices[0]?.message?.content || '';
  }
}

// Generate questions for a job using AI
async function generateJobQuestions(jobTitle, jobDescription, requiredSkills, existingQuestions = []) {
  // Trim job description to avoid token limits causing failures
  const trimmedDescription = jobDescription?.substring(0, 1500) || '';
  const existingList = existingQuestions.length > 0
    ? `\nDo NOT ask about: ${existingQuestions.map(q => `"${q.substring(0, 60)}"`).join(', ')}`
    : '';

  const prompt = `Generate 5 interview questions for this job. Return ONLY valid JSON, no other text.

Job: ${jobTitle}
Skills needed: ${requiredSkills}
Description: ${trimmedDescription}
${existingList}

Rules:
- Questions must be specific to the job description above
- Do not repeat or rephrase existing questions listed above
- Mix technical and behavioral questions

Return this exact JSON format:
{"questions":[{"question":"text","questionType":"TEXT","isRequired":true},{"question":"text","questionType":"TEXT","isRequired":true},{"question":"text","questionType":"YES_NO","isRequired":true},{"question":"text","questionType":"TEXT","isRequired":false},{"question":"text","questionType":"TEXT","isRequired":false}]}`;

  try {
    const content = await callAI(prompt);
    
    // Try to extract JSON even if there's extra text
    const jsonMatch = content.match(/\{[\s\S]*"questions"[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    
    const parsed = JSON.parse(jsonMatch[0]);
    const questions = parsed.questions || [];
    
    if (questions.length === 0) throw new Error('Empty questions array');
    
    // Filter out any that are too similar to existing ones
    return questions.filter((q) =>
      !existingQuestions.some(eq =>
        eq.toLowerCase().substring(0, 30) === q.question.toLowerCase().substring(0, 30)
      )
    );

  } catch (error) {
    console.error('AI question generation failed, trying simpler prompt:', error);
    
    // Second attempt with even simpler prompt
    try {
      const simplePrompt = `List 5 interview questions for a ${jobTitle} position that requires: ${requiredSkills || jobTitle}.
${existingList}
Return ONLY this JSON: {"questions":[{"question":"...","questionType":"TEXT","isRequired":true}]}`;

      const content2 = await callAI(simplePrompt);
      const jsonMatch2 = content2.match(/\{[\s\S]*\}/);
      if (jsonMatch2) {
        const parsed2 = JSON.parse(jsonMatch2[0]);
        if (parsed2.questions?.length > 0) return parsed2.questions;
      }
    } catch (err2) {
      console.error('Second attempt also failed:', err2);
    }

    // Last resort fallback — still JD-based but hardcoded structure
    const role = jobTitle || 'this role';
    const skills = requiredSkills || 'relevant technologies';
    return [
      { question: `What specific experience do you have working with ${skills}?`, questionType: 'TEXT', isRequired: true },
      { question: `Describe a project where you used ${skills.split(',')[0] || role} in a real-world scenario.`, questionType: 'TEXT', isRequired: true },
      { question: `Do you have hands-on experience building applications related to ${role}?`, questionType: 'YES_NO', isRequired: true },
      { question: `What challenges have you faced while working on ${role} projects and how did you solve them?`, questionType: 'TEXT', isRequired: false },
      { question: `Why are you specifically interested in the ${role} position at our company?`, questionType: 'TEXT', isRequired: false },
    ].filter(f =>
      !existingQuestions.some(eq =>
        eq.toLowerCase().substring(0, 25) === f.question.toLowerCase().substring(0, 25)
      )
    );
  }
}

// Score candidate answers using AI
async function scoreAnswers(jobTitle, jobDescription, questionsAndAnswers) {
  try {
    const qaText = questionsAndAnswers.map((qa, i) =>
      `Q${i+1}: ${qa.question}\nA${i+1}: ${qa.answer || 'No answer provided'}`
    ).join('\n\n');

    const prompt = `You are an expert HR evaluator. Score this candidate's answers for a ${jobTitle} position.

Job Description: ${jobDescription}

Questions and Answers:
${qaText}

Respond ONLY with valid JSON in this exact format, no other text:
{
  "scores": [
    {"questionIndex": 0, "score": 8, "feedback": "brief feedback"},
    {"questionIndex": 1, "score": 7, "feedback": "brief feedback"},
    {"questionIndex": 2, "score": 9, "feedback": "brief feedback"},
    {"questionIndex": 3, "score": 6, "feedback": "brief feedback"},
    {"questionIndex": 4, "score": 8, "feedback": "brief feedback"}
  ],
  "overallScore": 7.6,
  "summary": "Brief overall assessment of the candidate"
}`;

    const content = await callAI(prompt);
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);

  } catch (error) {
    console.error('AI scoring failed:', error);
    return {
      scores: [],
      overallScore: 5,
      summary: 'AI scoring unavailable. Manual review required.'
    };
  }
}

async function analyzeResume(jobTitle, jobDescription, resumeText) {
  try {
    
const prompt = `You are an expert HR evaluator. Analyze this resume for the ${jobTitle} position.

Job Description: ${jobDescription}

Resume:
${resumeText.substring(0, 3000)}

Respond ONLY with valid JSON, no other text:
{
  "resumeScore": 7.5,
  "summary": "5-6 sentence detailed summary here",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "flag": "GREEN"
}

Rules:
- resumeScore: 0-10 based on fit for the job
- summary: Write EXACTLY 5-6 sentences. Sentence 1: candidate background and education. Sentence 2: total years of experience and most recent role. Sentence 3: key technical skills. Sentence 4: notable projects or achievements. Sentence 5: overall fit for this specific ${jobTitle} role. Do NOT write one sentence.
- strengths: list at least 3 specific strengths
- flag: GREEN (score >= 7), YELLOW (score 4-6), RED (score < 4)`;

    const content = await callAI(prompt);
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    return JSON.parse(jsonMatch[0]);

  } catch (error) {
    console.error('Resume analysis failed:', error);
    return {
      resumeScore: 5,
      summary: 'Resume analysis unavailable. Manual review required.',
      strengths: [],
      flag: 'YELLOW'
    };
  }
}

module.exports = { generateJobQuestions, scoreAnswers, analyzeResume };

//module.exports = { generateJobQuestions, scoreAnswers };