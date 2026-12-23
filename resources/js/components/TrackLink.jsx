import { ExternalLink } from 'lucide-react';
import { site } from '../lib/site.js';

// Parcel status lives in the parcel system, so tracking happens there.
// This site has no status of its own to show.
export default function TrackLink() {
  return (
    <div className="glass p-6">
      <p className="text-white/80">
        Open our parcel system and enter your tracking ID to see where your parcel is.
      </p>
      <a href={site.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn-glow mt-5 inline-flex items-center gap-2">
        Open parcel tracking
        <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
      <p className="mt-5 text-sm text-white/60">
        Don't have a tracking ID? Call{' '}
        <a href={`tel:${site.phone}`} className="text-packrs-teal underline underline-offset-4">{site.phoneDisplay}</a>{' '}
        and we'll look it up.
      </p>
    </div>
  );
}
