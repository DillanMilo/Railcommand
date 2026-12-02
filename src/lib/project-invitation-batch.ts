export const MAX_PROJECT_INVITATION_EMAILS = 20;
export const MAX_PROJECT_INVITATION_INPUT_LENGTH = 6_000;

export type ProjectInvitationDelivery = {
  email: string;
  status: 'sent' | 'already-member' | 'already-pending' | 'delivery-unconfirmed' | 'failed';
  message?: string;
};

export function parseProjectInvitationEmails(input: string): { emails: string[] } | { error: string } {
  if (input.length > MAX_PROJECT_INVITATION_INPUT_LENGTH) {
    return { error: 'The email list is too long. Send a shorter batch.' };
  }
  const emails = [...new Set(input.toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  if (emails.length === 0) return { error: 'Enter at least one email address.' };
  if (emails.length > MAX_PROJECT_INVITATION_EMAILS) {
    return { error: `Enter up to ${MAX_PROJECT_INVITATION_EMAILS} email addresses per batch.` };
  }
  return { emails };
}
