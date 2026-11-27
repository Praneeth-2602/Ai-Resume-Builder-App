import { Link } from 'react-router-dom';
import Header from '@/components/custom/Header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/auth/authContext';

const agents = [
  {
    name: 'Resume reviewer',
    does: 'Reads the whole draft and lists what a recruiter would notice is missing: a phone number, a role with no detail, a skill that never appears in the experience.',
    where: 'Run it from Agents. It does not change the resume.',
  },
  {
    name: 'Job tailor',
    does: 'You paste a posting. It rewrites the summary so the role you want is the one the page is about, and lists requirements your draft does not show.',
    where: 'You choose whether to use the new summary. It will not invent a job you did not hold.',
  },
  {
    name: 'Content enhancer',
    does: 'Tightens the summary or the bullets under one role. It keeps your facts and drops the filler.',
    where: 'Use the version, or keep what you wrote. Delete any line that is not your work.',
  },
];

const desk = [
  ['Templates', 'Classic or modern. Switching does not clear the form.'],
  ['Preview', 'The page beside the form is the page you print or share.'],
  ['Sections', 'Personal details, summary, experience, education, and skills. Save a section to keep it on your account.'],
];

export default function Home() {
  const { user } = useAuth();
  const next = user ? '/dashboard' : '/auth/sign-up';
  const label = user ? 'Open your resumes' : 'Start a resume';

  return (
    <div className='min-h-screen bg-background text-foreground'>
      <Header />
      <main>
        <section className='mx-auto grid max-w-6xl items-start gap-12 px-5 py-12 md:px-10 md:py-16 lg:grid-cols-12 lg:gap-10'>
          <div className='lg:col-span-5'>
            <h1 className='font-serif text-5xl leading-[0.95] text-foreground md:text-6xl'>
              Three readers. One resume.
            </h1>
            <p className='mt-6 max-w-md text-lg leading-relaxed text-muted-foreground'>
              A reviewer finds what is missing. A job tailor fits the posting. A content enhancer tightens the lines. You keep the final draft.
            </p>
            <div className='mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center'>
              <Button asChild size='lg'>
                <Link to={next}>{label}</Link>
              </Button>
              {!user && (
                <Link to='/auth/sign-in' className='text-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-primary'>
                  I already have an account
                </Link>
              )}
            </div>
          </div>

          <article className='lg:col-span-7 border border-border bg-card p-6 md:p-8' aria-label='Sample resume with agent notes'>
            <header>
              <h2 className='font-serif text-4xl leading-none'>Meera Iyer</h2>
              <p className='mt-2 text-sm'>Platform engineer</p>
              <p className='mt-1 text-sm text-muted-foreground'>Bengaluru · meera@example.com</p>
              <p className='proof-note mark mt-3 pl-3 text-sm leading-relaxed' style={{ animationDelay: '80ms' }}>
                <span className='font-medium'>Reviewer. </span>
                Add a phone number or leave the city. Recruiters still look for one of them.
              </p>
            </header>

            <section className='mt-8'>
              <h3 className='font-serif text-2xl'>Summary</h3>
              <p className='mt-2 max-w-prose text-sm leading-relaxed'>
                Platform engineer who keeps checkout available when traffic spikes. Most recently cut checkout latency by moving payment authorization onto its own service.
              </p>
              <p className='proof-note mark mt-3 pl-3 text-sm leading-relaxed' style={{ animationDelay: '180ms' }}>
                <span className='font-medium'>Enhancer. </span>
                The outcome is already here. The first bullet should say what you owned, not only what moved.
              </p>
            </section>

            <section className='mt-8'>
              <h3 className='font-serif text-2xl'>Experience</h3>
              <div className='mt-2 flex flex-wrap items-baseline justify-between gap-2'>
                <p className='text-sm font-medium'>Senior software engineer, Northwind Commerce</p>
                <p className='text-sm text-muted-foreground'>2022 – present</p>
              </div>
              <ul className='mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed'>
                <li>Moved payment authorization onto its own service so a catalog deploy could no longer take checkout down.</li>
                <li>Kept a weekly error-budget review. Paging dropped from nightly to a few times a month.</li>
              </ul>
              <p className='proof-note mark mt-3 pl-3 text-sm leading-relaxed' style={{ animationDelay: '280ms' }}>
                <span className='font-medium'>Job tailor. </span>
                If the posting is about event pipelines, bring the queue work up. This draft leads with checkout.
              </p>
            </section>
          </article>
        </section>

        <section className='border-t border-border' aria-labelledby='agents-heading'>
          <div className='mx-auto max-w-6xl px-5 py-16 md:px-10'>
            <h2 id='agents-heading' className='font-serif text-4xl'>What each agent does</h2>
            <div className='mt-8 divide-y divide-border border-y border-border'>
              {agents.map((agent) => (
                <article key={agent.name} className='grid gap-3 py-8 md:grid-cols-12 md:gap-8'>
                  <h3 className='font-serif text-3xl md:col-span-4'>{agent.name}</h3>
                  <div className='md:col-span-8'>
                    <p className='max-w-prose leading-relaxed'>{agent.does}</p>
                    <p className='mt-3 max-w-prose text-muted-foreground leading-relaxed'>{agent.where}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className='border-t border-border' aria-labelledby='desk-heading'>
          <div className='mx-auto max-w-6xl px-5 py-16 md:px-10'>
            <h2 id='desk-heading' className='font-serif text-4xl'>Also on the desk</h2>
            <dl className='mt-8 divide-y divide-border border-y border-border'>
              {desk.map(([term, detail]) => (
                <div key={term} className='grid gap-2 py-6 md:grid-cols-12 md:gap-8'>
                  <dt className='font-medium md:col-span-3'>{term}</dt>
                  <dd className='max-w-prose text-muted-foreground md:col-span-9'>{detail}</dd>
                </div>
              ))}
            </dl>
            <div className='mt-10'>
              <Button asChild>
                <Link to={next}>{label}</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <footer className='border-t border-border px-5 py-6 text-sm text-muted-foreground md:px-10'>
        <div className='mx-auto max-w-6xl'>Resume desk</div>
      </footer>
    </div>
  );
}
