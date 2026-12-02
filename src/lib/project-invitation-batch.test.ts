import assert from 'node:assert/strict';
import { describe, it } from 'mocha';
import {
  MAX_PROJECT_INVITATION_EMAILS,
  MAX_PROJECT_INVITATION_INPUT_LENGTH,
  parseProjectInvitationEmails,
} from './project-invitation-batch';

describe('owner console project invitation recipients', () => {
  it('normalizes pasted lists and sends each unique address once in input order', () => {
    assert.deepEqual(
      parseProjectInvitationEmails('  first@example.com, SECOND@example.com\r\nfirst@EXAMPLE.com; third@example.com  '),
      { emails: ['first@example.com', 'second@example.com', 'third@example.com'] },
    );
  });

  it('rejects an empty list or an oversized batch before attempting to send', () => {
    assert.ok('error' in parseProjectInvitationEmails(' ,\n;\t'));
    const emails = Array.from({ length: MAX_PROJECT_INVITATION_EMAILS + 1 }, (_, i) => `user${i}@example.com`);
    assert.ok('emails' in parseProjectInvitationEmails(emails.slice(1).join('\n')));
    assert.ok('error' in parseProjectInvitationEmails(emails.join('\n')));
    assert.ok('error' in parseProjectInvitationEmails('a'.repeat(MAX_PROJECT_INVITATION_INPUT_LENGTH + 1)));
  });
});
