const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');

const extractTextFromPDF = async (filePath) => {
  let parser;

  try {
    const fileBuffer = fs.readFileSync(filePath);

    parser = new PDFParse({
      data: fileBuffer
    });

    const result = await parser.getText();

    return result.text.trim();
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract text from PDF');
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
};

const extractTextFromDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({
      path: filePath
    });

    return result.value.trim();
  } catch (error) {
    console.error('DOCX extraction error:', error);
    throw new Error('Failed to extract text from DOCX');
  }
};

const extractTextFromResume = async (filePath) => {
  const extension = path.extname(filePath).toLowerCase();

  if (extension === '.pdf') {
    return await extractTextFromPDF(filePath);
  }

  if (extension === '.docx') {
    return await extractTextFromDOCX(filePath);
  }

  throw new Error('Unsupported resume file type');
};

module.exports = {
  extractTextFromPDF,
  extractTextFromDOCX,
  extractTextFromResume
};