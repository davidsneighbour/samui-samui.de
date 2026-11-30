import {
  primeMinistersSchema,
  relationshipsSchema,
} from '@utils/info-timeline/schema';
import { parse } from 'yaml';
import raw from './prime-ministers.yaml?raw';
import relationshipData from './relationships.yaml?raw';
export const primeMinisters = primeMinistersSchema.parse(parse(raw));
export const relationships = relationshipsSchema.parse(parse(relationshipData));
for (const relationship of relationships) {
  if (
    ![relationship.source, relationship.target].every((id) =>
      primeMinisters.people.some((p) => p.id === id),
    ) ||
    relationship.source === relationship.target
  ) {
    throw new Error('Invalid prime minister relationship reference.');
  }
}
