import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = 'https://rgzayyygfmecdcrhingi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnemF5eXlnZm1lY2RjcmhpbmdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MDgxMTUsImV4cCI6MjA3MjQ4NDExNX0.oiZRkVsOzvZ2wm-aBrCfbjLKexSSBwZY0PTBotRfX6s';

// Create client with minimal configuration
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Bucket name for photo uploads (fallback to bill-images if photo-uploads doesn't exist)
const PHOTO_BUCKET = 'bill-images';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
  path?: string;
}

/**
 * Check if bucket exists and try to create photo-uploads bucket
 */
const ensureBucketExists = async (): Promise<boolean> => {
  try {
    console.log('🔍 Checking available buckets...');
    
    // First try photo-uploads bucket
    const { data: photoData, error: photoError } = await supabase.storage
      .from('photo-uploads')
      .list('', { limit: 1 });
    
    if (!photoError) {
      console.log('✅ photo-uploads bucket exists and is accessible');
      return true;
    }
    
    console.log('📦 photo-uploads bucket not found, trying to create it...');
    
    // Try to create photo-uploads bucket
    const response = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: 'photo-uploads',
        name: 'photo-uploads',
        public: true,
        file_size_limit: 52428800, // 50MB
        allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      })
    });
    
    if (response.ok) {
      console.log('✅ Successfully created photo-uploads bucket');
      return true;
    }
    
    // If photo-uploads creation fails, check if bill-images exists
    console.log('⚠️ Could not create photo-uploads, checking bill-images bucket...');
    const { data: billData, error: billError } = await supabase.storage
      .from('bill-images')
      .list('', { limit: 1 });
    
    if (!billError) {
      console.log('✅ Using existing bill-images bucket');
      return true;
    }
    
    console.error('❌ No accessible buckets found');
    return false;
  } catch (error) {
    console.error('❌ Error checking buckets:', error);
    return false;
  }
};

/**
 * Upload an image file to Supabase Storage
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
    const fileName = `test-${timestamp}.${fileExtension}`;

    console.log('🚀 REST API UPLOAD TEST:', fileName);
    console.log('File size:', file.size, 'bytes');
    console.log('File type:', file.type);

    // Convert to base64 for immediate display
    const base64 = await fileToBase64(file);
    
    // Use REST API directly
    const formData = new FormData();
    formData.append('file', file);

    console.log('📤 Trying REST API upload to photo-uploads...');
    
    const response = await fetch(`${supabaseUrl}/storage/v1/object/photo-uploads/${fileName}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey
      },
      body: formData
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (response.ok) {
      const result = await response.json();
      console.log('✅ REST API upload successful:', result);
      
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/photo-uploads/${fileName}`;
      console.log('🔗 Public URL:', publicUrl);
      
      return {
        success: true,
        url: publicUrl,
        path: fileName
      };
    } else {
      const errorText = await response.text();
      console.error('❌ REST API upload failed:', response.status, errorText);
      
      // Try bill-images bucket as fallback
      console.log('🔄 Trying bill-images bucket...');
      const fallbackResponse = await fetch(`${supabaseUrl}/storage/v1/object/bill-images/${fileName}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'apikey': supabaseAnonKey
        },
        body: formData
      });
      
      if (fallbackResponse.ok) {
        const fallbackResult = await fallbackResponse.json();
        console.log('✅ Fallback upload successful:', fallbackResult);
        
        const fallbackUrl = `${supabaseUrl}/storage/v1/object/public/bill-images/${fileName}`;
        return {
          success: true,
          url: fallbackUrl,
          path: fileName
        };
      } else {
        const fallbackError = await fallbackResponse.text();
        console.error('❌ Fallback also failed:', fallbackResponse.status, fallbackError);
        throw new Error(`Both uploads failed: ${response.status} ${errorText}`);
      }
    }
  } catch (error) {
    console.error('❌ Upload failed:', error);
    return {
      success: false,
      error: `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
};

/**
 * Background upload to Supabase (non-blocking)
 */
const uploadToSupabaseInBackground = async (file: File, fileName: string): Promise<UploadResult> => {
  try {
    console.log('🔄 Attempting background upload to Supabase...');
    
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${supabaseUrl}/storage/v1/object/${PHOTO_BUCKET}/${fileName}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey
      },
      body: formData
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Background upload to Supabase successful!', result);
      return {
        success: true,
        url: `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${fileName}`,
        path: fileName
      };
    } else {
      const errorText = await response.text();
      console.log('❌ Background upload failed:', response.status, errorText);
      return {
        success: false,
        error: `Supabase upload failed: ${response.status} ${errorText}`
      };
    }
  } catch (error) {
    console.log('❌ Background upload error:', error);
    return {
      success: false,
      error: `Supabase upload error: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
};

/**
 * Fallback upload method using REST API with proper authentication
 */
const uploadViaRestAPI = async (file: File, fileName: string, bucket: string = 'bill-images'): Promise<UploadResult> => {
  try {
    console.log('Starting REST API upload...');
    console.log('File:', file.name, file.size, file.type);
    console.log('Target path:', fileName);
    
    const formData = new FormData();
    formData.append('file', file);

    const url = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;
    console.log('Upload URL:', url);

    // Try with different header combinations
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
        'Content-Type': 'multipart/form-data'
      },
      body: formData
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Upload error response:', errorText);
      
      // If RLS error, try without Content-Type header
      if (errorText.includes('row-level security') || errorText.includes('Unauthorized')) {
        console.log('Retrying without Content-Type header...');
        
        const retryResponse = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${supabaseAnonKey}`,
            'apikey': supabaseAnonKey
          },
          body: formData
        });
        
        if (retryResponse.ok) {
          const data = await retryResponse.json();
          console.log('Retry upload successful:', data);
          
          const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
          return {
            success: true,
            url: publicUrl,
            path: fileName
          };
        }
      }
      
      throw new Error(`REST API upload failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('REST API upload successful:', data);

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
    console.log('Public URL:', publicUrl);

    return {
      success: true,
      url: publicUrl,
      path: fileName
    };
  } catch (error) {
    console.error('REST API upload failed:', error);
    throw error;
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
 * Delete an image from Supabase Storage
 */
export const deleteBillImage = async (path: string): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([path]);

    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Delete failed:', error);
    return false;
  }
};

/**
 * Get public URL for an image
 */
export const getImageUrl = (path: string): string => {
  const { data } = supabase.storage
    .from('bill-images')
    .getPublicUrl(path);
  
  return data.publicUrl;
};

/**
 * List all images for a user
 */
export const listUserImages = async (userId: string) => {
  try {
    const { data, error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .list(`bills/${userId}`, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (error) {
      console.error('List error:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('List failed:', error);
    return [];
  }
};

/**
 * List all files in the photo-uploads bucket
 */
export const listAllImages = async () => {
  try {
    const { data, error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (error) {
      console.error('List error:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('List failed:', error);
    return [];
  }
};
