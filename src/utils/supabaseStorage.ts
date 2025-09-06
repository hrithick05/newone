// Supabase configuration - using MCP tools
const supabaseUrl = 'https://rgzayyygfmecdcrhingi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnemF5eXlnZm1lY2RjcmhpbmdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MDgxMTUsImV4cCI6MjA3MjQ4NDExNX0.oiZRkVsOzvZ2wm-aBrCfbjLKexSSBwZY0PTBotRfX6s';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
  path?: string;
}

/**
 * Upload an image file to Supabase Storage
 * For now, we'll convert to base64 and store locally
 * In production, you'd upload to Supabase Storage
 */
export const uploadBillImage = async (
  file: File,
  userId: string,
  billId?: string
): Promise<UploadResult> => {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const fileName = billId 
      ? `bills/${userId}/${billId}-${timestamp}.${fileExtension}`
      : `bills/${userId}/${timestamp}.${fileExtension}`;

    // Convert file to base64 for now (in production, upload to Supabase Storage)
    const base64 = await fileToBase64(file);
    
    // Store in localStorage for demo purposes
    const imageData = {
      fileName,
      base64,
      uploadedAt: new Date().toISOString(),
      userId,
      billId
    };
    
    // Store in localStorage (in production, this would be uploaded to Supabase)
    const existingImages = JSON.parse(localStorage.getItem('billImages') || '[]');
    existingImages.push(imageData);
    localStorage.setItem('billImages', JSON.stringify(existingImages));

    return {
      success: true,
      url: base64, // Use base64 as URL for now
      path: fileName
    };
  } catch (error) {
    console.error('Upload failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
};

/**
 * Convert file to base64
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

/**
 * Delete an image from storage
 */
export const deleteBillImage = async (path: string): Promise<boolean> => {
  try {
    // For now, remove from localStorage
    const existingImages = JSON.parse(localStorage.getItem('billImages') || '[]');
    const filteredImages = existingImages.filter((img: any) => img.fileName !== path);
    localStorage.setItem('billImages', JSON.stringify(filteredImages));
    return true;
  } catch (error) {
    console.error('Delete failed:', error);
    return false;
  }
};

/**
 * Get image URL (returns base64 for now)
 */
export const getImageUrl = (path: string): string => {
  const existingImages = JSON.parse(localStorage.getItem('billImages') || '[]');
  const image = existingImages.find((img: any) => img.fileName === path);
  return image ? image.base64 : '';
};

/**
 * List all images for a user
 */
export const listUserImages = async (userId: string) => {
  try {
    const existingImages = JSON.parse(localStorage.getItem('billImages') || '[]');
    return existingImages.filter((img: any) => img.userId === userId);
  } catch (error) {
    console.error('List failed:', error);
    return [];
  }
};
