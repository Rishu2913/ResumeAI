const fs = require('fs');
const { PDFParse } = require('pdf-parse');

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

module.exports = {
  extractTextFromPDF
};