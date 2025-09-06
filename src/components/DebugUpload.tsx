import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const DebugUpload: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const testSupabaseConnection = async () => {
    try {
      setIsUploading(true);
      
      console.log('🧪 Testing direct Supabase upload to photo-uploads bucket...');
      
      // Test 1: Check Supabase connection
      const supabaseUrl = 'https://rgzayyygfmecdcrhingi.supabase.co';
      const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnemF5eXlnZm1lY2RjcmhpbmdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MDgxMTUsImV4cCI6MjA3MjQ4NDExNX0.oiZRkVsOzvZ2wm-aBrCfbjLKexSSBwZY0PTBotRfX6s';
      
      console.log('Supabase URL:', supabaseUrl);
      console.log('Supabase Key:', supabaseKey ? 'Present' : 'Missing');
      console.log('Target Bucket: photo-uploads');
      
      // Test 2: Create a simple image file
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Draw a simple test pattern
        ctx.fillStyle = '#4F46E5';
        ctx.fillRect(0, 0, 200, 200);
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.fillText('Test Bill Image', 20, 100);
        ctx.fillText(new Date().toLocaleString(), 20, 130);
      }
      
      // Convert to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
        }, 'image/png');
      });
      
      const file = new File([blob], `test-${Date.now()}.png`, { type: 'image/png' });
      
      console.log('Created test file:', file.name, file.size, 'bytes');
      
      // Test 3: Direct Supabase upload using the same function as the app
      console.log('🚀 Attempting direct upload to Supabase...');
      
      // Import the upload function
      const { uploadBillImage } = await import('../utils/supabaseStorageReal');
      
      const uploadResult = await uploadBillImage(file, 'test-user', 'test-bill');
      
      if (uploadResult.success) {
        console.log('✅ Direct upload successful!', uploadResult);
        toast({
          title: "Upload Successful!",
          description: `File uploaded to Supabase: ${uploadResult.path}`,
        });
      } else {
        console.error('❌ Direct upload failed:', uploadResult.error);
        toast({
          title: "Upload Failed",
          description: uploadResult.error || "Failed to upload to Supabase",
          variant: "destructive",
        });
      }
      
    } catch (error) {
      console.error('❌ Debug upload failed:', error);
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-card">
      <h3 className="text-lg font-semibold mb-2">Debug Supabase Upload</h3>
      <Button 
        onClick={testSupabaseConnection}
        disabled={isUploading}
        className="btn-neon"
      >
        {isUploading ? 'Testing...' : 'Test Supabase Upload'}
      </Button>
      <p className="text-sm text-muted-foreground mt-2">
        Check browser console for detailed logs
      </p>
    </div>
  );
};

export default DebugUpload;
