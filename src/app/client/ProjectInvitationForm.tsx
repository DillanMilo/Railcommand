'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MAX_PROJECT_INVITATION_EMAILS,
  MAX_PROJECT_INVITATION_INPUT_LENGTH,
  type ProjectInvitationDelivery,
} from '@/lib/project-invitation-batch';
import { STANDARD_ASSIGNABLE_PROJECT_ROLES } from '@/lib/project-roles';
import { sendClientProjectInvitations } from './actions';
import styles from './client.module.css';

export type ProjectInvitationOption = { id: string; label: string };

const deliveryLabels: Record<ProjectInvitationDelivery['status'], string> = {
  sent: 'Sent',
  'already-member': 'Already a member',
  'already-pending': 'Invitation already pending',
  'delivery-unconfirmed': 'Delivery unconfirmed',
  failed: 'Could not send',
};

const fieldClass = 'w-full rounded-md border border-input bg-white px-3 py-2 text-sm';

export default function ProjectInvitationForm({
  projects,
  signedIn,
  loadFailed,
}: {
  projects: ProjectInvitationOption[];
  signedIn: boolean;
  loadFailed: boolean;
}) {
  const [projectId, setProjectId] = useState('');
  const [role, setRole] = useState('');
  const [emailList, setEmailList] = useState('');
  const [online, setOnline] = useState(true);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [results, setResults] = useState<ProjectInvitationDelivery[]>([]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!navigator.onLine || pending) return;
    setError('');
    setResults([]);
    startTransition(async () => {
      try {
        const response = await sendClientProjectInvitations({ projectId, role, emailList });
        if ('error' in response) setError(response.error);
        else setResults(response.results);
      } catch {
        setError('We could not confirm all results. Your list is still here. Retry to send any missing invites or check pending invites in Project Team.');
      }
    });
  }

  const selectedProject = projects.find(project => project.id === projectId);

  return (
    <section id="project-invites" className="scroll-mt-32 border border-border bg-white p-5 sm:p-6 lg:scroll-mt-20">
      <div className={styles.panelTitleGroup}>
        <h2>Invite people to a project</h2>
        <p>Choose a project and a role. RailCommand emails each recipient a separate invitation.</p>
      </div>
      {loadFailed ? (
        <p role="alert" className="mt-4 text-sm text-red-700">Could not load your projects. Refresh to try again.</p>
      ) : !signedIn ? (
        <p className="mt-4 text-sm">
          <Link href="/login?next=%2Fclient%23project-invites" className="font-semibold underline">
            Sign in to RailCommand
          </Link>{' '}
          with an account that can manage the project’s team.
        </p>
      ) : projects.length === 0 ? (
        <p className="mt-4 text-sm">Your RailCommand account has no projects you can invite people to.</p>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <fieldset disabled={pending} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="invitation-project" className="text-sm font-semibold">Project</label>
                <select id="invitation-project" className={fieldClass} required value={projectId} onChange={event => {
                  setProjectId(event.target.value);
                  setResults([]);
                  setError('');
                }}>
                  <option value="">Choose a project</option>
                  {projects.map(project => <option key={project.id} value={project.id}>{project.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="invitation-role" className="text-sm font-semibold">Project role</label>
                <select id="invitation-role" className={fieldClass} required value={role} onChange={event => setRole(event.target.value)}>
                  <option value="">Choose a role</option>
                  {STANDARD_ASSIGNABLE_PROJECT_ROLES.map(value => (
                    <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="invitation-emails" className="text-sm font-semibold">Email addresses</label>
              <textarea
                id="invitation-emails"
                aria-describedby="invitation-email-help"
                className={fieldClass}
                required
                rows={4}
                maxLength={MAX_PROJECT_INVITATION_INPUT_LENGTH}
                value={emailList}
                onChange={event => setEmailList(event.target.value)}
              />
              <p id="invitation-email-help" className="text-sm text-muted-foreground">
                Paste up to {MAX_PROJECT_INVITATION_EMAILS} addresses separated by commas or new lines. Everyone in this batch gets the selected role.
              </p>
            </div>
          </fieldset>
          <p role="status" className="text-sm text-muted-foreground">
            {online ? 'Sending requires a connection.' : 'You’re offline. Reconnect to send. Your list is still here.'}
          </p>
          <Button type="submit" disabled={!online || pending || !selectedProject} className="gap-2 bg-orange-600 text-white hover:bg-orange-700">
            <Mail size={16} />{pending ? 'Sending invitations…' : 'Send project invitations'}
          </Button>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </form>
      )}
      {results.length > 0 && selectedProject && (
        <div className="mt-5 space-y-3 border border-border p-4" aria-live="polite">
          <h3 className="font-semibold">Invitation results</h3>
          <ul className="divide-y divide-border text-sm">
            {results.map(result => (
              <li key={result.email} className="grid gap-1 break-all py-2 sm:grid-cols-2">
                <span>{result.email}</span>
                <span>
                  <strong>{deliveryLabels[result.status]}</strong>
                  {(result.status === 'failed' || result.status === 'delivery-unconfirmed') && result.message && (
                    <span className="block break-words text-muted-foreground">{result.message}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <Link href={`/projects/${selectedProject.id}/team`} className="text-sm font-semibold underline">
            Open Project Team
          </Link>
        </div>
      )}
    </section>
  );
}
