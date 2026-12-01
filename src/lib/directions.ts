import { Linking, Platform } from 'react-native';

import type { Job } from '@/lib/types';

/** Open maps with directions to the family's home. */
export function openDirections(job: Job) {
  const dest = job.geo ? `${job.geo.lat},${job.geo.lng}` : encodeURIComponent(job.address ?? job.area ?? '');
  const url = Platform.OS === 'ios' && job.geo ? `http://maps.apple.com/?daddr=${dest}` : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  Linking.openURL(url).catch(() => undefined);
}
