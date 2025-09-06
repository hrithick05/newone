// Bill processing utility for extracting data from images
// This is a mock implementation - in a real app, you'd integrate with OCR services

export interface ProcessedBillData {
  merchantName: string;
  amount: string;
  date: string;
  items?: number;
  category: 'groceries' | 'electronics' | 'clothing' | 'restaurants' | 'online' | 'home' | 'other';
  confidence: number;
}

// Mock OCR processing - in reality, this would call an OCR service
export const processBillImage = async (file: File): Promise<ProcessedBillData> => {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Mock data extraction based on file name or random generation
  const mockMerchants = [
    'Reliance Fresh', 'Spencer\'s', 'More Supermarket', 'D-Mart', 'Metro Cash',
    'Croma Electronics', 'Vijay Sales', 'Reliance Digital', 'Croma',
    'Zara', 'H&M', 'Westside', 'Pantaloons', 'Max',
    'McDonald\'s', 'KFC', 'Pizza Hut', 'Domino\'s', 'Subway',
    'Amazon', 'Flipkart', 'Myntra', 'Nykaa', 'BigBasket',
    'Home Centre', 'IKEA', 'Godrej Interio', 'Pepperfry'
  ];

  const mockCategories: ProcessedBillData['category'][] = [
    'groceries', 'electronics', 'clothing', 'restaurants', 'online', 'home', 'other'
  ];

  // Generate mock data
  const merchantName = mockMerchants[Math.floor(Math.random() * mockMerchants.length)];
  const amount = Math.floor(Math.random() * 10000) + 100;
  const items = Math.floor(Math.random() * 15) + 1;
  const category = mockCategories[Math.floor(Math.random() * mockCategories.length)];
  
  // Generate a recent date
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * 30));
  
  return {
    merchantName,
    amount: `₹${amount.toLocaleString()}`,
    date: date.toISOString().split('T')[0],
    items,
    category,
    confidence: Math.random() * 0.4 + 0.6 // 60-100% confidence
  };
};

// Real OCR integration would look something like this:
/*
export const processBillImageWithOCR = async (file: File): Promise<ProcessedBillData> => {
  try {
    // Convert file to base64
    const base64 = await fileToBase64(file);
    
    // Call OCR service (e.g., Google Vision API, Tesseract.js, etc.)
    const ocrResult = await callOCRService(base64);
    
    // Parse the OCR result to extract bill data
    const extractedData = parseOCRResult(ocrResult);
    
    return {
      merchantName: extractedData.merchant || 'Unknown Merchant',
      amount: extractedData.amount || '₹0',
      date: extractedData.date || new Date().toISOString().split('T')[0],
      items: extractedData.items || 1,
      category: categorizeBill(extractedData),
      confidence: extractedData.confidence || 0.5
    };
  } catch (error) {
    console.error('OCR processing failed:', error);
    throw new Error('Failed to process bill image');
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

const callOCRService = async (base64Image: string) => {
  // Implementation would depend on the OCR service chosen
  // Example with Google Vision API:
  const response = await fetch('/api/ocr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image })
  });
  return response.json();
};

const parseOCRResult = (ocrResult: any) => {
  // Parse OCR result to extract relevant information
  // This would be specific to the OCR service and bill format
  const text = ocrResult.text || '';
  
  // Extract merchant name (usually at the top)
  const merchantMatch = text.match(/([A-Z][A-Za-z\s&]+)/);
  const merchant = merchantMatch ? merchantMatch[1].trim() : 'Unknown';
  
  // Extract amount (look for currency patterns)
  const amountMatch = text.match(/₹?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/);
  const amount = amountMatch ? `₹${amountMatch[1]}` : '₹0';
  
  // Extract date
  const dateMatch = text.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
  const date = dateMatch ? formatDate(dateMatch[1]) : new Date().toISOString().split('T')[0];
  
  // Extract item count (count lines that look like items)
  const itemLines = text.split('\n').filter(line => 
    line.match(/^\d+\s+[A-Za-z]/) || line.match(/^\s*[A-Za-z].*\d+$/)
  );
  const items = itemLines.length || 1;
  
  return {
    merchant,
    amount,
    date,
    items,
    confidence: ocrResult.confidence || 0.5
  };
};

const categorizeBill = (data: any): ProcessedBillData['category'] => {
  const merchant = data.merchant.toLowerCase();
  const text = data.text?.toLowerCase() || '';
  
  if (merchant.includes('fresh') || merchant.includes('supermarket') || 
      merchant.includes('grocery') || text.includes('grocery')) {
    return 'groceries';
  }
  if (merchant.includes('electronics') || merchant.includes('digital') || 
      merchant.includes('croma') || text.includes('electronic')) {
    return 'electronics';
  }
  if (merchant.includes('zara') || merchant.includes('h&m') || 
      merchant.includes('clothing') || text.includes('clothing')) {
    return 'clothing';
  }
  if (merchant.includes('restaurant') || merchant.includes('food') || 
      text.includes('restaurant') || text.includes('food')) {
    return 'restaurants';
  }
  if (merchant.includes('amazon') || merchant.includes('flipkart') || 
      merchant.includes('online') || text.includes('online')) {
    return 'online';
  }
  if (merchant.includes('home') || merchant.includes('furniture') || 
      text.includes('home') || text.includes('furniture')) {
    return 'home';
  }
  
  return 'other';
};

const formatDate = (dateStr: string): string => {
  // Convert various date formats to YYYY-MM-DD
  const parts = dateStr.split(/[\/\-]/);
  if (parts.length === 3) {
    const [day, month, year] = parts;
    const fullYear = year.length === 2 ? `20${year}` : year;
    return `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return new Date().toISOString().split('T')[0];
};
*/


