import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { getCloudinaryConfig, uploadImage } from '../../../lib/cloudinary';
import { apiError, rateLimitResponse } from '../../../lib/api/error-response';
import { checkRateLimit, rateLimitKey } from '../../../lib/security/rate-limit';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const RATE_LIMIT = { limit: 10, windowMs: 60_000 };

export async function POST(request) {
  try {
    const rl = checkRateLimit(rateLimitKey(request, 'upload-avatar'), RATE_LIMIT);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterMs);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
    }

    if (!getCloudinaryConfig()) {
      return NextResponse.json(
        {
          error:
            'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET to .env.local',
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided in the request.' }, { status: 400 });
    }

    if (!file.type?.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 });
    }

    const uploadResult = await uploadImage(file, {
      folder: `avatars/${user.id}`,
    });

    const { error: dbError } = await supabase
      .from('profiles')
      .update({ avatar_url: uploadResult.secure_url })
      .eq('id', user.id);

    if (dbError) {
      return NextResponse.json(
        { error: 'Upload succeeded but failed to save avatar to profile.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: uploadResult.secure_url });
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
