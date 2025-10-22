import pdf2json from 'pdf2json';
import { createWorker } from 'tesseract.js';
import path from 'path';

// Initialize PDF parser
const pdfParser = new pdf2json();

// Initialize OCR worker
const worker = await createWorker();

const extractTextFromPDF = async (filePath) => {
  return new Promise((resolve, reject) => {
    pdfParser.loadPDF(filePath);
    
    pdfParser.on('pdfParser_dataReady', (pdfData) => {
      const text = pdfData.formImage.Pages
        .map(page => page.Texts.map(text => decodeURIComponent(text.R[0].T)).join(' '))
        .join('\n');
      resolve(text);
    });

    pdfParser.on('pdfParser_dataError', error => reject(error));
  });
};

const extractEntities = (text) => {
  const entities = {
    email: [],
    phone: [],
    education: [],
    experience: [],
    skills: []
  };

  // Extract email addresses
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  entities.email = text.match(emailRegex) || [];

  // Extract phone numbers
  const phoneRegex = /(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/g;
  entities.phone = text.match(phoneRegex) || [];

  // Extract education (common degrees and institutions)
  const educationRegex = /(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|B\.?A|M\.?A|Ph\.?D|MBA|BBA|MCA|BCA)/g;
  const eduMatches = text.match(educationRegex) || [];
  entities.education = [...new Set(eduMatches)];

  // Extract years of experience
  const expRegex = /(\d+)\s*(years?|yrs?)\s*(of)?\s*experience/gi;
  let match;
  while ((match = expRegex.exec(text)) !== null) {
    entities.experience.push({
      years: parseInt(match[1]),
      context: text.substr(Math.max(0, match.index - 50), 100)
    });
  }

  // Extract technical skills (common programming languages, tools, frameworks)
  const skillsRegex = /(JavaScript|Python|Java|C\+\+|Ruby|PHP|SQL|React|Angular|Vue|Node\.js|Express|Django|Spring|Docker|Kubernetes|AWS|Azure|Git|HTML|CSS|TypeScript)/gi;
  const skillMatches = text.match(skillsRegex) || [];
  entities.skills = [...new Set(skillMatches.map(skill => skill.toLowerCase()))];

  return entities;
};

export const parse = async (filePath) => {
  try {
    let text;
    const fileExt = path.extname(filePath).toLowerCase();

    if (fileExt === '.pdf') {
      text = await extractTextFromPDF(filePath);
    } else if (fileExt === '.docx') {
      // For DOCX files, we'll use OCR as a fallback
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      const { data: { text: ocrText } } = await worker.recognize(filePath);
      text = ocrText;
    } else {
      throw new Error('Unsupported file format');
    }

    // Extract entities from text
    const entities = extractEntities(text);

    // Add the raw text for potential future use
    entities.rawText = text;

    return entities;
  } catch (error) {
    console.error('Resume parsing error:', error);
    throw error;
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
};