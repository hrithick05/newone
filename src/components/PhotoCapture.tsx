import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, X, RotateCcw, Check, AlertCircle, FileImage, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { compressImage, validateImage, getFileSize } from '@/utils/imageUtils';

interface PhotoCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoCapture: (file: File, preview: string) => void;
}

const PhotoCapture: React.FC<PhotoCaptureProps> = ({ isOpen, onClose, onPhotoCapture }) => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<'front' | 'back'>('back');
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      setIsCapturing(true);
      
      const constraints = {
        video: {
          facingMode: cameraMode === 'front' ? 'user' : 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Unable to access camera. Please check permissions.');
      setIsCapturing(false);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive"
      });
    }
  }, [cameraMode, toast]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  }, []);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    try {
      setIsProcessing(true);
      setError(null);

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw the video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert canvas to blob
      canvas.toBlob(async (blob) => {
        if (blob) {
          const originalFile = new File([blob], `bill-photo-${Date.now()}.jpg`, {
            type: 'image/jpeg'
          });
          
          // Compress the image
          const compressedFile = await compressImage(originalFile, {
            maxWidth: 1920,
            maxHeight: 1080,
            quality: 0.8
          });
          
          const preview = canvas.toDataURL('image/jpeg', 0.8);
          setCapturedImage(preview);
          setFileInfo({
            name: compressedFile.name,
            size: getFileSize(compressedFile.size)
          });
          stopCamera();
          
          toast({
            title: "Photo Captured!",
            description: `Photo captured and compressed to ${getFileSize(compressedFile.size)}`,
          });
        }
      }, 'image/jpeg', 0.8);
    } catch (error) {
      console.error('Error capturing photo:', error);
      setError('Failed to capture photo. Please try again.');
      toast({
        title: "Capture Failed",
        description: "Failed to capture photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  }, [stopCamera, toast]);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      setError(null);

      // Validate the file
      const validation = await validateImage(file);
      if (!validation.valid) {
        setError(validation.error || 'Invalid file');
        toast({
          title: "Invalid File",
          description: validation.error || 'Please select a valid image file.',
          variant: "destructive"
        });
        return;
      }

      // Compress the image
      const compressedFile = await compressImage(file, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.8
      });

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCapturedImage(result);
        setFileInfo({
          name: compressedFile.name,
          size: getFileSize(compressedFile.size)
        });
        toast({
          title: "File Uploaded!",
          description: `Image uploaded and compressed to ${getFileSize(compressedFile.size)}`,
        });
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Error processing file:', error);
      setError('Failed to process file. Please try again.');
      toast({
        title: "Processing Failed",
        description: "Failed to process the image file. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  }, [toast]);

  const handleConfirm = useCallback(async () => {
    if (capturedImage) {
      try {
        setIsProcessing(true);
        
        // Create a file from the captured image
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.toBlob(async (blob) => {
            if (blob) {
              const originalFile = new File([blob], `bill-photo-${Date.now()}.jpg`, {
                type: 'image/jpeg'
              });
              
              // Compress the final image
              const compressedFile = await compressImage(originalFile, {
                maxWidth: 1920,
                maxHeight: 1080,
                quality: 0.8
              });
              
              onPhotoCapture(compressedFile, capturedImage);
              handleClose();
            }
          }, 'image/jpeg', 0.8);
        }
      } catch (error) {
        console.error('Error confirming photo:', error);
        toast({
          title: "Error",
          description: "Failed to process the photo. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsProcessing(false);
      }
    }
  }, [capturedImage, onPhotoCapture, toast]);

  const handleClose = useCallback(() => {
    stopCamera();
    setCapturedImage(null);
    setError(null);
    setFileInfo(null);
    setIsProcessing(false);
    onClose();
  }, [stopCamera, onClose]);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    setError(null);
    setFileInfo(null);
    startCamera();
  }, [startCamera]);

  const switchCamera = useCallback(() => {
    setCameraMode(prev => prev === 'front' ? 'back' : 'front');
    if (isCapturing) {
      stopCamera();
      setTimeout(startCamera, 100);
    }
  }, [isCapturing, stopCamera, startCamera]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="card-glass p-6 max-w-md mx-4 w-full space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-foreground">
            {capturedImage ? 'Review Photo' : 'Capture Bill Photo'}
          </h3>
          <Button
            onClick={handleClose}
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {capturedImage ? (
            /* Photo Preview */
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={capturedImage}
                  alt="Captured bill"
                  className="w-full h-64 object-cover rounded-lg border border-card-border"
                />
                <div className="absolute top-2 right-2">
                  <Button
                    onClick={retakePhoto}
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    disabled={isProcessing}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* File Information */}
              {fileInfo && (
                <div className="bg-card-secondary/50 rounded-lg p-3 space-y-1">
                  <div className="flex items-center space-x-2">
                    <FileImage className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{fileInfo.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Size: {fileInfo.size}</p>
                </div>
              )}
              
              <div className="flex space-x-3">
                <Button
                  onClick={retakePhoto}
                  variant="outline"
                  className="flex-1"
                  disabled={isProcessing}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={handleConfirm}
                  className="btn-neon flex-1"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Use Photo
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            /* Camera Interface */
            <div className="space-y-4">
              {isCapturing ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    className="w-full h-64 object-cover rounded-lg border border-card-border"
                    autoPlay
                    playsInline
                    muted
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  
                  {/* Camera Controls Overlay */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
                    <Button
                      onClick={switchCamera}
                      variant="secondary"
                      size="icon"
                      className="h-10 w-10"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={capturePhoto}
                      className="btn-neon h-12 w-12 rounded-full"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <Camera className="h-6 w-6" />
                      )}
                    </Button>
                    <Button
                      onClick={stopCamera}
                      variant="secondary"
                      size="icon"
                      className="h-10 w-10"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center space-y-2">
                    <Camera className="h-16 w-16 text-muted-foreground mx-auto" />
                    <p className="text-muted-foreground">
                      Take a clear photo of your bill or receipt
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <Button
                      onClick={startCamera}
                      className="btn-neon w-full flex items-center space-x-3"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <Camera className="h-5 w-5" />
                          <span>Open Camera</span>
                        </>
                      )}
                    </Button>

                    <div className="relative">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-neon-outline w-full flex items-center space-x-3"
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-5 w-5" />
                            <span>Upload from Gallery</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="text-xs text-muted-foreground text-center">
          <p>Make sure the bill text is clearly visible and well-lit</p>
        </div>
      </div>
    </div>
  );
};

export default PhotoCapture;
