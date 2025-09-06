import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Camera, Upload, Receipt, Calendar, DollarSign, X, ShoppingBag, Coffee, Smartphone, Shirt, Home, MoreHorizontal, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import PhotoCapture from '@/components/PhotoCapture';
import { processBillImage, ProcessedBillData } from '@/utils/billProcessor';
import { uploadBillImage } from '@/utils/supabaseStorageReal';
import { useAuth } from '@/contexts/AuthContext';

interface ShoppingBill {
  id: string;
  merchantName: string;
  amount: string;
  date: string;
  category: 'groceries' | 'electronics' | 'clothing' | 'restaurants' | 'online' | 'home' | 'other';
  items?: number;
  imageUrl?: string;
  imagePath?: string;
  processedData?: ProcessedBillData;
}

const Bills = () => {
  const [bills, setBills] = useState<ShoppingBill[]>([]);
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  // Check if user is logged in
  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn');
    if (!loggedIn) {
      navigate('/');
      return;
    }

    // Load demo shopping bills
    const demoShoppingBills: ShoppingBill[] = [
      {
        id: '1',
        merchantName: 'Big Bazaar',
        amount: '₹2,450',
        date: '2024-01-15',
        category: 'groceries',
        items: 12,
      },
      {
        id: '2',
        merchantName: 'Croma Electronics',
        amount: '₹15,999',
        date: '2024-01-12',
        category: 'electronics',
        items: 1,
      },
      {
        id: '3',
        merchantName: 'Zara',
        amount: '₹3,299',
        date: '2024-01-10',
        category: 'clothing',
        items: 2,
      },
      {
        id: '4',
        merchantName: 'McDonald\'s',
        amount: '₹599',
        date: '2024-01-08',
        category: 'restaurants',
        items: 3,
      },
      {
        id: '5',
        merchantName: 'Amazon',
        amount: '₹1,250',
        date: '2024-01-05',
        category: 'online',
        items: 5,
      },
      {
        id: '6',
        merchantName: 'Home Centre',
        amount: '₹4,599',
        date: '2024-01-03',
        category: 'home',
        items: 3,
      },
    ];
    setBills(demoShoppingBills);
  }, [navigate]);

  const categories = [
    { id: 'all', name: 'All Bills', icon: Receipt, color: 'text-foreground' },
    { id: 'groceries', name: 'Groceries', icon: ShoppingBag, color: 'text-success' },
    { id: 'electronics', name: 'Electronics', icon: Smartphone, color: 'text-neon-blue' },
    { id: 'clothing', name: 'Clothing', icon: Shirt, color: 'text-neon-pink' },
    { id: 'restaurants', name: 'Restaurants', icon: Coffee, color: 'text-neon-purple' },
    { id: 'online', name: 'Online Shopping', icon: ShoppingBag, color: 'text-neon-cyan' },
    { id: 'home', name: 'Home & Garden', icon: Home, color: 'text-warning' },
    { id: 'other', name: 'Other', icon: MoreHorizontal, color: 'text-muted-foreground' },
  ];

  const handlePhotoCapture = async (file: File, preview: string) => {
    try {
      console.log('🎯 handlePhotoCapture called with file:', file.name, file.size);
      setIsProcessing(true);
      setShowPhotoCapture(false);
      
      if (!user) {
        console.error('❌ No user found');
        throw new Error('User not authenticated');
      }
      
      console.log('✅ User found:', user.id);
      
      // Process the image to extract bill data
      console.log('🔄 Processing bill image...');
      const processedData = await processBillImage(file);
      console.log('✅ Bill processed:', processedData);
      
      // Upload image to Supabase Storage
      console.log('🚀 Starting upload to Supabase Storage...');
      toast({
        title: "Uploading to Supabase...",
        description: "Uploading your image to the database...",
      });
      
      const uploadResult = await uploadBillImage(file, user.id, processedData.merchantName.replace(/\s+/g, '-').toLowerCase());
      console.log('📤 Upload result:', uploadResult);
      
      if (!uploadResult.success) {
        console.error('❌ Upload failed:', uploadResult.error);
        toast({
          title: "Upload Failed",
          description: uploadResult.error || "Failed to upload image to Supabase",
          variant: "destructive",
        });
        throw new Error(uploadResult.error || 'Failed to upload image to Supabase');
      }
      
      console.log('✅ Upload successful:', uploadResult.url);
      console.log('🔗 Image URL:', uploadResult.url);
      
      const newBill: ShoppingBill = {
        id: Date.now().toString(),
        merchantName: processedData.merchantName,
        amount: processedData.amount,
        date: processedData.date,
        category: processedData.category,
        items: processedData.items,
        imageUrl: uploadResult.url || preview,
        imagePath: uploadResult.path,
        processedData: processedData,
      };
      
      setBills(prev => [newBill, ...prev]);
      
      toast({
        title: "Bill Processed Successfully!",
        description: `Extracted data from ${processedData.merchantName} bill with ${Math.round(processedData.confidence * 100)}% confidence. Image uploaded to Supabase!`,
      });
    } catch (error) {
      console.error('❌ Error in handlePhotoCapture:', error);
      console.error('❌ Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        name: error instanceof Error ? error.name : undefined
      });
      toast({
        title: "Processing Failed",
        description: error instanceof Error ? error.message : "Failed to process the bill image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = () => {
    setShowUploadOptions(false);
    setShowPhotoCapture(true);
  };

  const handleCameraCapture = () => {
    setShowUploadOptions(false);
    setShowPhotoCapture(true);
  };

  const filteredBills = selectedCategory === 'all' 
    ? bills 
    : bills.filter(bill => bill.category === selectedCategory);

  const stats = {
    totalBills: bills.length,
    totalMoney: `₹${bills.reduce((sum, bill) => sum + parseInt(bill.amount.replace(/[₹,]/g, '')), 0).toLocaleString()}`,
    totalPoints: bills.length * 50,
  };

  const getCategoryIcon = (category: ShoppingBill['category']) => {
    const categoryData = categories.find(cat => cat.id === category);
    return categoryData || categories[categories.length - 1]; // fallback to 'other'
  };

  return (
    <div className="min-h-screen bg-animated">
      <Navbar stats={stats} />
      
      <main className="container mx-auto px-4 pt-24 pb-20">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Shopping Bills</h1>
            <p className="text-muted-foreground">Track and manage all your shopping receipts and bills</p>
          </div>

          {/* Category Filter */}
          <div className="flex overflow-x-auto pb-2 gap-2 justify-center">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 whitespace-nowrap ${
                    selectedCategory === category.id
                      ? 'bg-gradient-primary text-primary-foreground shadow-neon'
                      : 'bg-card border border-card-border text-muted-foreground hover:text-foreground hover:border-neon-purple'
                  }`}
                >
                  <IconComponent className="h-4 w-4" />
                  <span className="text-sm font-medium">{category.name}</span>
                </button>
              );
            })}
          </div>

          {filteredBills.length === 0 ? (
            /* Empty State */
            <div className="card-glass p-12 text-center space-y-4 max-w-lg mx-auto">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto" />
              <h3 className="text-xl font-semibold text-foreground">
                {selectedCategory === 'all' ? 'No shopping bills yet' : `No ${categories.find(c => c.id === selectedCategory)?.name} bills`}
              </h3>
              <p className="text-muted-foreground">
                Start by uploading your first shopping receipt to track expenses
              </p>
              <Button 
                onClick={() => setShowUploadOptions(true)}
                variant="neon"
              >
                Upload First Receipt
              </Button>
            </div>
          ) : (
            /* Bills Grid */
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBills.map((bill) => {
                const categoryData = getCategoryIcon(bill.category);
                const IconComponent = categoryData.icon;
                
                return (
                  <div key={bill.id} className="card-glass p-6 space-y-4 hover:scale-105 transition-transform duration-300">
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center`}>
                        <IconComponent className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full bg-card-secondary ${categoryData.color}`}>
                          {categoryData.name}
                        </span>
                      </div>
                    </div>

                    {/* Bill Image Preview */}
                    {bill.imageUrl && (
                      <div className="relative">
                        <img
                          src={bill.imageUrl}
                          alt={`${bill.merchantName} bill`}
                          className="w-full h-32 object-cover rounded-lg border border-card-border"
                        />
                        <div className="absolute top-2 right-2">
                          <div className="bg-background/80 backdrop-blur-sm rounded-full p-1">
                            <ImageIcon className="h-4 w-4 text-foreground" />
                          </div>
                        </div>
                        {/* Upload Status Indicator */}
                        <div className="absolute bottom-2 left-2">
                          <div className="bg-background/80 backdrop-blur-sm rounded-full px-2 py-1 flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-xs text-foreground font-medium">Supabase</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{bill.merchantName}</h3>
                        <p className="text-sm text-muted-foreground">{bill.items} items</p>
                        {bill.processedData && (
                          <p className="text-xs text-muted-foreground">
                            Confidence: {Math.round(bill.processedData.confidence * 100)}%
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4 text-success" />
                          <span className="text-xl font-bold text-foreground">{bill.amount}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span className="text-sm">{new Date(bill.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Summary Stats */}
          {filteredBills.length > 0 && (
            <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto mt-8">
              <div className="card-glass p-4 text-center">
                <p className="text-2xl font-bold text-neon-purple">{filteredBills.length}</p>
                <p className="text-muted-foreground">Bills</p>
              </div>
              <div className="card-glass p-4 text-center">
                <p className="text-2xl font-bold text-neon-pink">
                  ₹{filteredBills.reduce((sum, bill) => sum + parseInt(bill.amount.replace(/[₹,]/g, '')), 0).toLocaleString()}
                </p>
                <p className="text-muted-foreground">Total Spent</p>
              </div>
              <div className="card-glass p-4 text-center">
                <p className="text-2xl font-bold text-neon-cyan">
                  {filteredBills.reduce((sum, bill) => sum + (bill.items || 0), 0)}
                </p>
                <p className="text-muted-foreground">Items Bought</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowUploadOptions(true)}
        className="fab animate-pulse-glow"
        disabled={isProcessing}
      >
        {isProcessing ? (
          <Loader2 className="h-6 w-6 text-primary-foreground animate-spin" />
        ) : (
          <Plus className="h-6 w-6 text-primary-foreground" />
        )}
      </button>

      {/* Upload Options Modal */}
      {showUploadOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="card-glass p-6 max-w-sm mx-4 w-full space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Upload Bill</h3>
              <Button
                onClick={() => setShowUploadOptions(false)}
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleCameraCapture}
                className="btn-neon w-full flex items-center space-x-3"
              >
                <Camera className="h-5 w-5" />
                <span>Take Photo</span>
              </Button>

              <Button
                onClick={handleFileUpload}
                className="btn-neon-outline w-full flex items-center space-x-3"
              >
                <Upload className="h-5 w-5" />
                <span>Upload File</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Capture Modal */}
      <PhotoCapture
        isOpen={showPhotoCapture}
        onClose={() => setShowPhotoCapture(false)}
        onPhotoCapture={handlePhotoCapture}
      />

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="card-glass p-8 max-w-sm mx-4 w-full text-center space-y-4">
            <Loader2 className="h-12 w-12 text-neon-purple animate-spin mx-auto" />
            <h3 className="text-xl font-semibold text-foreground">Processing Bill</h3>
            <p className="text-muted-foreground">
              Analyzing your bill image and extracting data...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bills;