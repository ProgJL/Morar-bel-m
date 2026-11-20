export function canManageListing(ownerId: string | null, userId: string | undefined) {
  return Boolean(userId && ownerId && ownerId === userId);
}