# Supabase Storage Setup for Bill Images

This guide will help you set up Supabase Storage to store bill images in your `bill-images` bucket.

## Prerequisites

1. A Supabase project set up
2. A storage bucket named `bill-images` created in your Supabase project

## Environment Variables

Add these environment variables to your `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

You can find these values in your Supabase project dashboard under Settings > API.

## Storage Bucket Setup

1. Go to your Supabase project dashboard
2. Navigate to Storage
3. Create a new bucket named `bill-images`
4. Set the bucket to public (if you want public access to images)
5. Configure RLS (Row Level Security) policies as needed

## RLS Policy Example

If you want to restrict access to user's own images, create this RLS policy:

```sql
-- Allow users to upload their own images
CREATE POLICY "Users can upload their own bill images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'bill-images' AND
  auth.uid()::text = (storage.foldername(name))[2]
);

-- Allow users to view their own images
CREATE POLICY "Users can view their own bill images" ON storage.objects
FOR SELECT USING (
  bucket_id = 'bill-images' AND
  auth.uid()::text = (storage.foldername(name))[2]
);

-- Allow users to delete their own images
CREATE POLICY "Users can delete their own bill images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'bill-images' AND
  auth.uid()::text = (storage.foldername(name))[2]
);
```

## File Structure

Images will be stored in the following structure:
```
bill-images/
├── bills/
│   └── {user_id}/
│       ├── {merchant_name}-{timestamp}.jpg
│       ├── {merchant_name}-{timestamp}.png
│       └── ...
```

## Features

- ✅ Automatic image upload to Supabase Storage
- ✅ User-specific folder organization
- ✅ Image compression before upload
- ✅ Public URL generation for display
- ✅ Error handling for upload failures
- ✅ File validation and type checking

## Usage

The integration is automatic. When users capture or upload bill images:

1. Images are compressed and optimized
2. Uploaded to the `bill-images` bucket
3. Stored in user-specific folders
4. Public URLs are generated for display
5. Bill data is extracted and stored with image references

No additional setup is required once the environment variables are configured!


