import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.formData();
    
    // Support both multiple ('files') and single/multiple ('file') form field names
    const uploadedFiles: File[] = [];
    const filesList = [...data.getAll('files'), ...data.getAll('file')];
    for (const f of filesList) {
      if (f && typeof f === 'object' && typeof (f as any).arrayBuffer === 'function') {
        uploadedFiles.push(f as File);
      }
    }

    if (uploadedFiles.length === 0) {
      return NextResponse.json({ error: 'No valid image file uploaded' }, { status: 400 });
    }

    const results: Array<{ url: string; fileName: string; originalName: string }> = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const cleanFileName = (file.name || 'image.jpg').replace(/[^a-zA-Z0-9.-]/g, '_');
      const uniqueFileName = `${Date.now()}_${i}_${cleanFileName}`;
      const mimeType = file.type && file.type.startsWith('image/')
        ? file.type
        : cleanFileName.toLowerCase().endsWith('.png')
          ? 'image/png'
          : cleanFileName.toLowerCase().endsWith('.webp')
            ? 'image/webp'
            : cleanFileName.toLowerCase().endsWith('.svg')
              ? 'image/svg+xml'
              : 'image/jpeg';

      // Store images as portable data URLs so uploads work identically across localhost,
      // production builds, and serverless deployments (Vercel) without missing local files.
      const base64 = buffer.toString('base64');
      const fileUrl = `data:${mimeType};base64,${base64}`;

      results.push({
        url: fileUrl,
        fileName: uniqueFileName,
        originalName: file.name,
      });
    }

    return NextResponse.json({
      success: true,
      url: results[0].url,
      fileName: results[0].fileName,
      files: results,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
