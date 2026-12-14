import {repository} from '@/lib/data';
import type {ChallengeEntry} from '@/lib/data/types';
import {formatPhone, reference} from '@/lib/booking';

export class ChallengeError extends Error {
  code: 'validation' | 'not_found';

  constructor(code: ChallengeError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

export async function joinChallenge(input: {
  challengeId: string;
  name: string;
  phone: string;
}) {
  const name = input.name.trim();
  const phone = formatPhone(input.phone);
  if (!name || !phone) throw new ChallengeError('validation', 'invalid_fields');

  const data = await repository.snapshot();
  const challenge = data.challenges.find(
    (item) => item.id === input.challengeId && item.status === 'active'
  );
  if (!challenge) throw new ChallengeError('not_found', 'challenge_not_found');

  const entry: ChallengeEntry = {
    id: `entry-${reference('CH')}`,
    challengeId: challenge.id,
    name,
    phone,
    score: 0,
    joinedAt: new Date().toISOString()
  };

  await repository.challengeEntries.create(entry);
  return entry;
}

export function rankedEntries(entries: ChallengeEntry[]) {
  return [...entries].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
