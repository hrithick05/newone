import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { uploadBillImage } from '@/utils/supabaseStorageReal';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const TestUpload: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleTestUpload = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "User not authenticated",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsUploading(true);
      
      // Create a simple test image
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
      
      const file = new File([blob], 'test-bill.png', { type: 'image/png' });
      
      // Upload to Supabase
      const result = await uploadBillImage(file, user.id, 'test-bill');
      
      if (result.success) {
        toast({
          title: "Upload Successful!",
          description: `Image uploaded to Supabase Storage: ${result.url}`,
        });
        console.log('Upload result:', result);
      } else {
        toast({
          title: "Upload Failed",
          description: result.error || 'Unknown error',
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Test upload error:', error);
      toast({
        title: "Upload Error",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-4">
      <Button 
        onClick={handleTestUpload}
        disabled={isUploading}
        className="btn-neon"
      >
        {isUploading ? 'Uploading...' : 'Test Supabase Upload'}
      </Button>
    </div>
  );
};

export default TestUpload;
